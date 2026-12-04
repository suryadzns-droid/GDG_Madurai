import React from "react";

const COLORS = ["#4285F4", "#EA4335", "#FBBC04", "#34A853"];

/**
 * Four Google-colour dashes shown under every section title.
 * `emerge` marks each dash as its own piece for the Agenda's fly-out animation.
 */
export function TitleDashes({ className = "", emerge = false }: { className?: string; emerge?: boolean }) {
  return (
    <div className={`flex items-center gap-2 ${className}`} aria-hidden="true">
      {COLORS.map((c) => (
        <span
          key={c}
          data-emerge={emerge ? "" : undefined}
          className="block w-10 h-[6px] rounded-full"
          style={{ backgroundColor: c }}
        />
      ))}
    </div>
  );
}
