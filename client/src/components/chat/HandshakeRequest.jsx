import { Lock } from "lucide-react";
import { Avatar, Button } from "../common";

const HandshakeRequest = ({ sender, onAccept, onReject }) => {
  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#0f131d] border border-white/10 rounded-2xl p-5 md:p-6 w-full max-w-sm shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <Avatar name={sender} size="md" />
          <div className="min-w-0">
            <p className="font-semibold text-white truncate">{sender}</p>
            <p className="text-xs text-emerald-400 flex items-center gap-1">
              <Lock size={10} className="shrink-0" /> Signature verified
            </p>
          </div>
        </div>
        <p className="text-white/70 text-sm mb-5">
          wants to start a secure encrypted chat with you.
        </p>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={onReject}
            size="sm"
            className="flex-1"
          >
            Decline
          </Button>
          <Button
            variant="primary"
            onClick={onAccept}
            size="sm"
            className="flex-1"
          >
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HandshakeRequest;
