import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import bcrypt from 'bcryptjs';

// Initialize Firebase Admin
admin.initializeApp();
const db = admin.firestore();

const app = express();

// Middleware
app.use(cors({ 
  origin: ['https://geevaai.com', 'https://www.geevaai.com', 'http://localhost:5173'],
  credentials: true 
}));
app.use(express.json());
app.use(session({
  secret: 'subhashini',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Types
interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Chat {
  id: string;
  userId: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Message {
  id: string;
  chatId: string;
  content: string;
  isUser: boolean;
  createdAt: Date;
}

// AI Service
class AIService {
  private apiKey = process.env.HF_TOKEN || '';
  private baseURL = 'https://api-inference.huggingface.co/models';
  private model = 'openai/gpt-oss-20b';

  async generateResponse(prompt: string): Promise<string> {
    try {
      const response = await fetch(`${this.baseURL}/${this.model}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: `You are GeevaAI, a helpful assistant. Human: ${prompt}\nAssistant:`,
          parameters: {
            max_new_tokens: 512,
            temperature: 0.7,
            top_p: 0.9,
            do_sample: true,
            return_full_text: false,
          },
          options: {
            wait_for_model: true,
            use_cache: false,
          }
        }),
      });

      if (!response.ok) {
        if (response.status === 503) {
          return "🤖 The GPT-OSS-20B model is warming up (this can take 30-60 seconds). Please try again in a moment!";
        }
        return "❌ I'm having trouble right now. Please try again later.";
      }

      const data = await response.json();
      
      if (Array.isArray(data) && data.length > 0 && data[0].generated_text) {
        return data[0].generated_text.trim();
      }
      
      return "🤖 I received an unexpected response. Please try again.";
      
    } catch (error) {
      console.error('AI Service error:', error);
      return "❌ An error occurred while generating a response. Please try again.";
    }
  }
}

const aiService = new AIService();

// Auth middleware
const requireAuth = (req: any, res: any, next: any) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};

// Routes
app.post('/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user exists
    const existingUser = await db.collection('users')
      .where('email', '==', email)
      .limit(1)
      .get();

    if (!existingUser.empty) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const userRef = db.collection('users').doc();
    const user: User = {
      id: userRef.id,
      username,
      email,
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await userRef.set(user);

    // Set session
    req.session.userId = user.id;

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const userSnapshot = await db.collection('users')
      .where('email', '==', email)
      .limit(1)
      .get();

    if (userSnapshot.empty) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const userDoc = userSnapshot.docs[0];
    const user = userDoc.data() as User;

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Set session
    req.session.userId = user.id;

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/auth/logout', (req, res) => {
  req.session.destroy((err: any) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ message: 'Logged out successfully' });
  });
});

app.get('/auth/me', requireAuth, async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.session.userId).get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userDoc.data() as User;
    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

app.get('/chats', requireAuth, async (req, res) => {
  try {
    const chatsSnapshot = await db.collection('chats')
      .where('userId', '==', req.session.userId)
      .orderBy('updatedAt', 'desc')
      .get();

    const chats = chatsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(chats);
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ error: 'Failed to get chats' });
  }
});

app.post('/chats', requireAuth, async (req, res) => {
  try {
    const { title } = req.body;

    const chatRef = db.collection('chats').doc();
    const chat: Chat = {
      id: chatRef.id,
      userId: req.session.userId,
      title: title || 'New Chat',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await chatRef.set(chat);
    res.json(chat);
  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({ error: 'Failed to create chat' });
  }
});

app.get('/chats/:chatId/messages', requireAuth, async (req, res) => {
  try {
    const { chatId } = req.params;

    // Verify chat belongs to user
    const chatDoc = await db.collection('chats').doc(chatId).get();
    if (!chatDoc.exists || chatDoc.data()?.userId !== req.session.userId) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    const messagesSnapshot = await db.collection('messages')
      .where('chatId', '==', chatId)
      .orderBy('createdAt', 'asc')
      .get();

    const messages = messagesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

app.post('/chats/:chatId/messages', requireAuth, async (req, res) => {
  try {
    const { chatId } = req.params;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    // Verify chat belongs to user
    const chatDoc = await db.collection('chats').doc(chatId).get();
    if (!chatDoc.exists || chatDoc.data()?.userId !== req.session.userId) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Create user message
    const userMessageRef = db.collection('messages').doc();
    const userMessage: Message = {
      id: userMessageRef.id,
      chatId,
      content,
      isUser: true,
      createdAt: new Date(),
    };

    await userMessageRef.set(userMessage);

    // Generate AI response
    const aiResponse = await aiService.generateResponse(content);

    // Create AI message
    const aiMessageRef = db.collection('messages').doc();
    const aiMessage: Message = {
      id: aiMessageRef.id,
      chatId,
      content: aiResponse,
      isUser: false,
      createdAt: new Date(),
    };

    await aiMessageRef.set(aiMessage);

    // Update chat timestamp
    await db.collection('chats').doc(chatId).update({
      updatedAt: new Date(),
    });

    res.json({
      userMessage,
      aiMessage,
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

app.delete('/chats/:chatId', requireAuth, async (req, res) => {
  try {
    const { chatId } = req.params;

    // Verify chat belongs to user
    const chatDoc = await db.collection('chats').doc(chatId).get();
    if (!chatDoc.exists || chatDoc.data()?.userId !== req.session.userId) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Delete all messages in the chat
    const messagesSnapshot = await db.collection('messages')
      .where('chatId', '==', chatId)
      .get();

    const batch = db.batch();
    messagesSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    // Delete the chat
    batch.delete(db.collection('chats').doc(chatId));
    
    await batch.commit();

    res.json({ message: 'Chat deleted successfully' });
  } catch (error) {
    console.error('Delete chat error:', error);
    res.status(500).json({ error: 'Failed to delete chat' });
  }
});

app.get('/health', async (req, res) => {
  try {
    // Test Firestore connection
    await db.collection('health').doc('test').set({
      timestamp: new Date(),
      status: 'healthy'
    });

    res.json({
      status: 'healthy',
      timestamp: new Date(),
      services: {
        firestore: 'connected',
        ai: 'available'
      }
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Export the Express app as a Firebase Function
export const api = functions.https.onRequest(app);
