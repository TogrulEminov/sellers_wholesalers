"use client";

import React from "react";
import { cn } from "@/utils/cn";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer";

    const variantStyles = {
      primary:
        "bg-brand-gold text-brand-dark hover:bg-brand-copper focus:ring-brand-gold/50 shadow-sm active:scale-[0.99]",
      secondary:
        "bg-brand-dark text-white hover:bg-brand-darker focus:ring-brand-dark/50 shadow-sm active:scale-[0.99]",
      outline:
        "border border-brand-border bg-white text-brand-dark hover:bg-gray-50 focus:ring-brand-gold/30 active:scale-[0.99]",
      ghost:
        "text-brand-dark hover:bg-gray-100/80 focus:ring-gray-300 active:scale-[0.99]",
      danger:
        "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/50 shadow-sm active:scale-[0.99]",
    };

    const sizeStyles = {
      sm: "h-8 px-3 text-xs gap-1.5",
      md: "h-10 px-4 text-sm gap-2",
      lg: "h-12 px-6 text-base gap-2.5",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {loading ? (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-1" />
        ) : (
          leftIcon
        )}
        {children}
        {!loading && rightIcon}
      </button>
    );
  },
);

Button.displayName = "Button";

export default Button;
