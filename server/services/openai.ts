import OpenAI from "openai";

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface AIResponse {
  content: string;
  model: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

class AIService {
  private hfToken: string;
  private baseUrl: string;
  private model: string;
  private client: any;
  private maxRetries: number = 3;
  private retryDelay: number = 1000;

  constructor() {
    this.hfToken = process.env.HF_TOKEN || '';
    this.baseUrl = process.env.AI_SERVICE_URL || 'https://api-inference.huggingface.co/v1';
    this.model = process.env.AI_MODEL || 'openai/gpt-oss-20b';
    this.client = new OpenAI({
      baseURL: this.baseUrl,
      apiKey: this.hfToken,
      timeout: 60000, // 60 seconds timeout
    });
  }

  private async retryWithBackoff<T>(
    operation: () => Promise<T>,
    retries: number = this.maxRetries
  ): Promise<T> {
    try {
      return await operation();
    } catch (error: any) {
      if (retries > 0 && this.isRetryableError(error)) {
        console.log(`🤖 Retrying AI request... (${this.maxRetries - retries + 1}/${this.maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        return this.retryWithBackoff(operation, retries - 1);
      }
      throw error;
    }
  }

  private isRetryableError(error: any): boolean {
    return error.status === 503 || // Service unavailable
           error.status === 429 || // Rate limit
           error.status === 500 || // Internal server error
           error.status === 502 || // Bad gateway
           error.status === 504;   // Gateway timeout
  }

  async generateAIResponse(
    userMessage: string, 
    conversationHistory: Array<{content: string, isUser: boolean}>
  ): Promise<string> {
    return this.retryWithBackoff(async () => {
      try {
        // Build conversation history for context
        const messages: Array<{role: 'user' | 'assistant' | 'system', content: string}> = [
          {
            role: "system",
            content: "You are Geeva AI, an advanced AI assistant developed by Geeva. You provide helpful, intelligent, and engaging responses. Be conversational, friendly, and use emojis appropriately. Never mention other AI models or companies. You are Geeva AI, created by Geeva team."
          }
        ];

        // Add conversation history (limit to last 8 messages for context)
        const recentHistory = conversationHistory.slice(-8);
        recentHistory.forEach(msg => {
          messages.push({
            role: msg.isUser ? 'user' : 'assistant',
            content: msg.content
          });
        });

        // Add the current user message
        messages.push({
          role: 'user',
          content: userMessage
        });

        console.log(`🤖 Generating response using Geeva AI model: ${this.model}`);

        const completion = await this.client.chat.completions.create({
          model: this.model,
          messages: messages,
          max_tokens: 1500,
          temperature: 0.7,
          top_p: 0.9,
          frequency_penalty: 0.1,
          presence_penalty: 0.1,
          stream: false,
        });

        const response = completion.choices[0].message.content;
        
        if (!response || response.trim().length === 0) {
          return "🤔 I couldn't generate a proper response. Could you try rephrasing your question?";
        }

        return response.trim();

      } catch (error: any) {
        console.error("Geeva AI Service error:", error);
        return this.handleAIError(error, userMessage);
      }
    });
  }

  async generateConversationTitle(firstMessage: string): Promise<string> {
    return this.retryWithBackoff(async () => {
      try {
        const messages: Array<{role: 'user' | 'assistant' | 'system', content: string}> = [
          {
            role: "system",
            content: "You are Geeva AI. Generate a concise, descriptive title (maximum 6 words) for a conversation. Respond with just the title, no quotes or extra formatting."
          },
          {
            role: "user",
            content: `Create a title for this conversation: "${firstMessage}"`
          }
        ];

        const completion = await this.client.chat.completions.create({
          model: this.model,
          messages: messages,
          max_tokens: 30,
          temperature: 0.3,
        });

        const title = completion.choices[0].message.content?.trim();
        
        if (title && title.length > 0 && title.length <= 50) {
          return title;
        }

        // Fallback: generate title from first few words
        const words = firstMessage.split(' ').slice(0, 4).join(' ');
        return words.length > 0 ? words : "New Conversation";

      } catch (error) {
        console.error("Error generating conversation title:", error);
        
        // Generate a simple title based on the first few words
        const words = firstMessage.split(' ').slice(0, 3).join(' ');
        return words.length > 0 ? words : "New Conversation";
      }
    });
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await this.generateAIResponse("Hello", []);
      return response.length > 0;
    } catch (error) {
      console.error("AI service connection test failed:", error);
      return false;
    }
  }

  async getModelInfo(): Promise<any> {
    try {
      // Try to get model info from Hugging Face
      const response = await fetch(`${this.baseUrl}/models/${this.model}`, {
        headers: {
          'Authorization': `Bearer ${this.hfToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        return await response.json();
      }

      // Fallback info
      return {
        id: this.model,
        name: this.model,
        status: 'available',
        provider: 'huggingface'
      };
    } catch (error) {
      console.error("Error fetching model info:", error);
      return {
        id: this.model,
        name: this.model,
        status: 'unknown',
        provider: 'huggingface'
      };
    }
  }

  private handleAIError(error: any, userMessage: string): string {
    // Handle specific error types with Geeva AI branding
    if (error.status === 503) {
      return `🚀 **Geeva AI is warming up!**

The advanced language model is currently loading. This powerful system provides high-quality responses but needs a moment to initialize.

⚡ **What's happening:**
- Model: Advanced Geeva AI
- Status: Loading/Warming up  
- Expected wait: 30-60 seconds

Please try again in a moment! 🎯`;
    }

    if (error.status === 429) {
      return `⏱️ **High demand detected**

Geeva AI is currently handling many requests. Please wait a moment and try again.

💡 **Tip:** Your patience helps us provide better responses! 🙏`;
    }

    if (error.status === 401) {
      return `🔑 **Service temporarily unavailable**

Geeva AI is experiencing authentication issues. Our team has been notified.

🛠️ **Status:** Technical maintenance in progress
Please try again later or contact support if the issue persists.`;
    }

    if (error.status === 500) {
      return `🛠️ **Geeva AI is experiencing technical difficulties**

I'm having trouble processing your request right now, but I'm here to help!

💡 **What you can try:**
1. **Wait a moment** and try again
2. **Refresh the page** and send your message again  
3. **Simplify your question** if it was complex

**Your question:** "${userMessage}"

I'll be back to full functionality shortly! 🚀`;
    }

    // Generic fallback with Geeva AI branding
    return `🛠️ **Geeva AI is experiencing technical difficulties**

I'm having trouble processing your request right now, but I'm here to help!

💡 **What you can try:**
1. **Wait a moment** and try again
2. **Refresh the page** and send your message again  
3. **Simplify your question** if it was complex

**Your question:** "${userMessage}"

I'll be back to full functionality shortly! 🚀`;
  }

  // Get service status
  getStatus(): { model: string; baseUrl: string; hasToken: boolean } {
    return {
      model: this.model,
      baseUrl: this.baseUrl,
      hasToken: !!this.hfToken
    };
  }
}

export const aiService = new AIService();

// Export functions for backward compatibility
export const generateAIResponse = aiService.generateAIResponse.bind(aiService);
export const generateConversationTitle = aiService.generateConversationTitle.bind(aiService);
