import express, { type Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { registerRoutes } from "./routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import config from "./config";

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: config.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Trust proxy for Vercel
app.set('trust proxy', 1);

// Logging middleware
app.use(morgan('combined'));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson: any) {
    capturedJsonResponse = bodyJson;
    return originalResJson.call(res, bodyJson);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      console.log(logLine);
    }
  });

  next();
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV,
    version: '1.0.0'
  });
});

// API status endpoint
app.get('/api/status', (req: Request, res: Response) => {
  res.json({
    status: 'operational',
    services: {
      ai: 'operational',
      database: 'operational',
      auth: 'operational'
    },
    timestamp: new Date().toISOString()
  });
});

// Add /chat/completions API endpoint for compatibility
app.post('/chat/completions', async (req: Request, res: Response) => {
  try {
    const { messages, model } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Missing or invalid messages array' });
    }

    // Import the AI service
    const { aiService } = await import('./services/openai');
    
    // Extract the last user message
    const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content;
    if (!lastUserMessage) {
      return res.status(400).json({ error: 'No user message found' });
    }

    // Convert messages to conversation history format
    const conversationHistory = messages
      .filter(m => m.role !== 'system')
      .map(m => ({
        content: m.content,
        isUser: m.role === 'user'
      }));

    // Generate AI response
    const response = await aiService.generateAIResponse(lastUserMessage, conversationHistory);

    res.json({
      id: 'chatcmpl-' + Date.now(),
      object: 'chat.completion',
      created: Date.now(),
      model: model || config.AI_MODEL,
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content: response
          },
          finish_reason: 'stop'
        }
      ],
      usage: {
        prompt_tokens: 0,
        completion_tokens: 0,
        total_tokens: 0
      }
    });
  } catch (error) {
    console.error('Error in chat completions:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Hugging Face model info endpoint
app.get('/api/models', (req: Request, res: Response) => {
  res.json({
    data: [
      {
        id: config.AI_MODEL,
        object: 'model',
        created: Date.now(),
        owned_by: 'huggingface',
        permission: [],
        root: config.AI_MODEL,
        parent: null
      }
    ],
    object: 'list'
  });
});

(async () => {
  try {
    const server = await registerRoutes(app);

    // Error handling middleware (must be last)
    app.use(notFoundHandler);
    app.use(errorHandler);

    if (process.env.VERCEL) {
      module.exports = app;
    } else {
      const port = parseInt(config.PORT, 10);
      server.listen({
        port,
        host: "0.0.0.0",
        reusePort: true,
      }, () => {
        console.log(`🚀 GeevaAI Server running on port ${port}`);
        console.log(`📊 Environment: ${config.NODE_ENV}`);
        console.log(`🔗 CORS Origin: ${config.CORS_ORIGIN}`);
        console.log(`🏥 Health check: http://localhost:${port}/health`);
        console.log(`🤖 AI Model: ${config.AI_MODEL}`);
        console.log(`🔑 HF Token: ${config.HF_TOKEN ? 'Configured' : 'Missing'}`);
      });
    }
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
})();

export default app;
