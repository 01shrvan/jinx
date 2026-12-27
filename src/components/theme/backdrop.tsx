"use client";

import { Scene } from "./scene";
import { useTheme } from "./theme-provider";

export function Backdrop() {
  const { theme, picture } = useTheme();

  return (
    <div
      key={theme}
      className="absolute inset-0 animate-in duration-700 fade-in"
    >
      {theme !== "yours" && <Scene name={theme} />}
      {theme === "yours" && picture && (
        <>
          <img src={picture} alt="" className="size-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-b from-room/45 via-room/35 to-room/80" />
        </>
      )}
    </div>
  );
}
