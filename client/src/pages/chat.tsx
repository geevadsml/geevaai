import { useState } from "react";
import { useParams } from "wouter";
import Sidebar from "@/components/sidebar";
import ChatInterface from "@/components/chat-interface";

export default function ChatPage() {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(conversationId || null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)}
        selectedConversationId={selectedConversationId}
        onSelectConversation={setSelectedConversationId}
      />
      
      <div className="flex-1 flex flex-col">
        <ChatInterface
          conversationId={selectedConversationId}
          onNewConversation={setSelectedConversationId}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
      </div>
    </div>
  );
}
