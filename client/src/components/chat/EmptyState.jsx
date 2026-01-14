import { Shield } from "lucide-react";

const EmptyState = () => {
  return (
    <div className="flex-1 flex items-center justify-center text-center px-6 md:px-8">
      <div className="max-w-sm md:max-w-md">
        <div className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 md:mb-6 rounded-2xl bg-linear-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center border border-emerald-500/20">
          <Shield className="w-8 h-8 md:w-10 md:h-10 text-emerald-400" />
        </div>
        <h2 className="text-xl md:text-2xl font-semibold text-white mb-2 md:mb-3">
          Your messages are private
        </h2>
        <p className="text-sm text-white/50 leading-relaxed">
          Select a contact to start an end-to-end encrypted conversation. Only
          you and your recipient can read the messages.
        </p>
      </div>
    </div>
  );
};

export default EmptyState;
