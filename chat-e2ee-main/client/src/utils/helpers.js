// Helper: ArrayBuffer to Base64
export const ab2str = (buf) => {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
};

// Helper: Base64 to ArrayBuffer
export const str2ab = (str) => {
  const binaryString = atob(str);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
};

// Avatar URL generator
export const getAvatarUrl = (name) =>
  `https://api.dicebear.com/7.x/miniavs/svg?seed=${encodeURIComponent(name)}`;

// Format time for messages
export const formatTime = (timestamp) => {
  if (!timestamp) return "";
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};
