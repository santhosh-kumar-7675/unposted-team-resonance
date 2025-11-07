import type { ReactNode, RefObject } from "react";

interface ShareImageWrapperProps {
  children: ReactNode;
  shareRef: RefObject<HTMLDivElement | null>;
  className?: string;
}


export function ShareImageWrapper({
  children,
  shareRef,
  className = "",
}: ShareImageWrapperProps) {
  return (
    <div
      ref={shareRef}
      className={`fixed -left-[10000px] -top-[10000px] opacity-0 pointer-events-none ${className}`}
      style={{ display: "none" }}
    >
      {/* Mobile-optimized share container */}
      <div className="w-[400px] h-[700px] p-8 bg-gradient-to-br from-background to-card border-2 border-border shadow-glow relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/10 to-accent/10 rounded-full -translate-y-16 translate-x-16" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-secondary/10 to-muted/10 rounded-full translate-y-12 -translate-x-12" />

        {/* Content */}
        <div className="relative z-10 h-full flex flex-col justify-center">
          {children}
        </div>
      </div>
    </div>
  );
}
