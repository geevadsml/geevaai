import { Request } from 'express';

// User interface
export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Conversation interface
export interface Conversation {
  id: string;
  title: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Message interface
export interface Message {
  id: string;
  conversationId: string;
  content: string;
  isUser: boolean;
  createdAt: Date;
}

// Extended Request interface with user
export interface AuthenticatedRequest extends Request {
  user?: User;
}

// AI Response interface
export interface AIResponse {
  content: string;
  model: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// API Response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Chat completion request
export interface ChatCompletionRequest {
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
  model?: string;
  max_tokens?: number;
  temperature?: number;
  stream?: boolean;
}

// Environment variables interface
export interface EnvironmentVariables {
  PORT: string;
  NODE_ENV: string;
  HF_TOKEN: string;
  AI_SERVICE_URL: string;
  AI_MODEL: string;
  SESSION_SECRET: string;
  CORS_ORIGIN: string;
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_PRIVATE_KEY?: string;
  FIREBASE_CLIENT_EMAIL?: string;
  DATABASE_URL?: string;
  JWT_SECRET?: string;
}
