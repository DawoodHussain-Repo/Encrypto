import { useState, useRef } from "react";
import { Paperclip, Send as SendIcon, Loader2 } from "lucide-react";

const MessageInput = ({ onSendMessage, onSendFile, disabled }) => {
  const [inputText, setInputText] = useState("");
  const fileInputRef = useRef(null);

  const handleSend = () => {
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText("");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onSendFile(file);
      e.target.value = "";
    }
  };

  if (disabled) {
    return (
      <div className="shrink-0 px-4 md:px-6 py-4 border-t border-white/5 bg-[#0a0d14]">
        <div className="flex items-center justify-center gap-3 text-white/40 text-sm">
          <Loader2 size={16} className="animate-spin" />
          <span className="hidden sm:inline">
            Establishing secure connection...
          </span>
          <span className="sm:hidden">Connecting...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="shrink-0 px-3 md:px-6 py-3 md:py-4 border-t border-white/5 bg-[#0a0d14]">
      <div className="flex items-center gap-2 md:gap-3">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          id="file-upload"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="shrink-0 p-2 md:p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition"
          title="Attach file"
        >
          <Paperclip size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <input
            type="text"
            className="w-full bg-[#060810] border border-white/10 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-sm text-white placeholder-white/40 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message..."
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={!inputText.trim()}
          className="shrink-0 flex items-center justify-center bg-linear-to-r from-emerald-500 to-cyan-500 text-white p-2.5 md:px-5 md:py-3 rounded-xl font-medium shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:scale-[1.02] transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:shadow-none"
        >
          <SendIcon size={18} />
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
