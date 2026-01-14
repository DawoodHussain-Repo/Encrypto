import { getAvatarUrl } from "../../utils/helpers";

const Avatar = ({
  name,
  size = "md",
  showStatus = false,
  status = "online",
}) => {
  const sizeClasses = {
    sm: "w-8 h-8 rounded-lg",
    md: "w-11 h-11 rounded-xl",
    lg: "w-14 h-14 rounded-2xl",
  };

  const statusSizeClasses = {
    sm: "w-2.5 h-2.5",
    md: "w-3 h-3",
    lg: "w-4 h-4",
  };

  const statusColors = {
    online: "bg-emerald-500",
    offline: "bg-gray-400",
    busy: "bg-red-500",
  };

  return (
    <div className="relative">
      <img
        src={getAvatarUrl(name)}
        alt={name}
        className={`${sizeClasses[size]} border border-white/10`}
      />
      {showStatus && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 ${statusSizeClasses[size]} ${statusColors[status]} rounded-full border-2 border-[#0d1119]`}
        />
      )}
    </div>
  );
};

export default Avatar;
