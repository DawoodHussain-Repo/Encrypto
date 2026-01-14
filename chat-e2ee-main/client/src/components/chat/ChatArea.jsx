import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import EmptyState from "./EmptyState";
import HandshakeRequest from "./HandshakeRequest";

const ChatArea = ({
  activeChat,
  sessionKey,
  messages,
  handshakeStatus,
  pendingRequest,
  currentUser,
  onCloseChat,
  onSendMessage,
  onSendFile,
  onAcceptHandshake,
  onRejectHandshake,
}) => {
  return (
    <section className="bg-[#080a10] flex flex-col h-full relative overflow-hidden">
      {/* Incoming Request Notification */}
      {pendingRequest && (
        <HandshakeRequest
          sender={pendingRequest.sender}
          onAccept={onAcceptHandshake}
          onReject={onRejectHandshake}
        />
      )}

      {!activeChat ? (
        <EmptyState />
      ) : (
        <div className="flex flex-col h-full overflow-hidden">
          <ChatHeader
            activeChat={activeChat}
            sessionKey={sessionKey}
            handshakeStatus={handshakeStatus}
            onClose={onCloseChat}
          />

          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 bg-[#060810] min-h-0">
            <MessageList messages={messages} currentUser={currentUser} />
          </div>

          <MessageInput
            onSendMessage={onSendMessage}
            onSendFile={onSendFile}
            disabled={!sessionKey}
          />
        </div>
      )}
    </section>
  );
};

export default ChatArea;
