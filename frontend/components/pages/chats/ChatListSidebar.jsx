"use client";

import ChatItem from "@/components/pages/profile/chat/ChatItem";
import { Input } from "@/components/ui/input";
import { Search, MessageSquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useChatListSidebar } from "@/hooks/chat/useChatModules";

export default function ChatListSidebar({ basePath = "/chats" }) {
  const {
    params,
    loading,
    searchQuery,
    setSearchQuery,
    filteredChats,
    handleChatClick,
  } = useChatListSidebar(basePath);

  return (
    <div className="w-full h-full flex flex-col bg-background border-r border-border">
      {}
      <div className="p-4 border-b border-border space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Chats</h2>
          <Button size="icon" variant="ghost">
            <MessageSquarePlus className="w-5 h-5" />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search chats..."
            className="pl-9 bg-muted/50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredChats.length > 0 ? (
          <div className="divide-y divide-border">
            {filteredChats.map((chat) => (
              <div
                key={chat.id}
                className={params.chatId === chat.id ? "bg-muted/50" : ""}
              >
                <ChatItem
                  chat={chat}
                  onClick={() => handleChatClick(chat.id)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-muted-foreground">
            <p>No chats found</p>
          </div>
        )}
      </div>
    </div>
  );
}
