import { Users, Lock } from "lucide-react";
import { Avatar } from "../common";

const UserList = ({ users, activeChat, onUserClick }) => {
  if (users.length === 0) {
    return (
      <div className="text-center py-8 md:py-12">
        <Users className="w-8 h-8 md:w-10 md:h-10 mx-auto mb-3 opacity-30" />
        <p className="text-white/40 text-sm">No users online yet</p>
        <p className="text-white/25 text-xs mt-1">Invite someone to chat</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {users.map((user) => (
        <button
          key={user}
          onClick={() => onUserClick(user)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 ${
            activeChat === user
              ? "bg-white/10 shadow-lg shadow-black/20"
              : "hover:bg-white/5 active:bg-white/10"
          }`}
        >
          <Avatar name={user} size="md" showStatus status="online" />
          <div className="text-left flex-1 min-w-0">
            <p className="font-medium text-white truncate text-sm">{user}</p>
            <p
              className={`text-xs truncate flex items-center gap-1 ${
                activeChat === user ? "text-emerald-400/80" : "text-white/40"
              }`}
            >
              {activeChat === user ? (
                <>
                  <Lock size={10} className="shrink-0" /> Encrypted
                </>
              ) : (
                "Available"
              )}
            </p>
          </div>
          {activeChat === user && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          )}
        </button>
      ))}
    </div>
  );
};

export default UserList;
