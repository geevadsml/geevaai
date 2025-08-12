import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Brain, Copy, ThumbsUp, ThumbsDown, Check } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Message } from "@shared/schema";

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        description: "Message copied to clipboard",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        description: "Failed to copy message",
      });
    }
  };

  const formatTime = (date: Date | string) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (message.isUser) {
    return (
      <div className="flex justify-end animate-fade-in">
        <div className="max-w-xs lg:max-w-2xl">
          <div className="bg-black text-white rounded-2xl rounded-tr-md px-6 py-4">
            <p className="text-sm lg:text-base whitespace-pre-wrap">{message.content}</p>
          </div>
          <div className="flex items-center justify-end space-x-2 mt-2">
            <span className="text-xs text-gray-500">{formatTime(message.createdAt!)}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={copyToClipboard}
              className="text-gray-400 hover:text-gray-600 p-1 h-auto"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start animate-fade-in">
      <div className="max-w-xs lg:max-w-3xl">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <Brain className="w-4 h-4 text-gray-600" />
          </div>
          <div className="bg-gray-50 rounded-2xl rounded-tl-md px-6 py-4 border border-gray-100">
            <div className="prose prose-sm max-w-none">
              <div 
                className="text-gray-800 whitespace-pre-wrap"
                dangerouslySetInnerHTML={{
                  __html: message.content.replace(/\n/g, '<br />')
                }}
              />
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2 mt-2 ml-11">
          <span className="text-xs text-gray-500">{formatTime(message.createdAt!)}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={copyToClipboard}
            className="text-gray-400 hover:text-gray-600 p-1 h-auto"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-gray-600 p-1 h-auto"
          >
            <ThumbsUp className="w-3 h-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-gray-600 p-1 h-auto"
          >
            <ThumbsDown className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
