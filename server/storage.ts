import type { User, Chat, Message } from './schema';

// Simple in-memory storage as fallback
class InMemoryStorage {
  private users: Map<string, User> = new Map();
  private chats: Map<string, Chat> = new Map();
  private messages: Map<string, Message> = new Map();
  private usersByEmail: Map<string, string> = new Map();

  // User operations
  async createUser(userData: Omit<User, 'id'>): Promise<User> {
    const id = Math.random().toString(36).substr(2, 9);
    const user: User = { id, ...userData };
    this.users.set(id, user);
    this.usersByEmail.set(userData.email, id);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const userId = this.usersByEmail.get(email);
    return userId ? this.users.get(userId) || null : null;
  }

  async getUserById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  // Chat operations
  async createChat(userId: string, title: string): Promise<Chat> {
    const id = Math.random().toString(36).substr(2, 9);
    const chat: Chat = {
      id,
      userId,
      title,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.chats.set(id, chat);
    return chat;
  }

  async getUserChats(userId: string): Promise<Chat[]> {
    return Array.from(this.chats.values())
      .filter(chat => chat.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async getChatById(id: string): Promise<Chat | null> {
    return this.chats.get(id) || null;
  }

  async updateChatTitle(id: string, title: string): Promise<void> {
    const chat = this.chats.get(id);
    if (chat) {
      chat.title = title;
      chat.updatedAt = new Date();
    }
  }

  async deleteChat(id: string): Promise<void> {
    this.chats.delete(id);
    // Delete associated messages
    for (const [messageId, message] of this.messages.entries()) {
      if (message.conversationId === id) {
        this.messages.delete(messageId);
      }
    }
  }

  // Message operations
  async createMessage(messageData: Omit<Message, 'id'>): Promise<Message> {
    const id = Math.random().toString(36).substr(2, 9);
    const message: Message = {
      id,
      ...messageData,
      createdAt: new Date()
    };
    this.messages.set(id, message);
    
    // Update chat's updatedAt
    const chat = this.chats.get(messageData.conversationId);
    if (chat) {
      chat.updatedAt = new Date();
    }
    
    return message;
  }

  async getChatMessages(chatId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => message.conversationId === chatId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async deleteMessage(id: string): Promise<void> {
    this.messages.delete(id);
  }

  async healthCheck(): Promise<boolean> {
    return true;
  }
}

// Create storage instance with fallback
class StorageManager {
  private memoryStorage = new InMemoryStorage();
  private useFirestore = false; // Disable firestore for now

  constructor() {
    console.log('Storage initialized: In-Memory (Firestore disabled)');
  }

  private getStorage() {
    return this.memoryStorage;
  }

  // Proxy all methods to the active storage
  async createUser(userData: Omit<User, 'id'>): Promise<User> {
    return this.getStorage().createUser(userData);
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.getStorage().getUserByEmail(email);
  }

  async getUserById(id: string): Promise<User | null> {
    return this.getStorage().getUserById(id);
  }

  async createChat(userId: string, title: string): Promise<Chat> {
    return this.getStorage().createChat(userId, title);
  }

  async getUserChats(userId: string): Promise<Chat[]> {
    return this.getStorage().getUserChats(userId);
  }

  async getChatById(id: string): Promise<Chat | null> {
    return this.getStorage().getChatById(id);
  }

  async updateChatTitle(id: string, title: string): Promise<void> {
    return this.getStorage().updateChatTitle(id, title);
  }

  async deleteChat(id: string): Promise<void> {
    return this.getStorage().deleteChat(id);
  }

  async createMessage(messageData: Omit<Message, 'id'>): Promise<Message> {
    return this.getStorage().createMessage(messageData);
  }

  async getChatMessages(chatId: string): Promise<Message[]> {
    return this.getStorage().getChatMessages(chatId);
  }

  async deleteMessage(id: string): Promise<void> {
    return this.getStorage().deleteMessage(id);
  }

  async healthCheck(): Promise<boolean> {
    return this.getStorage().healthCheck();
  }

  // Additional methods needed by routes
  async getConversationsByUserId(userId: string): Promise<Chat[]> {
    return this.getStorage().getUserChats(userId);
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return this.getStorage().getChatMessages(conversationId);
  }

  async createConversation(data: { title: string; userId: string }): Promise<Chat> {
    return this.getStorage().createChat(data.userId, data.title);
  }

  async getConversation(id: string): Promise<Chat | null> {
    return this.getStorage().getChatById(id);
  }

  async upsertUser(userData: { id: string; email: string; firstName?: string; lastName?: string; profileImageUrl?: string }): Promise<User> {
    const existingUser = await this.getStorage().getUserById(userData.id);
    if (existingUser) {
      // Update existing user
      const updatedUser: User = {
        ...existingUser,
        ...userData,
        updatedAt: new Date()
      };
      // For now, just return the updated user (in-memory storage)
      return updatedUser;
    } else {
      // Create new user
      return this.getStorage().createUser({
        ...userData,
        passwordHash: '', // Will be set by auth system
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
  }

  getStorageType(): string {
    return this.useFirestore ? 'Firestore' : 'In-Memory';
  }
}

// Export singleton instance
export const storage = new StorageManager();
