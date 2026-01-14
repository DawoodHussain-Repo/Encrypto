import { Shield, LogOut, X } from "lucide-react";
import { Avatar, Button } from "../common";
import UserList from "./UserList";

const Sidebar = ({
  currentUser,
  users,
  activeChat,
  onUserClick,
  onLogout,
  onViewLogs,
  onClose,
}) => {
  return (
    <aside className="bg-[#0d1119] border-r border-white/5 flex flex-col h-full w-full">
      {/* User Profile */}
      <div className="p-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <Avatar name={currentUser} size="lg" showStatus status="online" />
          <div className="flex-1 min-w-0">
            <p className="text-base font-semibold truncate">{currentUser}</p>
            <p className="text-xs text-emerald-400/80 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Online
            </p>
          </div>
          {/* Mobile Close Button */}
          {onClose && (
            <button
              onClick={onClose}
              className="md:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10 transition"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Conversations Header */}
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-widest text-white/40 font-medium">
          Conversations
        </p>
        <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full text-white/50">
          {users.length} online
        </span>
      </div>

      {/* User List */}
      <div className="flex-1 overflow-y-auto px-3 py-3 min-h-0">
        <UserList
          users={users}
          activeChat={activeChat}
          onUserClick={onUserClick}
        />
      </div>

      {/* Footer Actions */}
      <div className="p-3 border-t border-white/5 space-y-2 shrink-0">
        <Button
          variant="secondary"
          onClick={onViewLogs}
          icon={Shield}
          size="sm"
          className="w-full"
        >
          Security Logs
        </Button>
        <Button
          variant="danger"
          onClick={onLogout}
          icon={LogOut}
          size="sm"
          className="w-full"
        >
          Sign out
        </Button>
      </div>
    </aside>
  );
};

export default Sidebar;
