import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { useChat } from "../context/ChatContext";
import { Sidebar, ChatArea } from "../components/chat";
import LogViewer from "../components/LogViewer";

const ChatPage = () => {
  const { loggedInUser, logout } = useAuth();
  const { users } = useSocket();
  const {
    activeChat,
    sessionKey,
    messages,
    handshakeStatus,
    pendingRequest,
    startChat,
    acceptHandshake,
    rejectHandshake,
    sendMessage,
    sendFile,
    resetChat,
    clearAllState,
  } = useChat();

  const [showLogViewer, setShowLogViewer] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  if (!loggedInUser) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    clearAllState();
    logout();
  };

  const handleUserClick = (user) => {
    startChat(user);
    setShowMobileSidebar(false);
  };

  return (
    <div className="h-screen bg-[#030508] text-white flex flex-col md:items-center md:justify-center md:p-4 lg:p-6">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#0a0d14] border-b border-white/5">
        <button
          onClick={() => setShowMobileSidebar(true)}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-semibold">CipherChat</h1>
        <div className="w-9" />
      </div>

      {/* Main Container */}
      <div className="flex-1 w-full md:max-w-5xl md:h-[85vh] md:rounded-3xl overflow-hidden md:border border-white/10 md:shadow-2xl bg-[#0a0d14] flex">
        {/* Mobile Sidebar Overlay */}
        {showMobileSidebar && (
          <div
            className="md:hidden fixed inset-0 bg-black/60 z-40"
            onClick={() => setShowMobileSidebar(false)}
          />
        )}

        {/* Sidebar */}
        <div
          className={`
            fixed md:relative inset-y-0 left-0 z-50 w-[280px] 
            transform transition-transform duration-300 ease-in-out
            ${
              showMobileSidebar
                ? "translate-x-0"
                : "-translate-x-full md:translate-x-0"
            }
          `}
        >
          <Sidebar
            currentUser={loggedInUser.username}
            users={users}
            activeChat={activeChat}
            onUserClick={handleUserClick}
            onLogout={handleLogout}
            onViewLogs={() => setShowLogViewer(true)}
            onClose={() => setShowMobileSidebar(false)}
          />
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <ChatArea
            activeChat={activeChat}
            sessionKey={sessionKey}
            messages={messages}
            handshakeStatus={handshakeStatus}
            pendingRequest={pendingRequest}
            currentUser={loggedInUser.username}
            onCloseChat={resetChat}
            onSendMessage={sendMessage}
            onSendFile={sendFile}
            onAcceptHandshake={acceptHandshake}
            onRejectHandshake={rejectHandshake}
          />
        </div>
      </div>

      {showLogViewer && <LogViewer onClose={() => setShowLogViewer(false)} />}
    </div>
  );
};

export default ChatPage;
