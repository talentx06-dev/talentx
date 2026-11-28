"use client";

import React, { forwardRef } from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "gold" | "danger";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className = "",
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      type = "button",
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-200 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[0.98]";

    const variantStyles = {
      primary: "bg-[#E11D2A] text-white hover:bg-[#C91824] shadow-md shadow-red-600/20 font-semibold",
      secondary: "bg-[#0B132B] text-white hover:bg-[#152243] shadow-sm font-semibold",
      outline: "border-2 border-[#E11D2A] text-[#E11D2A] hover:bg-[#E11D2A] hover:text-white bg-transparent font-semibold",
      ghost: "text-[#0B132B] hover:bg-red-50 hover:text-[#E11D2A] bg-transparent font-semibold",
      gold: "bg-gradient-to-r from-[#E11D2A] to-[#DC2626] text-white font-bold hover:brightness-110 shadow-md shadow-red-600/25",
      danger: "bg-red-600 text-white hover:bg-red-700 font-semibold",
    }[variant];

    const sizeStyles = {
      sm: "h-8 px-3 text-xs tracking-wider uppercase rounded-full gap-1.5",
      md: "h-10 px-5 text-xs tracking-[0.18em] uppercase rounded-full gap-2",
      lg: "h-12 px-8 text-sm tracking-[0.2em] uppercase rounded-full gap-2.5",
    }[size];

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${variantStyles} ${sizeStyles} ${className}`}
        {...props}
      >
        {isLoading ? (
          <span className="inline-flex items-center gap-2">
            <svg
              className="h-4 w-4 animate-spin text-current"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
            <span>Please wait…</span>
          </span>
        ) : (
          <>
            {leftIcon && <span className="shrink-0">{leftIcon}</span>}
            <span>{children}</span>
            {rightIcon && <span className="shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
