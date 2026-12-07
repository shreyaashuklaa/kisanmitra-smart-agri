const LANG_MAP = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
  ta: "ta-IN",
  te: "te-IN",
};

export function getSpeechLang(lang) {
  return LANG_MAP[lang] || "en-IN";
}

export function isSpeechRecognitionSupported() {
  return typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isTTSSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speakText(text, lang = "en") {
  if (!isTTSSupported() || !text) return false;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = getSpeechLang(lang);
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
  return true;
}

export function startListening({ lang = "en", onResult, onError, onEnd }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    onError?.("Voice input not supported");
    return null;
  }
  const recognition = new SR();
  recognition.lang = getSpeechLang(lang);
  recognition.interimResults = false;
  recognition.onresult = (e) => {
    const transcript = e.results?.[0]?.[0]?.transcript || "";
    onResult?.(transcript);
  };
  recognition.onerror = (e) => onError?.(e.error || "Voice error");
  recognition.onend = () => onEnd?.();
  recognition.start();
  return recognition;
}

export function stopSpeaking() {
  if (isTTSSupported()) {
    window.speechSynthesis.cancel();
  }
}
