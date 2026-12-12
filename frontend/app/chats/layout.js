"use client";

import ChatListSidebar from "@/components/pages/chats/ChatListSidebar";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";

export default function ChatLayout({ children }) {
  const params = useParams();
  const isChatOpen = !!params.chatId;

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden bg-canvas text-ink">
      <div
        className={cn(
          "w-full shrink-0 border-r border-border bg-surface transition-all duration-300 md:w-[340px] lg:w-[380px]",
          isChatOpen ? "hidden md:flex" : "flex"
        )}
      >
        <ChatListSidebar />
      </div>

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col bg-canvas",
          !isChatOpen ? "hidden md:flex" : "flex"
        )}
      >
        {children}
      </div>
    </div>
  );
}
