import { useState } from "react";
import { Mic, MicOff, Send } from "lucide-react";
import { apiRequest } from "../services/api";
import { useToast } from "../components/ui/Toast";

export default function Chatbot() {
  const [lang, setLang] = useState("en");
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Namaste! Ask me about crop diseases, PM-KISAN / KCC schemes, soil fertilizers, or livestock care.",
    },
  ]);
  const { showToast } = useToast();

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;

    setMessages((prev) => [...prev, { role: "user", text: query }]);
    setInput("");
    try {
      const res = await apiRequest("/chatbot/ask", {
        method: "POST",
        body: JSON.stringify({ message: query, lang }),
      });
      setMessages((prev) => [...prev, { role: "bot", text: res.reply }]);
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const toggleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast("Voice input is not supported in this browser.", "error");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = lang === "hi" ? "hi-IN" : "en-IN";
    recognition.interimResults = false;
    setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
    };
    recognition.onerror = () => {
      setListening(false);
      showToast("Could not capture voice. Please try again.", "error");
    };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-soil">Kisan Sahayak</h1>
          <p className="text-sm text-soil-muted mt-0.5">
            Ask in English or Hindi, by typing or voice.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-soil-border bg-white p-1">
          <button
            onClick={() => setLang("en")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              lang === "en" ? "bg-leaf text-cream" : "text-soil-muted"
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLang("hi")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              lang === "hi" ? "bg-leaf text-cream" : "text-soil-muted"
            }`}
          >
            हिन्दी
          </button>
        </div>
      </div>

      <div className="bg-white border border-soil-border rounded-2xl p-5 h-[420px] overflow-y-auto space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              m.role === "user"
                ? "ml-auto bg-leaf text-cream"
                : "bg-oat text-soil border border-soil-border"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex gap-2"
      >
        <button
          type="button"
          onClick={toggleVoice}
          className={`px-3.5 py-3 rounded-xl border transition-colors ${
            listening
              ? "bg-turmeric text-soil border-turmeric"
              : "bg-white border-soil-border text-soil hover:bg-oat"
          }`}
          aria-label="Voice input"
        >
          {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            lang === "hi"
              ? "अपना सवाल लिखें या माइक दबाएं..."
              : "Ask about leaf spots, PM-KISAN, soil, or mandi..."
          }
          className="flex-1 px-4 py-3 rounded-xl border border-soil-border bg-white"
        />
        <button
          type="submit"
          className="px-5 py-3 rounded-xl bg-leaf hover:bg-leaf-dark text-cream font-semibold inline-flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}
