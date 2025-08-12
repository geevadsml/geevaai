import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateAIResponse, generateConversationTitle, aiService } from "./services/openai";
import { insertConversationSchema, insertMessageSchema } from "./schema";
import { z } from "zod";
import { setupEmailAuth, isAuthenticated } from "./simple-auth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupEmailAuth(app);

  // AI Service Status and Management endpoints
  app.get('/api/ai/status', async (req, res) => {
    try {
      const status = aiService.getStatus();
      const isConnected = await aiService.testConnection();
      const modelInfo = await aiService.getModelInfo();
      
      res.json({
        status: 'operational',
        connected: isConnected,
        model: status.model,
        baseUrl: status.baseUrl,
        hasToken: status.hasToken,
        modelInfo,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error getting AI status:", error);
      res.status(500).json({ 
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  app.post('/api/ai/test', async (req, res) => {
    try {
      const testMessage = "Hello, this is a test message.";
      const response = await aiService.generateAIResponse(testMessage, []);
      
      res.json({
        success: true,
        testMessage,
        response,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("AI test failed:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Test failed'
      });
    }
  });

  app.get('/api/ai/models', async (req, res) => {
    try {
      const modelInfo = await aiService.getModelInfo();
      res.json({
        data: [modelInfo],
        object: 'list'
      });
    } catch (error) {
      console.error("Error fetching models:", error);
      res.status(500).json({ error: 'Failed to fetch models' });
    }
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get all conversations for authenticated user
  app.get("/api/conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const conversations = await storage.getConversationsByUserId(userId);
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Get messages for a conversation
  app.get("/api/conversations/:id/messages", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const messages = await storage.getMessages(id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Create a new conversation
  app.post("/api/conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validatedData = insertConversationSchema.parse({
        ...req.body,
        userId
      });
      const conversation = await storage.createConversation(validatedData);
      res.json(conversation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid conversation data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create conversation" });
      }
    }
  });

  // Send a message and get AI response with streaming
  app.post("/api/conversations/:id/messages", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { content } = req.body;

      if (!content || typeof content !== 'string') {
        return res.status(400).json({ error: "Message content is required" });
      }

      // Check if conversation exists
      const conversation = await storage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      // Get conversation history for context
      const existingMessages = await storage.getMessages(id);

      // Create user message
      const userMessage = await storage.createMessage({
        conversationId: id,
        content,
        isUser: true,
      });

      // Set headers for streaming
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control'
      });

      // Send user message immediately
      res.write(`data: ${JSON.stringify({ type: 'userMessage', data: userMessage })}\n\n`);

      try {
        // Generate AI response
        const conversationHistory = existingMessages.map(msg => ({
          content: msg.content,
          isUser: msg.isUser
        }));

        // Send typing indicator
        res.write(`data: ${JSON.stringify({ type: 'typing', data: true })}\n\n`);

        const aiResponseContent = await generateAIResponse(content, conversationHistory);

        // Create AI message
        const aiMessage = await storage.createMessage({
          conversationId: id,
          content: aiResponseContent,
          isUser: false,
        });

        // Send AI response
        res.write(`data: ${JSON.stringify({ type: 'aiMessage', data: aiMessage })}\n\n`);

        // If this is the first message, update conversation title
        if (existingMessages.length === 0) {
          try {
            const title = await generateConversationTitle(content);
            const updatedConversation = { ...conversation, title };
            storage['conversations'].set(id, updatedConversation);
            res.write(`data: ${JSON.stringify({ type: 'titleUpdate', data: { title } })}\n\n`);
          } catch (error) {
            console.error("Failed to update conversation title:", error);
          }
        }

        // End the stream
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();

      } catch (error) {
        console.error("Error generating AI response:", error);
        res.write(`data: ${JSON.stringify({ 
          type: 'error', 
          data: { message: error instanceof Error ? error.message : "Failed to generate response" }
        })}\n\n`);
        res.end();
      }

    } catch (error) {
      console.error("Error in message endpoint:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: error instanceof Error ? error.message : "Failed to process message" });
      }
    }
  });

  // Delete a conversation
  app.delete("/api/conversations/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      // Check if conversation exists and belongs to user
      const conversation = await storage.getConversation(id);
      if (!conversation || conversation.userId !== userId) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      // Delete conversation and all its messages
      await storage.deleteConversation(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ error: "Failed to delete conversation" });
    }
  });

  // Update conversation title
  app.patch("/api/conversations/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { title } = req.body;
      const userId = req.user.id;

      if (!title || typeof title !== 'string') {
        return res.status(400).json({ error: "Title is required" });
      }

      // Check if conversation exists and belongs to user
      const conversation = await storage.getConversation(id);
      if (!conversation || conversation.userId !== userId) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      // Update conversation title
      const updatedConversation = { ...conversation, title };
      storage['conversations'].set(id, updatedConversation);
      
      res.json(updatedConversation);
    } catch (error) {
      console.error("Error updating conversation:", error);
      res.status(500).json({ error: "Failed to update conversation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
