import { createContext, useContext, useEffect, useState } from "react";

export const THEMES = [
  { id: "kisan-fresh", name: "Kisan Fresh", mode: "light", swatches: ["#F3F8EC", "#1E7B4B", "#FFB020"] },
  { id: "mitti", name: "Mitti", mode: "light", swatches: ["#FBF2E1", "#B5532A", "#E0A21A"] },
  { id: "raat", name: "Raat", mode: "dark", swatches: ["#0D1511", "#5FD38D", "#FFC857"] },
  { id: "dusk", name: "Dusk", mode: "dark", swatches: ["#1A1214", "#FF9248", "#F4C95D"] },
  { id: "system", name: "Follow System", mode: "auto", swatches: ["#F3F8EC", "#0D1511", "#1E7B4B"] },
];

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("agri_theme") || "kisan-fresh");
  const [reduceMotion, setReduceMotion] = useState(
    () => localStorage.getItem("agri_reduce_motion") === "1"
  );

  useEffect(() => {
    localStorage.setItem("agri_theme", theme);
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const apply = () => {
      let resolved = theme;
      if (theme === "system") {
        resolved = media.matches ? "raat" : "kisan-fresh";
      } else if (theme === "harvest" || theme === "light") {
        resolved = "kisan-fresh";
      } else if (theme === "midnight" || theme === "dark") {
        resolved = "raat";
      }
      root.setAttribute("data-theme", resolved);
      root.classList.toggle("dark", resolved === "raat" || resolved === "dusk");
    };

    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("agri_reduce_motion", reduceMotion ? "1" : "0");
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
  }, [reduceMotion]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, reduceMotion, setReduceMotion }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
