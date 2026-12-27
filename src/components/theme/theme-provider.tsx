"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { loadPicture, savePicture } from "@/lib/picture";
import { remember } from "@/lib/remember";
import { THEME_COOKIE, type ThemeName } from "@/lib/themes";

type ThemeValue = {
  theme: ThemeName;
  picture: string | null;
  setTheme: (theme: ThemeName) => void;
  addPicture: (file: File) => Promise<void>;
};

const ThemeContext = createContext<ThemeValue | null>(null);

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme needs a ThemeProvider above it");
  return value;
}

export function ThemeProvider({
  initial,
  children,
}: {
  initial: ThemeName;
  children: React.ReactNode;
}) {
  const [theme, setThemeName] = useState(initial);
  const [picture, setPicture] = useState<string | null>(null);

  useEffect(() => setPicture(loadPicture()), []);

  function setTheme(next: ThemeName) {
    document.documentElement.dataset.theme = next;
    remember(THEME_COOKIE, next);
    setThemeName(next);
  }

  async function addPicture(file: File) {
    setPicture(await savePicture(file));
    setTheme("yours");
  }

  return (
    <ThemeContext value={{ theme, picture, setTheme, addPicture }}>
      {children}
    </ThemeContext>
  );
}
