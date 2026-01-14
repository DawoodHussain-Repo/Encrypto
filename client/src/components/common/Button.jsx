import { Loader2 } from "lucide-react";

const Button = ({
  children,
  onClick,
  disabled = false,
  variant = "primary",
  size = "md",
  loading = false,
  icon: Icon,
  className = "",
  ...props
}) => {
  const baseClasses =
    "font-medium transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed";

  const variantClasses = {
    primary:
      "bg-linear-to-r from-emerald-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 hover:scale-[1.02] disabled:opacity-40 disabled:hover:scale-100",
    secondary: "bg-white/5 hover:bg-white/10 text-white/70 hover:text-white",
    danger: "bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300",
    ghost: "text-white/50 hover:text-white hover:bg-white/5",
  };

  const sizeClasses = {
    sm: "px-3 py-2 rounded-lg text-sm",
    md: "px-5 py-3 rounded-xl text-sm",
    lg: "px-6 py-3.5 rounded-xl text-base",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 size={18} className="animate-spin" />
          Processing...
        </>
      ) : (
        <>
          {Icon && <Icon size={16} />}
          {children}
        </>
      )}
    </button>
  );
};

export default Button;
