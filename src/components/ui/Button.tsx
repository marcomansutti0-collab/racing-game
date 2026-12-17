import React, { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline";
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  children,
  className = "",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center font-bold text-sm tracking-wider uppercase transition-all duration-200 cursor-pointer select-none rounded-xl disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary:
      "bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 text-white shadow-lg shadow-indigo-600/30 active:scale-95 px-6 py-3",
    secondary:
      "bg-white/10 hover:bg-white/15 text-white border border-white/10 px-4 py-2 text-xs",
    outline:
      "border border-white/20 hover:border-white/40 text-gray-300 hover:text-white px-4 py-2 text-xs",
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
