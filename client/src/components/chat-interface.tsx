import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Brain, Menu, Plus, Send, Paperclip, Lightbulb, Code, PenTool, Bot, Wifi, WifiOff } from 'lucide-react';
import MessageBubble from "./message-bubble";
import TypingIndicator from "./typing-indicator";
import type { Message, Conversation } from "@/lib/api";

interface ChatInterfaceProps {
  conversationId: string | null;
  onNewConversation: (id: string) => void;
  onOpenSidebar: () => void;
}

export default function ChatInterface({ 
  conversationId, 
  onNewConversation, 
  onOpenSidebar 
}: ChatInterfaceProps) {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ connected: boolean; model: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Check AI service status
  const { data: aiStatusData } = useQuery({
    queryKey: ['ai-status'],
    queryFn: () => apiService.getAIStatus(),
    refetchInterval: 30000, // Check every 30 seconds
    retry: 3,
  });

  useEffect(() => {
    if (aiStatusData) {
      setAiStatus({
        connected: aiStatusData.connected,
        model: aiStatusData.model
      });
    }
  }, [aiStatusData]);

  const { data: messages = [], isLoading } = useQuery<Message[]>({
    queryKey: ["messages", conversationId],
    queryFn: () => conversationId ? apiService.getMessages(conversationId) : Promise.resolve([]),
    enabled: !!conversationId,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ conversationId, content }: { conversationId: string; content: string }) => {
      setIsTyping(true);
    
      return apiService.sendMessage(conversationId, { content }, (event) => {
        switch (event.type) {
          case 'typing':
            setIsTyping(event.data);
            break;
          case 'titleUpdate':
            // Handle title update if needed
            queryClient.invalidateQueries({ queryKey: ["conversations"] });
            break;
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      setMessage("");
      setIsTyping(false);
    },
    onError: (error: Error) => {
      setIsTyping(false);
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to send message. Please try again.",
      });
    },
  });

  const createConversationMutation = useMutation({
    mutationFn: async (title: string) => {
      return apiService.createConversation({ title });
    },
    onSuccess: (newConversation: Conversation) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      onNewConversation(newConversation.id);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    if (!conversationId) {
      try {
        const newConversation = await createConversationMutation.mutateAsync("New Conversation");
        sendMessageMutation.mutate({
          conversationId: newConversation.id,
          content: message.trim(),
        });
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to create conversation. Please try again.",
        });
      }
    } else {
      sendMessageMutation.mutate({
        conversationId,
        content: message.trim(),
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const insertTemplate = (template: string) => {
    setMessage(template);
    textareaRef.current?.focus();
  };

  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + "px";
    }
  };

  useEffect(() => {
    autoResizeTextarea();
  }, [message]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white border-b border-gray-100 p-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onOpenSidebar} className="text-gray-600">
            <Menu className="w-4 h-4" />
          </Button>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-black">GeevaAI</span>
            {aiStatus && (
              <div className="flex items-center space-x-1">
                {aiStatus.connected ? (
                  <Wifi className="w-3 h-3 text-green-500" />
                ) : (
                  <WifiOff className="w-3 h-3 text-red-500" />
                )}
                <span className="text-xs text-gray-500">{aiStatus.model}</span>
              </div>
            )}
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => createConversationMutation.mutate("New Conversation")}
            className="text-gray-600"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4 lg:p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {!conversationId || messages.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center mx-auto mb-8">
                <Bot className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-light text-black mb-4">Welcome to GeevaAI</h2>
              <p className="text-gray-600 max-w-md mx-auto text-lg leading-relaxed">
                Your intelligent AI assistant is ready to help. Ask me anything or start a conversation.
              </p>
              {aiStatus && (
                <div className="mt-4 flex items-center justify-center space-x-2">
                  {aiStatus.connected ? (
                    <Wifi className="w-4 h-4 text-green-500" />
                  ) : (
                    <WifiOff className="w-4 h-4 text-red-500" />
                  )}
                  <span className="text-sm text-gray-500">
                    {aiStatus.connected ? 'AI Connected' : 'AI Disconnected'} - {aiStatus.model}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <>
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="flex justify-start mb-4">
                        <div className="max-w-xs lg:max-w-2xl">
                          <div className="h-16 bg-gray-100 rounded-2xl"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                messages.map((msg) => (
                  <MessageBubble key={msg.id} message={msg} />
                ))
              )}
              
              {isTyping && <TypingIndicator />}
            </>
          )}
        </div>
        <div ref={messagesEndRef} />
      </ScrollArea>

      {/* Message Input */}
      <div className="border-t border-gray-100 bg-white p-4 lg:p-6">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="relative">
            <div className="relative">
              <Textarea
                ref={textareaRef}
                placeholder="Ask me anything..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                className="min-h-[56px] bg-gray-50 border-gray-200 rounded-2xl px-6 py-4 pr-20 resize-none focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                disabled={sendMessageMutation.isPending || !aiStatus?.connected}
              />
              
              <div className="absolute right-2 bottom-2 flex items-center space-x-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-gray-600"
                >
                  <Paperclip className="w-4 h-4" />
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!message.trim() || sendMessageMutation.isPending || !aiStatus?.connected}
                  className="bg-black text-white hover:bg-gray-800 rounded-full"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center justify-between mt-4">
              <div className="flex space-x-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => insertTemplate("Explain a concept: ")}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full"
                >
                  <Lightbulb className="w-3 h-3 mr-1" />
                  Explain
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => insertTemplate("Write code for: ")}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full"
                >
                  <Code className="w-3 h-3 mr-1" />
                  Code
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => insertTemplate("Help me write: ")}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full"
                >
                  <PenTool className="w-3 h-3 mr-1" />
                  Write
                </Button>
              </div>
              
              <div className="text-xs text-gray-500 hidden sm:block">
                Press Enter to send, Shift+Enter for new line
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
