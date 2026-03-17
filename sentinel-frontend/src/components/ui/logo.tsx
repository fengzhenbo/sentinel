"use client";

import Image from "next/image";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { icon: 32, text: "text-lg" },
  md: { icon: 48, text: "text-xl" },
  lg: { icon: 64, text: "text-3xl" },
};

export function Logo({ size = "md", showText = false, className = "" }: LogoProps) {
  const { icon, text } = sizeMap[size];

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <div className="relative" style={{ width: icon, height: icon }}>
        <Image
          src="/logo.svg"
          alt="Sentinel AI"
          width={icon}
          height={icon}
          className="drop-shadow-lg"
          priority
        />
      </div>
      {showText && (
        <div className="flex flex-col">
          <span className={`font-semibold text-foreground ${text}`}>Sentinel AI</span>
        </div>
      )}
    </div>
  );
}
