# GeevaAI Express Server & Client Setup Guide

This guide will help you set up the Express server with Hugging Face integration and connect it to the React client.

## 🚀 Quick Start

### 1. Server Setup

The Express server is already configured in the `server/` directory with the following features:

- **Hugging Face Integration**: AI responses using Hugging Face models
- **Real-time Chat**: Server-Sent Events (SSE) for streaming responses
- **Authentication**: User session management
- **Database**: Conversation and message storage
- **API Endpoints**: RESTful API for all operations

#### Start the Server

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Set up environment variables
cp env.example .env
# Edit .env with your configuration

# Start development server
npm run dev
```

#### Environment Variables

Create a `.env` file in the `server/` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# Hugging Face Configuration
HF_TOKEN=your_huggingface_token_here
AI_SERVICE_URL=https://api-inference.huggingface.co/v1
AI_MODEL=openai/gpt-oss-20b

# Security
SESSION_SECRET=your-super-secret-session-key
JWT_SECRET=your-jwt-secret-key

# Database (optional)
DATABASE_URL=your_database_url_here
```

### 2. Client Setup

The React client is configured to communicate with the Express server.

#### Environment Configuration

Create a `.env` file in the root directory:

```env
# API Configuration
VITE_API_URL=http://localhost:5000
```

#### Start the Client

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## 🔧 API Endpoints

### AI Service Endpoints

- `GET /api/ai/status` - Get AI service status and model info
- `POST /api/ai/test` - Test AI service with a sample message
- `GET /api/ai/models` - Get available models
- `POST /chat/completions` - OpenAI-compatible chat completions

### Conversation Endpoints

- `GET /api/conversations` - Get user conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/:id` - Get specific conversation
- `PATCH /api/conversations/:id` - Update conversation title
- `DELETE /api/conversations/:id` - Delete conversation

### Message Endpoints

- `GET /api/conversations/:id/messages` - Get conversation messages
- `POST /api/conversations/:id/messages` - Send message (with SSE streaming)

### Auth Endpoints

- `GET /api/auth/user` - Get current user
- `POST /api/auth/logout` - Logout user

### Health & Status

- `GET /health` - Server health check
- `GET /api/status` - API status

## 🤖 Hugging Face Integration

The server uses Hugging Face's inference API for AI responses. Key features:

### Configuration

```typescript
// server/services/openai.ts
class AIService {
  private hfToken: string;
  private baseUrl: string;
  private model: string;
  
  constructor() {
    this.hfToken = process.env.HF_TOKEN;
    this.baseUrl = process.env.AI_SERVICE_URL || 'https://api-inference.huggingface.co/v1';
    this.model = process.env.AI_MODEL || 'openai/gpt-oss-20b';
  }
}
```

### Features

- **Retry Logic**: Automatic retry with exponential backoff
- **Error Handling**: Graceful error handling with user-friendly messages
- **Model Management**: Easy model switching and status monitoring
- **Streaming**: Real-time response streaming via SSE

### Error Handling

The service handles various Hugging Face API errors:

- **503**: Model warming up
- **429**: Rate limiting
- **401**: Authentication issues
- **500**: Server errors

## 📡 Client-Server Communication

### API Service

The client uses a centralized API service (`client/src/lib/api.ts`) for all server communication:

```typescript
// Example usage
import { apiService } from '@/lib/api';

// Get AI status
const status = await apiService.getAIStatus();

// Send message with streaming
const result = await apiService.sendMessage(conversationId, { content: "Hello" }, (event) => {
  console.log('Progress:', event);
});
```

### Real-time Features

- **Server-Sent Events**: Real-time message streaming
- **Connection Status**: Live AI service status monitoring
- **Error Recovery**: Automatic retry and error handling

## 🛠️ Development

### Server Development

```bash
# Start with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Client Development

```bash
# Start development server
npm run dev

# Build for production
npm run build
```

### Testing

```bash
# Test server endpoints
curl http://localhost:5000/health

# Test AI service
curl -X POST http://localhost:5000/api/ai/test

# Test chat completions
curl -X POST http://localhost:5000/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'
```

## 🔒 Security

### CORS Configuration

The server is configured with CORS for secure cross-origin requests:

```typescript
app.use(cors({
  origin: config.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));
```

### Authentication

- Session-based authentication
- Protected API endpoints
- User-specific data isolation

## 📊 Monitoring

### Health Checks

- Server health: `GET /health`
- AI service status: `GET /api/ai/status`
- API status: `GET /api/status`

### Logging

The server includes comprehensive logging:

- Request/response logging
- Error tracking
- Performance monitoring

## 🚀 Deployment

### Server Deployment

1. Set production environment variables
2. Build the server: `npm run build`
3. Deploy to your hosting platform (Vercel, Railway, etc.)

### Client Deployment

1. Set production API URL in environment
2. Build the client: `npm run build`
3. Deploy static files to CDN

## 🔧 Troubleshooting

### Common Issues

1. **CORS Errors**: Check `CORS_ORIGIN` in server environment
2. **AI Service Down**: Verify `HF_TOKEN` and model availability
3. **Connection Issues**: Ensure server is running on correct port
4. **Authentication Errors**: Check session configuration

### Debug Mode

Enable debug logging by setting `NODE_ENV=development` in server environment.

## 📚 Additional Resources

- [Hugging Face API Documentation](https://huggingface.co/docs/api-inference)
- [Express.js Documentation](https://expressjs.com/)
- [React Query Documentation](https://tanstack.com/query)
- [Server-Sent Events Guide](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)

---

For support or questions, please refer to the project documentation or create an issue in the repository.
