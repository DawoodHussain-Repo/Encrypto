import { X, Lock, Loader2 } from "lucide-react";
import { Avatar } from "../common";

const ChatHeader = ({ activeChat, sessionKey, handshakeStatus, onClose }) => {
  return (
    <header className="shrink-0 px-4 md:px-6 py-3 md:py-4 border-b border-white/5 bg-[#0a0d14] flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <Avatar name={activeChat} size="md" showStatus status="online" />
        <div className="min-w-0">
          <p className="text-base md:text-lg font-semibold truncate">
            {activeChat}
          </p>
          <p className="text-xs text-white/50 flex items-center gap-1.5">
            {sessionKey ? (
              <>
                <Lock size={12} className="text-emerald-400 shrink-0" />
                <span className="truncate">End-to-end encrypted</span>
              </>
            ) : (
              <>
                <Loader2
                  size={12}
                  className="text-yellow-400 animate-spin shrink-0"
                />
                <span className="truncate">
                  {handshakeStatus || "Connecting..."}
                </span>
              </>
            )}
          </p>
        </div>
      </div>
      <button
        onClick={onClose}
        className="shrink-0 p-2 text-white/50 hover:text-white hover:bg-white/5 rounded-lg transition"
      >
        <X size={18} />
      </button>
    </header>
  );
};

export default ChatHeader;
