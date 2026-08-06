import { LoaderCircle } from "lucide-react";

const variants = {
  primary: "bg-teal text-white hover:bg-teal-deep focus-visible:ring-teal/40",
  coral: "bg-coral text-white hover:bg-[#cb5e2c] focus-visible:ring-coral/40",
  outline: "border border-line bg-cream text-ink hover:border-teal/40 hover:bg-teal-soft/50 focus-visible:ring-teal/30",
  ghost: "bg-transparent text-ink hover:bg-teal-soft/60 focus-visible:ring-teal/30",
  danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-400/40"
};

export function Button({
  children,
  className = "",
  variant = "primary",
  loading = false,
  icon: Icon,
  type = "button",
  disabled,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}
