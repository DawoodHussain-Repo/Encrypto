import { Paperclip } from "lucide-react";
import { Avatar } from "../common";
import { formatTime } from "../../utils/helpers";

const MessageBubble = ({ message, currentUser }) => {
  const isSender = message.sender === "Me";
  const time = formatTime(message.timestamp);
  const avatarName = isSender ? currentUser : message.sender;

  const renderContent = () => {
    if (message.isFile || message.text?.startsWith("data:")) {
      if (message.text?.startsWith("data:image")) {
        return (
          <div>
            <img
              src={message.text}
              alt={message.fileName}
              className="rounded-xl max-w-full sm:max-w-[240px] md:max-w-[280px]"
            />
            <p className="text-xs mt-2 opacity-60 truncate">
              {message.fileName}
            </p>
          </div>
        );
      }
      return (
        <a
          href={message.text}
          download={message.fileName || "secure_file"}
          className="flex items-center gap-3 hover:opacity-80 transition"
        >
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
            <Paperclip size={18} />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">
              {message.fileName || "File"}
            </p>
            <p className="text-xs opacity-60">Click to download</p>
          </div>
        </a>
      );
    }
    return (
      <span className="break-words whitespace-pre-wrap">{message.text}</span>
    );
  };

  return (
    <div
      className={`flex items-end gap-2 ${
        isSender ? "justify-end" : "justify-start"
      }`}
    >
      {!isSender && (
        <div className="shrink-0 hidden sm:block">
          <Avatar name={avatarName} size="sm" />
        </div>
      )}
      <div
        className={`max-w-[85%] sm:max-w-[75%] md:max-w-[70%] flex flex-col gap-1 ${
          isSender ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`rounded-2xl px-3 md:px-4 py-2 md:py-2.5 text-[13px] md:text-[14px] leading-relaxed ${
            isSender
              ? "bg-linear-to-br from-emerald-500 to-cyan-500 text-white rounded-br-md shadow-lg shadow-emerald-500/10"
              : "bg-[#12151f] text-white/90 rounded-bl-md border border-white/5"
          }`}
        >
          {renderContent()}
        </div>
        <span className="text-[10px] text-white/30 px-1">{time}</span>
      </div>
      {isSender && (
        <div className="shrink-0 hidden sm:block">
          <Avatar name={avatarName} size="sm" />
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
