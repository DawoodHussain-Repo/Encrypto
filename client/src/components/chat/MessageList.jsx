import { useEffect, useRef } from "react";
import { MessageSquare } from "lucide-react";
import MessageBubble from "./MessageBubble";

const MessageList = ({ messages, currentUser }) => {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center p-8 rounded-2xl bg-white/2 border border-white/5">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-linear-to-br from-emerald-500/10 to-cyan-500/10 flex items-center justify-center border border-white/5">
            <MessageSquare className="w-7 h-7 text-white/30" />
          </div>
          <p className="text-white/50 text-sm font-medium">No messages yet</p>
          <p className="text-white/30 text-xs mt-1">
            Send a message to start the conversation
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((message, index) => (
        <MessageBubble
          key={index}
          message={message}
          currentUser={currentUser}
        />
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
