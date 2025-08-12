// API service for client-server communication
export interface AIStatus {
  status: string;
  connected: boolean;
  model: string;
  baseUrl: string;
  hasToken: boolean;
  modelInfo: any;
  timestamp: string;
}

export interface AITestResponse {
  success: boolean;
  testMessage: string;
  response: string;
  timestamp: string;
}

export interface ModelInfo {
  id: string;
  name: string;
  status: string;
  provider: string;
}

export interface Conversation {
  id: string;
  title: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  content: string;
  isUser: boolean;
  createdAt: string;
}

export interface CreateConversationRequest {
  title: string;
}

export interface SendMessageRequest {
  content: string;
}

export interface UpdateConversationRequest {
  title: string;
}

class APIError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

class APIService {
  private baseURL: string;

  constructor() {
    // Use the server URL from environment or default to localhost
    this.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { message: response.statusText };
        }
        
        throw new APIError(
          errorData.message || `HTTP ${response.status}`,
          response.status,
          errorData
        );
      }

      // Handle empty responses
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      
      return {} as T;
    } catch (error) {
      if (error instanceof APIError) {
        throw error;
      }
      throw new APIError(
        error instanceof Error ? error.message : 'Network error',
        0
      );
    }
  }

  // AI Service endpoints
  async getAIStatus(): Promise<AIStatus> {
    return this.request<AIStatus>('/api/ai/status');
  }

  async testAI(): Promise<AITestResponse> {
    return this.request<AITestResponse>('/api/ai/test', {
      method: 'POST',
    });
  }

  async getModels(): Promise<{ data: ModelInfo[]; object: string }> {
    return this.request<{ data: ModelInfo[]; object: string }>('/api/ai/models');
  }

  // Chat completions endpoint (OpenAI compatible)
  async chatCompletions(messages: any[], model?: string): Promise<any> {
    return this.request('/chat/completions', {
      method: 'POST',
      body: JSON.stringify({ messages, model }),
    });
  }

  // Conversation endpoints
  async getConversations(): Promise<Conversation[]> {
    return this.request<Conversation[]>('/api/conversations');
  }

  async getConversation(id: string): Promise<Conversation> {
    return this.request<Conversation>(`/api/conversations/${id}`);
  }

  async createConversation(data: CreateConversationRequest): Promise<Conversation> {
    return this.request<Conversation>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateConversation(id: string, data: UpdateConversationRequest): Promise<Conversation> {
    return this.request<Conversation>(`/api/conversations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteConversation(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/conversations/${id}`, {
      method: 'DELETE',
    });
  }

  // Message endpoints
  async getMessages(conversationId: string): Promise<Message[]> {
    return this.request<Message[]>(`/api/conversations/${conversationId}/messages`);
  }

  async sendMessage(
    conversationId: string,
    data: SendMessageRequest,
    onProgress?: (event: any) => void
  ): Promise<{ userMessage: Message; aiMessage: Message }> {
    return new Promise((resolve, reject) => {
      const eventSource = new EventSource(
        `${this.baseURL}/api/conversations/${conversationId}/messages`
      );

      let userMessage: Message | null = null;
      let aiMessage: Message | null = null;

      // Send the message via POST first
      fetch(`${this.baseURL}/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data),
      }).catch(reject);

      eventSource.onmessage = (event) => {
        try {
          const parsedEvent = JSON.parse(event.data);
          
          if (onProgress) {
            onProgress(parsedEvent);
          }

          switch (parsedEvent.type) {
            case 'userMessage':
              userMessage = parsedEvent.data;
              break;
            
            case 'aiMessage':
              aiMessage = parsedEvent.data;
              break;
            
            case 'done':
              eventSource.close();
              if (userMessage && aiMessage) {
                resolve({ userMessage, aiMessage });
              } else {
                reject(new Error('Missing message data'));
              }
              break;
            
            case 'error':
              eventSource.close();
              reject(new Error(parsedEvent.data.message));
              break;
          }
        } catch (error) {
          console.error('Error parsing SSE data:', error);
          eventSource.close();
          reject(error);
        }
      };

      eventSource.onerror = (error) => {
        console.error('EventSource error:', error);
        eventSource.close();
        reject(new Error('Connection error'));
      };

      // Cleanup after 30 seconds
      setTimeout(() => {
        if (eventSource.readyState !== EventSource.CLOSED) {
          eventSource.close();
          reject(new Error('Request timeout'));
        }
      }, 30000);
    });
  }

  // Auth endpoints
  async getCurrentUser(): Promise<any> {
    return this.request('/api/auth/user');
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.request<{ status: string; timestamp: string }>('/health');
  }

  // API status
  async getAPIStatus(): Promise<any> {
    return this.request('/api/status');
  }
}

export const apiService = new APIService();

// Export for backward compatibility
export default apiService;
