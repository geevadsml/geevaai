import dotenv from 'dotenv';
import { EnvironmentVariables } from '../types';

// Load environment variables
dotenv.config();

const config: EnvironmentVariables = {
  PORT: process.env.PORT || '5001',
  NODE_ENV: process.env.NODE_ENV || 'development',
  HF_TOKEN: process.env.HF_TOKEN || '',
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'https://api-inference.huggingface.co/v1',
  AI_MODEL: process.env.AI_MODEL || 'openai/gpt-oss-20b',
  SESSION_SECRET: process.env.SESSION_SECRET || 'your-secret-key-change-this',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
  FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY,
  FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET || 'your-jwt-secret-change-this',
};

// Validate required environment variables
const requiredEnvVars = ['HF_TOKEN', 'SESSION_SECRET'];
const missingEnvVars = requiredEnvVars.filter(envVar => !config[envVar as keyof EnvironmentVariables]);

if (missingEnvVars.length > 0) {
  console.warn(`⚠️  Missing required environment variables: ${missingEnvVars.join(', ')}`);
  console.warn('Please check your .env file or environment variables.');
}

export default config;
