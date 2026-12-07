import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Mic, MicOff, Send, Volume2, Trash2, ImagePlus } from "lucide-react";
import { apiRequest } from "../services/api";
import { useToast } from "../components/ui/Toast";
import {
  isSpeechRecognitionSupported,
  isTTSSupported,
  speakText,
  stopSpeaking,
  startListening,
} from "../utils/speech";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const QUICK_CHIPS = {
  en: ["Why are tomato leaves turning yellow?", "How to apply for PM-KISAN?", "Best fertilizer for wheat?"],
  hi: ["टमाटर की पत्तियाँ पीली क्यों हो रही हैं?", "पीएम-किसान के लिए आवेदन कैसे करें?", "गेहूँ के लिए सही खाद?"],
  mr: ["टोमॅटोची पाने पिवळी का पडत आहेत?", "पीएम-किसान अर्ज कसा करावा?", "गव्हासाठी योग्य खत कोणते?"],
  ta: ["தக்காளி இலைகள் ஏன் மஞ்சளாகின்றன?", "PM-KISAN விண்ணப்பிப்பது எப்படி?", "கோதுமைக்கு சிறந்த உரம்?"],
  te: ["టమోటా ఆకులు ఎందుకు పసుపు రంగులోకి మారుతున్నాయి?", "PM-KISAN కు ఎలా దరఖాస్తు చేయాలి?", "గోధుమకు మంచి ఎరువు ఏది?"],
};

export default function Chatbot() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language || "en";
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [messages, setMessages] = useState([]);
  const { showToast } = useToast();
  const bottomRef = useRef(null);

  useEffect(() => {
    apiRequest("/chat/history")
      .then((res) => setMessages(res.messages || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || streaming) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: query },
      { role: "assistant", content: "" },
    ]);
    setInput("");
    setStreaming(true);

    try {
      const token = localStorage.getItem("agri_token");
      const resp = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: query, lang }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.error || "Chat failed");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = JSON.parse(line.slice(6));
          if (payload.text) {
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              copy[copy.length - 1] = { ...last, content: last.content + payload.text };
              return copy;
            });
          }
        }
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setStreaming(false);
    }
  };

  const handlePhotoAttach = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("crop_type", "Tomato");
    fd.append("image", file);
    try {
      const res = await apiRequest("/disease/predict", { method: "POST", body: fd });
      const d = res.diagnosis;
      await sendMessage(
        `My leaf check showed ${d.predicted_disease} (${d.confidence}%). What should I do?`
      );
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleClear = async () => {
    stopSpeaking();
    await apiRequest("/chat/history", { method: "DELETE" }).catch(() => {});
    setMessages([]);
  };

  const handleVoice = () => {
    setListening(true);
    startListening({
      lang,
      onResult: (txt) => {
        setInput(txt);
        setListening(false);
      },
      onError: () => {
        setListening(false);
        showToast("Voice capture failed.", "error");
      },
      onEnd: () => setListening(false),
    });
  };

  const chips = QUICK_CHIPS[lang] || QUICK_CHIPS.en;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-serif text-3xl font-bold text-soil">{t("chatbot.title")}</h1>
          <p className="text-sm text-soil-muted mt-0.5">{t("chatbot.subtitle")}</p>
        </div>
        <button
          onClick={handleClear}
          className="px-3.5 py-2 rounded-xl border border-soil-border bg-surface text-xs font-semibold text-soil inline-flex items-center gap-1.5"
        >
          <Trash2 className="w-4 h-4" />
          <span>{t("chatbot.clear")}</span>
        </button>
      </div>

      {/* Quick Chips */}
      <div className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c}
            onClick={() => sendMessage(c)}
            className="text-xs px-3 py-2 rounded-xl bg-oat border border-soil-border text-soil font-medium hover:border-leaf"
          >
            {c}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="bg-surface border border-soil-border rounded-2xl p-5 h-[400px] overflow-y-auto space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              m.role === "user"
                ? "ml-auto bg-leaf text-cream"
                : "bg-oat text-soil border border-soil-border"
            }`}
          >
            <p>{m.content || "..."}</p>
            {m.role === "assistant" && m.content && isTTSSupported() && (
              <button
                type="button"
                onClick={() => speakText(m.content, lang)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-leaf hover:underline"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{t("app.readAloud")}</span>
              </button>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex gap-2"
      >
        <label
          className="px-3.5 py-3 rounded-xl border border-soil-border bg-surface text-soil cursor-pointer flex items-center"
          title={t("chatbot.attachPhoto")}
        >
          <ImagePlus className="w-5 h-5" />
          <input type="file" accept="image/*" onChange={handlePhotoAttach} className="hidden" />
        </label>

        {isSpeechRecognitionSupported() && (
          <button
            type="button"
            onClick={handleVoice}
            className={`px-3.5 py-3 rounded-xl border ${
              listening
                ? "bg-turmeric text-soil border-turmeric"
                : "bg-surface border-soil-border text-soil"
            }`}
            aria-label={t("app.voiceInput")}
          >
            {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        )}

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("chatbot.placeholder")}
          className="flex-1 px-4 py-3 rounded-xl border border-soil-border bg-surface text-soil"
        />
        <button
          type="submit"
          disabled={streaming}
          className="btn-tap px-5 rounded-xl bg-leaf hover:bg-leaf-dark text-cream font-semibold inline-flex items-center gap-2 disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">{t("chatbot.send")}</span>
        </button>
      </form>
    </div>
  );
}
