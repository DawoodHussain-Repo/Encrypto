const Input = ({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  onKeyDown,
  className = "",
  ...props
}) => {
  return (
    <div>
      {label && (
        <label className="block text-xs uppercase tracking-wider text-white/40 mb-2 font-medium">
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        className={`w-full bg-[#090c13] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/40 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition ${className}`}
        {...props}
      />
    </div>
  );
};

export default Input;
