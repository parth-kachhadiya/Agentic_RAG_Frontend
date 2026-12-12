import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, BarChart3, LogOut, SendHorizontal, MessageCircleQuestion, ArrowUpRight } from "lucide-react";
import { streamChat, getSessionMessages } from "../api";
import { useAuth } from "../context/AuthContext";
import MessageBubble from "../components/MessageBubble";
import StageIndicator from "../components/StageIndicator";
import Sidebar from "../components/Sidebar";
import { ripple } from "../lib/ripple";
import ThemeToggle from "../components/ThemeToggle";

const EXAMPLE_QUERIES = [
  "How much does the Professional plan cost?",
  "I'm getting a 401 error when calling the API",
  "Who is the CEO of Octra InfoTech?",
  "How do I add a new team member?",
];

function greeting(name) {
  const h = new Date().getHours();
  const part = h < 5 ? "Hello" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const first = name?.trim().split(/\s+/)[0];
  return first ? `${part}, ${first}` : part;
}

export default function Chat() {
  const { token, user, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [stage, setStage] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarRefreshKey, setSidebarRefreshKey] = useState(0);
  const [sendTick, setSendTick] = useState(0);
  const scrollRef = useRef(null);
  const userScrolledUp = useRef(false);

  async function loadSession(id) {
    setSessionId(id);
    setStage(null);
    try {
      const rows = await getSessionMessages(id, token);
      const loaded = rows.flatMap((r) => [
        { role: "user", text: r.user_message, id: `${r.conversation_id}-u` },
        {
          role: "assistant",
          text: r.ai_response,
          domain: r.domain,
          conversationId: r.conversation_id,
          id: `${r.conversation_id}-a`,
        },
      ]);
      setMessages(loaded);
    } catch {
      setMessages([]);
    }
  }

  function startNewChat() {
    setSessionId(null);
    setMessages([]);
    setStage(null);
  }

  useEffect(() => {
    if (!userScrolledUp.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, stage]);

  function handleScroll(e) {
    const el = e.target;
    userScrolledUp.current = el.scrollHeight - el.scrollTop - el.clientHeight > 80;
  }

  async function send(query) {
    if (!query.trim() || isStreaming) return;
    setInput("");
    setSendTick((t) => t + 1);
    setIsStreaming(true);
    userScrolledUp.current = false;

    const userMsg = { role: "user", text: query, id: crypto.randomUUID() };
    const assistantId = crypto.randomUUID();
    setMessages((prev) => [
      ...prev,
      userMsg,
      { role: "assistant", text: "", streaming: true, id: assistantId },
    ]);

    let accumulated = "";

    await streamChat(query, sessionId, token, {
      onStage: (message) => setStage(message),
      onToken: (content) => {
        setStage(null);
        accumulated += content;
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, text: accumulated } : m))
        );
      },
      onDone: (event) => {
        setSessionId(event.session_id || sessionId);
        setStage(null);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: event.answer || accumulated,
                  streaming: false,
                  domain: event.domain,
                  escalate: event.escalate,
                  conversationId: event.conversation_id,
                  docs: event.docs,
                }
              : m
          )
        );
        setIsStreaming(false);
        setSidebarRefreshKey((k) => k + 1);
      },
      onError: (message) => {
        setStage(null);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, text: message, streaming: false, isError: true } : m
          )
        );
        setIsStreaming(false);
      },
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(input);
  }

  return (
    <div className="h-screen flex bg-canvas">
      <Sidebar
        activeSessionId={sessionId}
        onSelectSession={loadSession}
        onNewChat={startNewChat}
        refreshKey={sidebarRefreshKey}
      />
      <div className="flex-1 flex flex-col min-w-0">
      <header className="flex items-center justify-between px-6 py-3.5 border-b border-gray-100 bg-surface/80 backdrop-blur-sm">
        <div className="group flex items-center gap-2 cursor-default">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand to-brand-hover flex items-center justify-center shadow-sm shadow-brand/30">
            <Sparkles className="w-3.5 h-3.5 text-white group-hover:animate-twinkle" />
          </div>
          <span className="font-display font-semibold text-lg tracking-tight">Octra</span>
          <span className="font-mono text-xs text-muted">/ support</span>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link
            to="/analytics"
            className="press flex items-center gap-1.5 text-sm text-muted hover:text-ink px-2 py-1 -mx-2 rounded-md hover:bg-canvas"
          >
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">Analytics</span>
          </Link>
          <button
            onClick={logout}
            className="press group flex items-center gap-1.5 text-sm text-muted hover:text-ink px-2 py-1 -mx-2 rounded-md hover:bg-canvas"
          >
            <LogOut className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            <span className="hidden sm:inline">Log out</span>
          </button>
        </div>
      </header>

      <div ref={scrollRef} onScroll={handleScroll} className="scroll-subtle flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-2xl mx-auto flex flex-col gap-4">
          {messages.length === 0 && (
            <div className="mt-16 text-center animate-fade-up">
              <div className="w-12 h-12 rounded-2xl bg-brand-soft flex items-center justify-center mx-auto mb-4 animate-float shadow-sm shadow-brand/10">
                <MessageCircleQuestion className="w-6 h-6 text-brand" />
              </div>
              <p className="font-mono text-xs text-brand/80 mb-1.5 animate-fade-up stagger" style={{ "--i": 1 }}>
                {greeting(user?.name)} 👋
              </p>
              <h1 className="font-display text-2xl font-semibold text-ink mb-2 animate-fade-up stagger" style={{ "--i": 2 }}>
                What can we help with?
              </h1>
              <p className="text-muted text-sm mb-6 animate-fade-up stagger" style={{ "--i": 3 }}>
                Ask about billing, technical issues, our product, or anything else.
              </p>
              <div className="flex flex-col gap-2 max-w-md mx-auto">
                {EXAMPLE_QUERIES.map((q, i) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    onPointerDown={ripple}
                    style={{ "--i": i + 4 }}
                    className="press ripple-host group animate-fade-up stagger flex items-center justify-between gap-3 text-left text-sm px-4 py-2.5 rounded-lg border border-gray-200 bg-surface text-ink hover:border-brand/60 hover:bg-brand-soft hover:shadow-md hover:shadow-brand/10 hover:-translate-y-0.5"
                  >
                    <span>{q}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-brand opacity-0 -translate-x-1 translate-y-1 transition-all duration-200 ease-smooth group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}

          {stage && <StageIndicator message={stage} />}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="border-t border-gray-100 bg-surface px-6 py-4">
        <div className="max-w-2xl mx-auto flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isStreaming ? "Working on your answer..." : "Type your question..."}
            disabled={isStreaming}
            className="flex-1 px-4 py-2.5 rounded-lg bg-surface text-ink border border-gray-200 text-[15px] placeholder:text-muted/70 hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-brand/15 focus:border-brand disabled:opacity-50 disabled:bg-canvas transition-all duration-200"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            onPointerDown={ripple}
            className={`press ripple-host px-4 py-2.5 rounded-lg bg-brand text-white text-sm font-medium hover:bg-brand-hover hover:shadow-md hover:shadow-brand/30 disabled:opacity-40 disabled:shadow-none flex items-center gap-1.5 shadow-sm shadow-brand/20 ${
              input.trim() && !isStreaming ? "scale-100" : "scale-[0.98]"
            }`}
          >
            <span className="hidden sm:inline">Send</span>
            <SendHorizontal key={sendTick} className={`w-4 h-4 ${sendTick ? "animate-send-fly" : ""}`} />
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}
