import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { useSocket } from "./SocketContext";
import { apiClient } from "../services/api";
import { getPrivateKey } from "../utils/db";
import { ab2str, str2ab } from "../utils/helpers";
import {
  generateEphemeralKey,
  exportKey,
  signData,
  importPublicKey,
  importEphemeralKey,
  verifySignature,
  deriveSessionKey,
  encryptMessage,
  decryptMessage,
} from "../utils/crypto";

const ChatContext = createContext(null);

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const { loggedInUser } = useAuth();
  const { emit, on, off, logSecurityEvent } = useSocket();

  const [activeChat, setActiveChat] = useState(null);
  const [sessionKey, setSessionKey] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sendSeq, setSendSeq] = useState(0);
  const [recvSeq, setRecvSeq] = useState(0);
  const [handshakeStatus, setHandshakeStatus] = useState("");
  const [pendingRequest, setPendingRequest] = useState(null);

  const sessionKeyRef = useRef(null);
  const recvSeqRef = useRef(0);
  const nonceTrackerRef = useRef({});
  const ephemeralKeyRef = useRef(null);

  // Keep refs in sync
  useEffect(() => {
    sessionKeyRef.current = sessionKey;
  }, [sessionKey]);

  useEffect(() => {
    recvSeqRef.current = recvSeq;
  }, [recvSeq]);

  const handleHandshakeOffer = useCallback(
    async (payload) => {
      try {
        const res = await apiClient.get(`/user/${payload.sender}/key`);
        const senderIdentityKey = await importPublicKey(
          JSON.parse(res.data.publicKey)
        );

        const encoder = new TextEncoder();
        const dataToVerify = encoder.encode(
          JSON.stringify(payload.ephemeralKey) + payload.timestamp
        );
        const signatureBuffer = new Uint8Array(payload.signature);

        if (Date.now() - payload.timestamp > 60000) {
          logSecurityEvent(
            "REPLAY_ATTACK_DETECTED",
            `Handshake offer from ${payload.sender} expired`,
            "CRITICAL",
            payload.sender
          );
          alert("SECURITY ALERT: Handshake Offer Expired (Replay Attack?)");
          return;
        }

        const isValid = await verifySignature(
          senderIdentityKey,
          signatureBuffer,
          dataToVerify
        );

        if (!isValid) {
          logSecurityEvent(
            "INVALID_SIGNATURE",
            `Signature verification failed for handshake from ${payload.sender}`,
            "CRITICAL",
            payload.sender
          );
          alert("SECURITY ALERT: Signature Verification Failed!");
          return;
        }

        setPendingRequest(payload);
      } catch (error) {
        console.error("Handshake offer error:", error);
      }
    },
    [logSecurityEvent]
  );

  const handleHandshakeAnswer = useCallback(
    async (payload) => {
      try {
        const res = await apiClient.get(`/user/${payload.sender}/key`);
        const responderIdentityKey = await importPublicKey(
          JSON.parse(res.data.publicKey)
        );

        if (Date.now() - payload.timestamp > 60000) {
          logSecurityEvent(
            "HANDSHAKE_EXPIRED",
            `Handshake answer from ${payload.sender} expired`,
            "CRITICAL",
            payload.sender
          );
          alert("SECURITY ALERT: Handshake Answer Expired (Replay Attack?)");
          resetChat();
          return;
        }

        const encoder = new TextEncoder();
        const dataToVerify = encoder.encode(
          JSON.stringify(payload.ephemeralKey) + payload.timestamp
        );
        const signatureBuffer = new Uint8Array(payload.signature || []);
        const isValid = await verifySignature(
          responderIdentityKey,
          signatureBuffer,
          dataToVerify
        );

        if (!isValid) {
          logSecurityEvent(
            "HANDSHAKE_SIGNATURE_INVALID",
            `Signature verification failed for handshake answer from ${payload.sender}`,
            "CRITICAL",
            payload.sender
          );
          alert("SECURITY ALERT: Signature Verification Failed!");
          resetChat();
          return;
        }

        const bobEphemeralKey = await importEphemeralKey(payload.ephemeralKey);
        const myPriv = ephemeralKeyRef.current;

        const sharedKey = await deriveSessionKey(myPriv, bobEphemeralKey);
        setSessionKey(sharedKey);
        setHandshakeStatus("");
        nonceTrackerRef.current[payload.sender] = new Set();

        // Send key confirmation
        const newSeq = sendSeq + 1;
        setSendSeq(newSeq);
        const { ciphertext, iv } = await encryptMessage(
          "KEY_CONFIRMATION",
          sharedKey,
          newSeq
        );

        emit("private_message", {
          sender: loggedInUser.username,
          receiver: activeChat,
          ciphertext: ab2str(ciphertext),
          iv: ab2str(iv),
          timestamp: Date.now(),
        });
      } catch (error) {
        console.error("Handshake answer error:", error);
      }
    },
    [logSecurityEvent, sendSeq, activeChat, loggedInUser, emit]
  );

  const handlePrivateMessage = useCallback(
    async (payload) => {
      const currentSessionKey = sessionKeyRef.current;
      const currentRecvSeq = recvSeqRef.current;

      if (!currentSessionKey) return;

      const iv = new Uint8Array(str2ab(payload.iv));
      const ciphertext = str2ab(payload.ciphertext);
      const trackerKey = payload.sender;
      const nonceTracker = nonceTrackerRef.current[trackerKey] || new Set();
      nonceTrackerRef.current[trackerKey] = nonceTracker;

      let result;
      try {
        result = await decryptMessage(
          ciphertext,
          iv,
          currentSessionKey,
          currentRecvSeq,
          nonceTracker
        );

        if (result.error) {
          logSecurityEvent(
            result.error.type,
            result.error.message,
            "CRITICAL",
            payload.sender
          );
          return;
        }

        if (result.seq > currentRecvSeq) {
          setRecvSeq(result.seq);
        }
      } catch (error) {
        logSecurityEvent(
          error.type || "REPLAY_ATTACK_DETECTED",
          error.message,
          "CRITICAL",
          payload.sender
        );
        return;
      }

      let messageContent = result.content;

      // Handle KEY_CONFIRMATION
      if (messageContent === "KEY_CONFIRMATION") {
        const ackSeq = currentRecvSeq + 1;
        setRecvSeq(ackSeq);
        const { ciphertext: ackCiphertext, iv: ackIv } = await encryptMessage(
          "KEY_CONFIRMATION_ACK",
          currentSessionKey,
          ackSeq
        );
        emit("private_message", {
          sender: loggedInUser.username,
          receiver: payload.sender,
          ciphertext: ab2str(ackCiphertext),
          iv: ab2str(ackIv),
          timestamp: Date.now(),
        });
        return;
      }

      if (messageContent === "KEY_CONFIRMATION_ACK") {
        setRecvSeq(result.seq);
        logSecurityEvent(
          "KEY_EXCHANGE_COMPLETE",
          `Key confirmation ACK received from ${payload.sender}`,
          "INFO",
          payload.sender
        );
        return;
      }

      // Handle file messages
      let isFile = false;
      let fileName = "secure_file";

      try {
        if (messageContent.startsWith('{"type":"file"')) {
          const parsed = JSON.parse(messageContent);
          if (parsed.type === "file") {
            isFile = true;
            fileName = parsed.name;
            messageContent = parsed.data;
          }
        }
      } catch {
        // Not a file JSON
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: payload.sender,
          text: messageContent,
          isFile,
          fileName,
          timestamp: Date.now(),
        },
      ]);
    },
    [loggedInUser, emit, logSecurityEvent]
  );

  // Set up socket listeners
  useEffect(() => {
    if (!loggedInUser) return;

    const handleSignal = (payload) => {
      if (payload.type === "handshake_offer") {
        handleHandshakeOffer(payload);
      } else if (payload.type === "handshake_answer") {
        handleHandshakeAnswer(payload);
      }
    };

    on("signal", handleSignal);
    on("private_message", handlePrivateMessage);

    return () => {
      off("signal", handleSignal);
      off("private_message", handlePrivateMessage);
    };
  }, [
    loggedInUser,
    on,
    off,
    handleHandshakeOffer,
    handleHandshakeAnswer,
    handlePrivateMessage,
  ]);

  const startChat = async (targetUser) => {
    setActiveChat(targetUser);
    setHandshakeStatus("Initiating secure handshake...");
    setMessages([]);
    setSendSeq(0);
    setRecvSeq(0);
    nonceTrackerRef.current[targetUser] = new Set();

    const ephemeralKeyPair = await generateEphemeralKey();
    ephemeralKeyRef.current = ephemeralKeyPair.privateKey;

    const exportedEphemeralKey = await exportKey(ephemeralKeyPair.publicKey);
    const identityPrivateKey = await getPrivateKey(loggedInUser.username);

    const encoder = new TextEncoder();
    const timestamp = Date.now();
    const dataToSign = encoder.encode(
      JSON.stringify(exportedEphemeralKey) + timestamp
    );
    const signature = await signData(identityPrivateKey, dataToSign);

    emit("signal", {
      target: targetUser,
      sender: loggedInUser.username,
      type: "handshake_offer",
      ephemeralKey: exportedEphemeralKey,
      timestamp,
      signature: Array.from(new Uint8Array(signature)),
    });
    setHandshakeStatus("Waiting for response...");
  };

  const acceptHandshake = async () => {
    if (!pendingRequest) return;

    const payload = pendingRequest;
    setPendingRequest(null);

    setActiveChat(payload.sender);
    setMessages([]);
    setSendSeq(0);
    setRecvSeq(0);
    setHandshakeStatus("Establishing secure connection...");
    nonceTrackerRef.current[payload.sender] = new Set();

    const myEphemeralKeyPair = await generateEphemeralKey();
    const aliceEphemeralKey = await importEphemeralKey(payload.ephemeralKey);
    const sharedKey = await deriveSessionKey(
      myEphemeralKeyPair.privateKey,
      aliceEphemeralKey
    );

    setSessionKey(sharedKey);
    setHandshakeStatus("");

    const myExportedKey = await exportKey(myEphemeralKeyPair.publicKey);
    const identityPrivateKey = await getPrivateKey(loggedInUser.username);
    const encoder = new TextEncoder();
    const timestamp = Date.now();
    const dataToSign = encoder.encode(
      JSON.stringify(myExportedKey) + timestamp
    );
    const signatureBuffer = await signData(identityPrivateKey, dataToSign);

    emit("signal", {
      target: payload.sender,
      sender: loggedInUser.username,
      type: "handshake_answer",
      ephemeralKey: myExportedKey,
      timestamp,
      signature: Array.from(new Uint8Array(signatureBuffer)),
    });
  };

  const rejectHandshake = () => {
    setPendingRequest(null);
  };

  const sendMessage = async (text) => {
    if (!text || !sessionKey) return;

    const newSeq = sendSeq + 1;
    setSendSeq(newSeq);

    const { ciphertext, iv } = await encryptMessage(text, sessionKey, newSeq);

    emit("private_message", {
      sender: loggedInUser.username,
      receiver: activeChat,
      ciphertext: ab2str(ciphertext),
      iv: ab2str(iv),
      timestamp: Date.now(),
    });

    setMessages((prev) => [
      ...prev,
      { sender: "Me", text, timestamp: Date.now() },
    ]);
  };

  const sendFile = async (file) => {
    if (!file || !sessionKey) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("File too large (Max 2MB)");
      return;
    }

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = async (evt) => {
        const fileDataUrl = evt.target.result;

        const newSeq = sendSeq + 1;
        setSendSeq(newSeq);

        const filePayload = JSON.stringify({
          type: "file",
          name: file.name,
          mime: file.type,
          data: fileDataUrl,
        });

        const { ciphertext, iv } = await encryptMessage(
          filePayload,
          sessionKey,
          newSeq
        );

        emit("private_message", {
          sender: loggedInUser.username,
          receiver: activeChat,
          ciphertext: ab2str(ciphertext),
          iv: ab2str(iv),
          timestamp: Date.now(),
          is_file: true,
        });

        setMessages((prev) => [
          ...prev,
          {
            sender: "Me",
            text: fileDataUrl,
            isFile: true,
            fileName: file.name,
            timestamp: Date.now(),
          },
        ]);
        resolve();
      };
      reader.readAsDataURL(file);
    });
  };

  const resetChat = () => {
    if (activeChat) {
      delete nonceTrackerRef.current[activeChat];
    }
    setActiveChat(null);
    setSessionKey(null);
    setMessages([]);
    setHandshakeStatus("");
    setSendSeq(0);
    setRecvSeq(0);
    ephemeralKeyRef.current = null;
  };

  const clearAllState = () => {
    resetChat();
    nonceTrackerRef.current = {};
  };

  return (
    <ChatContext.Provider
      value={{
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
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
