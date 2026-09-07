"use client";
import dynamic from "next/dynamic";

// 🟢 Disable SSR for the chat UI to prevent pre-rendering issues with useChat
const ChatUI = dynamic(() => import("../../ui/assistant/ChatUI"), {
  ssr: false,
});

export default function Page() {
  return (
    <div className="flex flex-col h-full max-w-xl mx-auto ">
      <div className="flex-1 overflow-y-auto space-y-4">
        <ChatUI />
      </div>
    </div>
  );
}
