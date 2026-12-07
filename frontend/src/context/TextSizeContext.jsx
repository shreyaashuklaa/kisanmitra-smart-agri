import { createContext, useContext, useEffect, useState } from "react";

const TextSizeContext = createContext(null);

export function TextSizeProvider({ children }) {
  const [textSize, setTextSize] = useState(() => localStorage.getItem("agri_text_size") || "normal");

  useEffect(() => {
    localStorage.setItem("agri_text_size", textSize);
    const root = document.documentElement;
    root.classList.remove("text-scale-large", "text-scale-xl");
    if (textSize === "large") root.classList.add("text-scale-large");
    if (textSize === "xl") root.classList.add("text-scale-xl");
  }, [textSize]);

  return (
    <TextSizeContext.Provider value={{ textSize, setTextSize }}>
      {children}
    </TextSizeContext.Provider>
  );
}

export function useTextSize() {
  return useContext(TextSizeContext);
}
