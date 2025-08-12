# GeevaAI Express Server

A robust Node.js Express server for the GeevaAI application with TypeScript support, AI integration, and comprehensive error handling.

## Features

- 🚀 **Express.js** with TypeScript
- 🔒 **Security** with Helmet and CORS
- 📝 **Logging** with Morgan
- 🤖 **AI Integration** with Hugging Face
- 🔐 **Authentication** support
- 📊 **Error Handling** with custom middleware
- 🔧 **Environment Configuration**
- 📦 **TypeScript** with strict type checking

## Prerequisites

- Node.js 18+ 
- npm or yarn
- TypeScript knowledge (recommended)

## Installation

1. **Navigate to the server directory:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp env.example .env
   ```
   
   Edit the `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   HF_TOKEN=your_huggingface_token_here
   AI_SERVICE_URL=https://api-inference.huggingface.co/v1
   AI_MODEL=openai/gpt-oss-20b
   SESSION_SECRET=your_session_secret_here
   CORS_ORIGIN=http://localhost:3000
   ```

## Usage

### Development Mode
```bash
npm run dev
```
This starts the server with hot reload using `tsx watch`.

### Production Mode
```bash
npm run build
npm start
```

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm start` - Start production server
- `npm run build` - Build TypeScript to JavaScript
- `npm run lint` - Run ESLint
- `npm test` - Run tests

## Project Structure

```
server/
├── config/           # Configuration files
│   └── index.ts     # Environment variables and config
├── middleware/       # Express middleware
│   └── errorHandler.ts
├── services/         # Business logic services
│   └── openai.ts    # AI service integration
├── types/           # TypeScript type definitions
│   └── index.ts
├── routes.ts        # API routes
├── index.ts         # Main server file
├── package.json     # Dependencies and scripts
├── tsconfig.json    # TypeScript configuration
└── README.md        # This file
```

## API Endpoints

### Authentication
- `GET /api/auth/user` - Get current user

### Conversations
- `GET /api/conversations` - Get all conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/:id/messages` - Get messages for conversation
- `POST /api/conversations/:id/messages` - Send message and get AI response

### Chat Completions
- `POST /chat/completions` - OpenAI-compatible chat completions endpoint

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `HF_TOKEN` | Hugging Face API token | Required |
| `AI_SERVICE_URL` | AI service base URL | Hugging Face |
| `AI_MODEL` | AI model to use | `openai/gpt-oss-20b` |
| `SESSION_SECRET` | Session encryption secret | Required |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |

## Security Features

- **Helmet.js** - Security headers
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - Request throttling
- **Input Validation** - Request data validation
- **Error Handling** - Secure error responses

## Development

### Adding New Routes

1. Create your route handler in `routes.ts`
2. Add proper TypeScript types in `types/index.ts`
3. Implement error handling
4. Add authentication if needed

### Adding New Middleware

1. Create middleware file in `middleware/` directory
2. Export the middleware function
3. Import and use in `index.ts`

### TypeScript Configuration

The project uses strict TypeScript configuration:
- Strict type checking
- No implicit any
- Strict null checks
- Path mapping for clean imports

## Troubleshooting

### Common Issues

1. **Module not found errors**
   - Run `npm install` to install dependencies
   - Check if TypeScript types are installed

2. **Environment variables not loading**
   - Ensure `.env` file exists in server directory
   - Check variable names match config

3. **CORS errors**
   - Verify `CORS_ORIGIN` in environment variables
   - Check client origin matches allowed origins

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
DEBUG=geevaai:*
```

## Contributing

1. Follow TypeScript best practices
2. Add proper error handling
3. Include type definitions
4. Test your changes
5. Update documentation

## License

MIT License - see LICENSE file for details
