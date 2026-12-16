import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Mic,
  MicOff,
  Camera,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Star,
  Headphones,
  Check,
  Info,
  Gift,
  Zap,
  Watch,
  Tag,
} from "lucide-react";
import {
  INITIAL_AI_PRODUCTS,
  QUICK_PROMPTS,
  queryShoppingAssistant,
} from "../data/aiShoppingKnowledge.js";
import "./AICopilotModal.css";

const HINDI_QUICK_PROMPTS = [
  { id: "hp1", icon: "headphones", label: "बेस्ट वायरलेस हेडफोन", query: "₹5,000 के नीचे बेस्ट वायरलेस हेडफोन दिखाओ" },
  { id: "hp2", icon: "gift", label: "₹3,000 के अंदर टेक गिफ्ट", query: "₹3,000 के अंदर बेस्ट टेक गिफ्ट दिखाओ" },
  { id: "hp3", icon: "zap", label: "Nike रनिंग शूज डील्स", query: "Nike के बेस्ट रनिंग जूते दिखाओ" },
  { id: "hp4", icon: "watch", label: "काला Adidas जैकेट", query: "काला Adidas जैकेट या हुडी दिखाओ" },
  { id: "hp5", icon: "tag", label: "आज के टॉप ऑफर्स", query: "आज के सबसे अच्छे डिस्काउंट और डील्स दिखाओ" },
];

function getCurrentUserId() {
  try {
    const storedUser = JSON.parse(localStorage.getItem("shopgenie_user") || "null");
    return storedUser?._id || storedUser?.email || "";
  } catch {
    return "";
  }
}

function isHindiOrHinglish(text = "") {
  if (/[\u0900-\u097F]/.test(text)) return true;
  return /\b(mujhe|dikhao|chahiye|jute|joota|joote|kapde|sasta|saste|ke andar|ke niche|se kam|rupay|rupaye|kimat|batao|milega)\b/i.test(
    text
  );
}

let msgSequenceCounter = 100;
function createMessageId(prefix) {
  msgSequenceCounter += 1;
  return `${prefix}-${msgSequenceCounter}`;
}

export default function AICopilotModal({
  isOpen,
  onClose,
  onAddToCart,
  onSelectProduct,
}) {
  const [messages, setMessages] = useState([
    {
      id: "initial-assistant-msg",
      sender: "assistant",
      text: "Welcome to Shop Genie! 🛍️ I can find exact products, compare tech specs, and recommend gifts based on your budget. Try tapping the microphone or choose an option below!",
      spokenText:
        "Welcome to Shop Genie! I can find exact products, compare tech specs, and recommend gifts based on your budget. Try tapping the microphone or choose an option below!",
      products: INITIAL_AI_PRODUCTS,
      timestamp: new Date(),
    },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceLang, setVoiceLang] = useState("en-IN"); // 'en-IN' | 'hi-IN'
  const fileInputRef = useRef(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);

  const logAiEvent = (eventType, productId = "", query = "") => {
    fetch("/api/ai/analytics/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType, productId, query }),
    }).catch(() => {});
  };

  const handleToggleAnalytics = async () => {
    const next = !analyticsOpen;
    setAnalyticsOpen(next);
    if (next) {
      try {
        const res = await fetch("/api/ai/analytics/summary");
        if (res.ok) {
          const data = await res.json();
          setAnalyticsData(data);
        }
      } catch {
        // Ignore if offline
      }
    }
  };
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [addedItemMap, setAddedItemMap] = useState({});
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [micStatusMsg, setMicStatusMsg] = useState("");

  const chatContainerRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const speechUtteranceRef = useRef(null);
  const activeStreamRef = useRef(null);
  const voicesRef = useRef([]);

  useEffect(() => {
    if (!window.speechSynthesis) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", loadVoices);
    };
  }, []);

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      setIsListening(false);
      setMicStatusMsg("");
    }
  };

  // Focus input and lock scroll when modal opens
  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = "hidden";
    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 250);

    // Fetch personalized "Recommended for you" products for the welcome screen
    const uid = getCurrentUserId();
    fetch(`/api/ai/recommendations${uid ? `?userId=${encodeURIComponent(uid)}` : ""}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.products) && data.products.length > 0) {
          setMessages((prev) =>
            prev.map((m, idx) =>
              idx === 0 && m.sender === "assistant"
                ? {
                    ...m,
                    text:
                      voiceLang === "hi-IN"
                        ? "आपके लिए खास ✨ आपकी पसंद के अनुसार चुने गए प्रोडक्ट्स:"
                        : "Recommended for you ✨ Based on your preferences and top picks:",
                    products: data.products,
                  }
                : m
            )
          );
        }
      })
      .catch(() => {});

    return () => {
      document.body.style.overflow = "";
      clearTimeout(focusTimer);
      activeStreamRef.current?.abort();
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Handle scroll detection for the scroll-to-bottom floating button
  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const distanceToBottom = scrollHeight - scrollTop - clientHeight;
    setShowScrollBottom(distanceToBottom > 120);
  };

  const scrollToBottom = (behavior = "smooth") => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior,
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  // ==========================================
  // VOICE SYNTHESIS (GEMINI SOFT VOICE TTS)
  // ==========================================
  const speakSoftly = (rawText) => {
    if (!voiceEnabled || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    // Clean text for natural speech (remove markdown symbols, emojis, and hashtags)
    const cleanText = rawText
      .replace(/[*_#`~[\]]/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "")
      .replace(/₹/g, " rupees ")
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    speechUtteranceRef.current = utterance;

    // Auto-detect Hindi (Devanagari / Hinglish) vs English
    const isHindi = isHindiOrHinglish(cleanText) || voiceLang === "hi-IN";
    utterance.lang = isHindi ? "hi-IN" : "en-IN";

    const voices =
      voicesRef.current.length > 0
        ? voicesRef.current
        : window.speechSynthesis.getVoices();
    const softVoice = isHindi
      ? voices.find((v) => v.lang.toLowerCase().startsWith("hi")) ||
        voices.find((v) => /hindi|lekha|kalpana|hemant|swara|madhur/i.test(v.name)) ||
        voices[0]
      : voices.find(
          (v) =>
            v.name.includes("Google UK English Female") ||
            v.name.includes("Google US English") ||
            v.name.includes("Aria") ||
            v.name.includes("Samantha") ||
            v.name.includes("Natural")
        ) ||
        voices.find((v) => v.lang.startsWith("en")) ||
        voices[0];

    if (softVoice) {
      utterance.voice = softVoice;
    }

    // Gemini-like soft voice parameters
    utterance.rate = 0.96;
    utterance.pitch = 1.04;
    utterance.volume = 0.9;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const toggleVoice = () => {
    if (voiceEnabled) {
      stopSpeaking();
      setVoiceEnabled(false);
    } else {
      setVoiceEnabled(true);
      speakSoftly(
        voiceLang === "hi-IN"
          ? "वॉइस मोड चालू हो गया है। मैं आपकी मदद के लिए तैयार हूँ।"
          : "Voice mode activated. I'm ready to assist you."
      );
    }
  };

  // ==========================================
  // SPEECH RECOGNITION (STT / MICROPHONE)
  // ==========================================
  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicStatusMsg("Speech recognition is supported on Chrome & Edge. You can type below!");
      setTimeout(() => setMicStatusMsg(""), 4000);
      return;
    }

    stopSpeaking();

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = voiceLang;
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        setMicStatusMsg(
          voiceLang === "hi-IN"
            ? "सुन रहे हैं... अभी अपना सवाल बोलें"
            : "Listening... Speak your shopping question now"
        );
      };

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((res) => res[0].transcript)
          .join("");

        setInputValue(transcript);

        const lastResult = event.results[event.results.length - 1];
        if (lastResult?.isFinal) {
          setIsListening(false);
          setMicStatusMsg("");
          handleSendMessage(transcript);
        }
      };

      recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        setMicStatusMsg("Microphone access ended. Type your request anytime!");
        setTimeout(() => setMicStatusMsg(""), 3500);
      };

      recognition.onend = () => {
        setIsListening(false);
        setMicStatusMsg("");
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn("Could not start speech recognition:", err);
      setIsListening(false);
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // ==========================================
  // SEND MESSAGE & AI RESPONSE HANDLER (SSE + FAST FALLBACK)
  // ==========================================
  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputValue).trim();
    if (!text) return;

    stopSpeaking();
    stopListening();
    activeStreamRef.current?.abort();

    const controller = new AbortController();
    activeStreamRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const isHindiReq = voiceLang === "hi-IN" || isHindiOrHinglish(text);
    const requestLang = isHindiReq ? "hi-IN" : "en-IN";
    const userId = getCurrentUserId();

    const recentHistory = messages.slice(-8).map((m) => ({
      sender: m.sender,
      text: m.text || "",
    }));

    const userMsg = {
      id: createMessageId("user"),
      sender: "user",
      text,
      timestamp: new Date(),
    };
    const assistantMsgId = createMessageId("assistant");

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsThinking(true);

    const finalizeMessage = (payload) => {
      const replyText =
        payload.message ||
        (payload.products?.length > 0
          ? isHindiReq
            ? `आपके लिए ${payload.products.length} प्रोडक्ट मिले हैं:`
            : `Found ${payload.products.length} matching products.`
          : isHindiReq
            ? `प्रोडक्ट नहीं मिला (Product was not found) — "${text}" के लिए कोई मैचिंग प्रोडक्ट नहीं मिला।`
            : `Product was not found for "${text}".`);

      if (Array.isArray(payload.actions)) {
        for (const act of payload.actions) {
          if (act.type === "ADD_TO_CART" && act.product) {
            onAddToCart(act.product);
          }
        }
      }

      setMessages((prev) => {
        const exists = prev.some((m) => m.id === assistantMsgId);
        const updated = {
          id: assistantMsgId,
          sender: "assistant",
          text: replyText,
          spokenText: replyText,
          products: Array.isArray(payload.products) ? payload.products : [],
          comparison: payload.comparison || {},
          actions: payload.actions || [],
          followUpQuestions: payload.followUpQuestions || [],
          timestamp: new Date(),
        };
        return exists
          ? prev.map((m) => (m.id === assistantMsgId ? updated : m))
          : [...prev, updated];
      });
      setIsThinking(false);

      if (voiceEnabled && replyText) {
        speakSoftly(replyText);
      }
    };

    try {
      const res = await fetch("/api/ai/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          history: recentHistory,
          userId: userId || null,
          language: requestLang,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error(`Stream HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let streamedText = "";
      let finalPayload = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split("\n\n");
        buffer = frames.pop() || "";

        for (const frame of frames) {
          const line = frame
            .split("\n")
            .find((l) => l.startsWith("data:"));
          if (!line) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;

          try {
            const evt = JSON.parse(jsonStr);
            if (evt.type === "chunk" && evt.text) {
              streamedText += evt.text;
              setIsThinking(false);
              setMessages((prev) => {
                const exists = prev.some((m) => m.id === assistantMsgId);
                if (!exists) {
                  return [
                    ...prev,
                    {
                      id: assistantMsgId,
                      sender: "assistant",
                      text: streamedText,
                      products: [],
                      timestamp: new Date(),
                    },
                  ];
                }
                return prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: streamedText } : m
                );
              });
            } else if (evt.type === "done") {
              finalPayload = {
                message: streamedText.trim(),
                products: evt.products || [],
                comparison: evt.comparison || {},
                actions: evt.actions || [],
                followUpQuestions: evt.followUpQuestions || [],
              };
            } else if (evt.type === "error") {
              throw new Error(evt.message || "Stream error");
            }
          } catch (parseErr) {
            if (parseErr.message && !parseErr.message.includes("JSON")) {
              throw parseErr;
            }
          }
        }
      }

      if (finalPayload) {
        finalizeMessage(finalPayload);
        return;
      }
      throw new Error("Incomplete stream");
    } catch (err) {
      if (err.name === "AbortError") {
        setIsThinking(false);
        return;
      }

      // Secondary fallback: non-streaming /api/ai/chat endpoint
      try {
        const fallbackRes = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            history: recentHistory,
            userId: userId || null,
            language: requestLang,
          }),
        });
        if (fallbackRes.ok) {
          const data = await fallbackRes.json();
          if (data?.success) {
            finalizeMessage(data);
            return;
          }
        }
      } catch {
        // Proceed to local catalog fallback below if server is offline
      }

      const catalogResult = queryShoppingAssistant(text);
      const localProducts = catalogResult.products || [];
      finalizeMessage({
        message:
          localProducts.length > 0
            ? catalogResult.text
            : isHindiReq
              ? `प्रोडक्ट नहीं मिला (Product was not found) — "${text}" के लिए कोई प्रोडक्ट नहीं मिला।`
              : `Product was not found for "${text}". Try searching Nike, Adidas, Puma, Zara, H&M, Levi's, Samsung, or Sony.`,
        products: localProducts,
        followUpQuestions: isHindiReq
          ? ["ट्रेंडिंग डील्स दिखाओ", "केवल Nike दिखाओ"]
          : ["Show trending deals", "Only Nike", "Tech under ₹3,000"],
      });
    } finally {
      clearTimeout(timeoutId);
      if (activeStreamRef.current === controller) {
        activeStreamRef.current = null;
      }
    }
  };

  // Image Upload -> Gemini Vision Search
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    const reader = new FileReader();
    reader.onload = async () => {
      const imageBase64 = reader.result;
      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("user-img"),
          sender: "user",
          text: `📷 Uploaded image: ${file.name}`,
          imagePreview: imageBase64,
          timestamp: new Date(),
        },
      ]);
      setIsThinking(true);

      try {
        const res = await fetch("/api/ai/vision", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64,
            mimeType: file.type || "image/jpeg",
            language: voiceLang,
          }),
        });
        const data = await res.json();
        setIsThinking(false);

        const assistantMsg = {
          id: createMessageId("assistant-vis"),
          sender: "assistant",
          text:
            data.message ||
            (voiceLang === "hi-IN"
              ? "प्रोडक्ट नहीं मिला (Product was not found)।"
              : "Product was not found matching your image."),
          products: data.products || [],
          followUpQuestions:
            data.followUpQuestions ||
            (voiceLang === "hi-IN"
              ? ["सस्ते दिखाओ", "तुलना करें"]
              : ["Show cheaper", "Compare these"]),
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
        if (voiceEnabled) speakSoftly(assistantMsg.text);
      } catch {
        setIsThinking(false);
        setMessages((prev) => [
          ...prev,
          {
            id: createMessageId("assistant-vis-err"),
            sender: "assistant",
            text:
              voiceLang === "hi-IN"
                ? "इमेज प्रोसेस करने में समस्या आई। कृपया फिर से प्रयास करें।"
                : "Could not analyze that image right now. Please try another photo or type your query.",
            products: [],
            timestamp: new Date(),
          },
        ]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  const handleResetConversation = () => {
    activeStreamRef.current?.abort();
    stopSpeaking();
    stopListening();
    setIsThinking(false);
    setMessages([
      {
        id: "initial-assistant-msg",
        sender: "assistant",
        text:
          voiceLang === "hi-IN"
            ? "वापस स्वागत है! आज आप क्या खरीदना चाहते हैं? ऑफर्स, ब्रांड्स या कीमत पूछें।"
            : "Welcome back! What are you shopping for today? Ask about deals, brands, or compare products.",
        spokenText:
          voiceLang === "hi-IN"
            ? "वापस स्वागत है! आज आप क्या खरीदना चाहते हैं?"
            : "Welcome back! What can I help you find today?",
        products: INITIAL_AI_PRODUCTS,
        timestamp: new Date(),
      },
    ]);
  };

  const handleAddToCartClick = (product) => {
    onAddToCart(product);
    logAiEvent("add_to_cart", product.id);
    const uid = getCurrentUserId();
    if (uid) {
      fetch("/api/ai/preferences/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: uid,
          brand: product.brand,
          price: product.price,
        }),
      }).catch(() => {});
    }
    setAddedItemMap((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedItemMap((prev) => ({ ...prev, [product.id]: false }));
    }, 1800);
  };

  if (!isOpen) return null;

  return (
    <div className="ai-modal-backdrop" onClick={onClose}>
      <div
        className="ai-modal-dialog"
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-modal-title"
      >
        {/* ================= HEADER BAR ================= */}
        <header className="ai-modal-header">
          <div className="ai-header-left">
            <div className="ai-avatar-wrapper">
              <div className="ai-avatar-icon">
                <Sparkles size={19} className="sparkle-pulse" />
              </div>
              <span className="ai-status-dot" title="Genie AI Online"></span>
            </div>
            <div className="ai-header-title-box">
              <div className="ai-title-row">
                <h2 id="ai-modal-title" className="ai-title-text">
                  Shop Genie AI
                </h2>
                <span className="ai-copilot-badge">SHOPPING COPILOT</span>
              </div>
              <p className="ai-header-subtitle">
                Smart personalized product recommendations & voice search
              </p>
            </div>
          </div>

          <div className="ai-header-actions">
            {/* Live voice speaking sound wave indicator */}
            {isSpeaking && (
              <div
                className="ai-speaking-badge"
                onClick={stopSpeaking}
                title="Click to pause voice"
              >
                <span className="wave-bar bar1"></span>
                <span className="wave-bar bar2"></span>
                <span className="wave-bar bar3"></span>
                <span className="wave-bar bar4"></span>
                <span className="speaking-label">Speaking</span>
              </div>
            )}

            {/* Admin Analytics Toggle */}
            <button
              type="button"
              className={`ai-btn-pill ${analyticsOpen ? "active" : ""}`}
              onClick={handleToggleAnalytics}
              title="View AI Analytics (Admin)"
            >
              <span>Stats</span>
            </button>

            {/* Language Toggle (EN / HI) */}
            <button
              type="button"
              className={`ai-btn-pill ${voiceLang === "hi-IN" ? "active" : ""}`}
              onClick={() => setVoiceLang((l) => (l === "en-IN" ? "hi-IN" : "en-IN"))}
              title="Switch language (English / Hindi)"
            >
              <span>{voiceLang === "hi-IN" ? "हिंदी" : "EN"}</span>
            </button>

            {/* Stop Speaking Button */}
            {isSpeaking && (
              <button
                type="button"
                className="ai-btn-pill active"
                onClick={stopSpeaking}
                title="Stop speaking"
              >
                <VolumeX size={16} />
                <span>Stop</span>
              </button>
            )}

            {/* Voice TTS Toggle Button */}
            <button
              type="button"
              className={`ai-btn-pill ${voiceEnabled ? "active" : ""}`}
              onClick={toggleVoice}
              title={voiceEnabled ? "Mute Voice Speech" : "Enable Soft Voice Speech"}
            >
              {voiceEnabled ? (
                <>
                  <Volume2 size={16} className="voice-icon-on" />
                  <span>Voice TTS: On</span>
                </>
              ) : (
                <>
                  <VolumeX size={16} />
                  <span>Voice TTS: Off</span>
                </>
              )}
            </button>

            {/* Refresh / Reset Conversation */}
            <button
              type="button"
              className="ai-icon-btn"
              onClick={handleResetConversation}
              title="Reset conversation"
            >
              <RotateCcw size={16} />
            </button>

            {/* Close Modal */}
            <button
              type="button"
              className="ai-icon-btn ai-close-btn"
              onClick={onClose}
              title="Close (Esc)"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* ================= SCROLLABLE CHAT CONTAINER ================= */}
        <div
          className="ai-chat-body"
          data-lenis-prevent
          ref={chatContainerRef}
          onScroll={handleScroll}
        >
          {/* Welcome Card Banner matching uploaded screenshot */}
          <div className="ai-welcome-card">
            <h3 className="ai-welcome-heading">
              {voiceLang === "hi-IN"
                ? "नमस्ते, मैं आपका Shop Genie असिस्टेंट हूँ।"
                : "Hi, I'm your Shop Genie Assistant."}
            </h3>
            <p className="ai-welcome-text">
              {voiceLang === "hi-IN"
                ? "बताएं आप क्या खरीदना चाहते हैं, बोलने के लिए माइक दबाएं या नीचे दिए गए विकल्प चुनें। मैं कीमत, डील्स और मिलते-जुलते प्रोडक्ट्स तुरंत खोजता हूँ।"
                : "Tell me what you are shopping for, tap the mic to speak, or pick from popular queries below. I compare specs, find deals, and add items straight to your cart."}
            </p>
          </div>

          {/* Conversation stream */}
          <div className="ai-messages-list">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`ai-message-row ${
                  msg.sender === "user" ? "user-row" : "assistant-row"
                }`}
              >
                {msg.sender === "assistant" && (
                  <div className="msg-avatar-icon">
                    <Sparkles size={15} />
                  </div>
                )}

                <div className="ai-message-content">
                  <div className="ai-bubble">
                    <p className="bubble-text">{msg.text}</p>
                  </div>

                  {/* Attached Rich Product Recommendation Cards Grid */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="ai-products-grid">
                      {msg.products.map((prod) => {
                        const isAdded = !!addedItemMap[prod.id];
                        const isPink =
                          prod.bgTheme === "pink" ||
                          prod.badge === "WEEKEND SPECIAL";

                        return (
                          <div
                            key={prod.id}
                            className={`ai-product-card ${isPink ? "pink-theme" : "yellow-theme"}`}
                          >
                            {/* Card Header: Badge & Rating */}
                            <div className="card-top-row">
                              <span
                                className={`card-badge-pill ${
                                  isPink ? "pink-badge" : "yellow-badge"
                                }`}
                              >
                                {prod.badge || "TOP PICK"}
                              </span>
                              <div className="card-rating">
                                <Star
                                  size={13}
                                  className="star-icon"
                                  fill="#f59e0b"
                                  color="#f59e0b"
                                />
                                <span className="rating-num">
                                  {prod.rating || 4.9}
                                </span>
                                <span className="review-count">
                                  ({prod.reviewsCount || 1240})
                                </span>
                              </div>
                            </div>

                            {/* Center Visual Box */}
                            <div
                              className="card-visual-box"
                              style={
                                prod.image
                                  ? undefined
                                  : {
                                      backgroundColor:
                                        prod.bgBoxColor ||
                                        (isPink ? "#ffe4e6" : "#fef08a"),
                                    }
                              }
                              onClick={() => onSelectProduct && onSelectProduct(prod)}
                            >
                              {prod.image ? (
                                <img
                                  src={prod.image}
                                  alt={prod.name}
                                  className="card-preview-thumb"
                                  loading="lazy"
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              ) : (
                                <div className="visual-circle-icon">
                                  <Headphones size={28} color="#1e293b" />
                                </div>
                              )}
                            </div>

                            {/* Product Title & Short Spec Description */}
                            <div className="card-info-box">
                              <h4
                                className="card-product-title"
                                onClick={() => onSelectProduct && onSelectProduct(prod)}
                              >
                                {prod.name}
                              </h4>
                              <p className="card-product-desc">
                                {prod.description}
                              </p>

                              {/* Specs Pills */}
                              <div className="card-specs-row">
                                {(prod.specs || ["Wireless", "Active ANC"]).map(
                                  (spec, idx) => (
                                    <span key={idx} className="spec-pill">
                                      {spec}
                                    </span>
                                  )
                                )}
                              </div>
                            </div>

                            {/* Price & Action Buttons Footer */}
                            <div className="card-footer-row">
                              <div className="card-price-block">
                                <span className="price-main">
                                  ₹{prod.price?.toLocaleString("en-IN")}
                                </span>
                                {(prod.mrp || prod.originalPrice) && (
                                  <span className="price-strike">
                                    ₹{(prod.mrp || prod.originalPrice)?.toLocaleString("en-IN")}
                                  </span>
                                )}
                              </div>

                              <div className="card-actions-block">
                                <button
                                  type="button"
                                  className="btn-info-action"
                                  onClick={() =>
                                    onSelectProduct && onSelectProduct(prod)
                                  }
                                >
                                  <Info size={12} />
                                  <span>Info</span>
                                </button>
                                <button
                                  type="button"
                                  className={`btn-add-action ${
                                    isAdded ? "added" : ""
                                  }`}
                                  onClick={() => handleAddToCartClick(prod)}
                                >
                                  {isAdded ? (
                                    <>
                                      <Check size={13} />
                                      <span>Added</span>
                                    </>
                                  ) : (
                                    <span>+ Add</span>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Product Comparison Table */}
                  {msg.comparison?.products?.length > 1 && (
                    <div className="ai-comparison-wrap">
                      <div className="ai-comparison-title">Side-by-Side Comparison</div>
                      <table className="ai-comparison-table">
                        <thead>
                          <tr>
                            <th>Feature</th>
                            {msg.comparison.products.map((cp) => (
                              <th key={cp.id}>{cp.name.slice(0, 22)}...</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>Brand</td>
                            {msg.comparison.products.map((cp) => (
                              <td key={cp.id}>{cp.brand}</td>
                            ))}
                          </tr>
                          <tr>
                            <td>Price</td>
                            {msg.comparison.products.map((cp) => (
                              <td key={cp.id}>₹{Number(cp.price).toLocaleString("en-IN")}</td>
                            ))}
                          </tr>
                          <tr>
                            <td>Rating</td>
                            {msg.comparison.products.map((cp) => (
                              <td key={cp.id}>★ {cp.rating}</td>
                            ))}
                          </tr>
                          <tr>
                            <td>Stock</td>
                            {msg.comparison.products.map((cp) => (
                              <td key={cp.id}>{cp.inStock ? "In Stock" : "Out of Stock"}</td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Complete the Look Bundle Card */}
                  {msg.actions?.some((a) => a.type === "BUNDLE" && a.bundle?.items?.length > 0) &&
                    (() => {
                      const bundle = msg.actions.find((a) => a.type === "BUNDLE").bundle;
                      return (
                        <div className="ai-bundle-card">
                          <div className="ai-bundle-header">
                            <span>✨ Complete the Look ({bundle.occasion})</span>
                            <strong>Total: ₹{Number(bundle.totalPrice).toLocaleString("en-IN")}</strong>
                          </div>
                          <button
                            type="button"
                            className="ai-bundle-add-all"
                            onClick={() => {
                              bundle.items.forEach((item) => handleAddToCartClick(item));
                            }}
                          >
                            Add all {bundle.items.length} items to cart
                          </button>
                        </div>
                      );
                    })()}

                  {/* Follow-up Suggestion Chips */}
                  {msg.sender === "assistant" &&
                    Array.isArray(msg.followUpQuestions) &&
                    msg.followUpQuestions.length > 0 && (
                      <div className="ai-followup-chips">
                        {msg.followUpQuestions.map((q, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className="ai-followup-chip"
                            onClick={() => handleSendMessage(q)}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            ))}

            {/* Admin Analytics Summary View */}
            {analyticsOpen && (
              <div className="ai-analytics-panel">
                <div className="ai-analytics-head">
                  <strong>AI Shopping Analytics (Admin)</strong>
                  <button type="button" onClick={() => setAnalyticsOpen(false)}>
                    Close
                  </button>
                </div>
                {analyticsData ? (
                  <div className="ai-analytics-body">
                    <div className="ai-analytics-stats">
                      <span>Searches: <b>{analyticsData.totalSearches}</b></span>
                      <span>Clicks: <b>{analyticsData.totalClicks}</b></span>
                      <span>Add to Cart: <b>{analyticsData.totalAddToCart}</b></span>
                      <span>Conversion: <b>{analyticsData.conversionRate}%</b></span>
                    </div>
                    {analyticsData.topQueries?.length > 0 && (
                      <div className="ai-analytics-top">
                        Top Queries:{" "}
                        {analyticsData.topQueries.map((q) => `${q.query} (${q.count})`).join(" • ")}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="ai-analytics-body">Loading analytics...</div>
                )}
              </div>
            )}

            {/* Thinking / Researching indicator + Product Card Skeleton */}
            {isThinking && (
              <div className="ai-message-row assistant-row">
                <div className="msg-avatar-icon">
                  <Sparkles size={15} />
                </div>
                <div className="ai-bubble thinking-bubble" style={{ flexDirection: "column", alignItems: "flex-start", gap: "10px", width: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <span className="thinking-text">
                      {voiceLang === "hi-IN"
                        ? "कैटलॉग और लाइव कीमतें खोजी जा रही हैं..."
                        : "Searching live catalog & matching prices..."}
                    </span>
                  </div>
                  <div className="ai-skeleton-grid">
                    <div className="ai-skeleton-card" />
                    <div className="ai-skeleton-card" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ================= FLOATING SCROLL BOTTOM BUTTON ================= */}
        {showScrollBottom && (
          <button
            type="button"
            className="ai-float-scroll-btn"
            onClick={() => scrollToBottom("smooth")}
            title="Scroll to bottom"
          >
            <ArrowDown size={17} />
          </button>
        )}

        {/* Microphone status banner if active */}
        {micStatusMsg && (
          <div className="ai-mic-toast">
            <span className="pulse-mic-icon">🎙️</span>
            <span>{micStatusMsg}</span>
          </div>
        )}

        {/* ================= PROMPT PILLS STRIP ================= */}
        <div className="ai-prompts-bar">
          <div className="prompts-label">
            <Sparkles size={14} className="prompts-spark-icon" />
            <span>PROMPTS:</span>
          </div>
          <div className="prompts-scroll-container">
            {(voiceLang === "hi-IN" ? HINDI_QUICK_PROMPTS : QUICK_PROMPTS).map((prompt) => (
              <button
                key={prompt.id}
                type="button"
                className="prompt-pill-btn"
                onClick={() => handleSendMessage(prompt.query)}
              >
                {prompt.icon === "headphones" && <Headphones size={13} />}
                {prompt.icon === "gift" && <Gift size={13} />}
                {prompt.icon === "zap" && <Zap size={13} />}
                {prompt.icon === "watch" && <Watch size={13} />}
                {prompt.icon === "tag" && <Tag size={13} />}
                <span>{prompt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ================= BOTTOM INPUT COMPONENT ================= */}
        <footer className="ai-modal-footer">
          <form className="ai-input-form" onSubmit={handleFormSubmit}>
            {/* Microphone Button */}
            <button
              type="button"
              className={`ai-mic-btn ${isListening ? "listening" : ""}`}
              onClick={handleMicToggle}
              title={
                isListening
                  ? "Listening... Click to stop"
                  : "Tap to speak with soft voice"
              }
            >
              {isListening ? (
                <MicOff size={18} className="mic-pulse-anim" />
              ) : (
                <Mic size={18} />
              )}
            </button>

            {/* Text Input */}
            <input
              ref={inputRef}
              type="text"
              className="ai-text-input"
              placeholder={
                isListening
                  ? voiceLang === "hi-IN"
                    ? "सुन रहे हैं... अभी बोलें"
                    : "Listening to you... Speak now"
                  : voiceLang === "hi-IN"
                    ? "हिंदी या English में पूछें... जैसे '3000 के नीचे Nike जूते दिखाओ'"
                    : "Ask Genie anything... e.g., 'Nike shoes under 3000'"
              }
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />

            {/* Camera / Visual Search button */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleImageUpload}
            />
            <button
              type="button"
              className="ai-camera-btn"
              title="Visual product search (Upload photo)"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={17} />
            </button>

            {/* Send Arrow Button */}
            <button
              type="submit"
              className="ai-send-btn"
              disabled={!inputValue.trim()}
              title="Send (Enter)"
            >
              <ArrowUp size={17} />
            </button>
          </form>

          {/* Bottom Security & Catalog status row */}
          <div className="ai-footer-status-row">
            <div className="catalog-status">
              <ShieldCheck size={14} color="#10b981" />
              <span>Verified Catalog & Real-Time Stock</span>
            </div>
            <div className="enter-hint">
              <span>Press <kbd>Enter</kbd> to ask</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
