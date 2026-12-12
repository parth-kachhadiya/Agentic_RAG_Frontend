import { useEffect, useState } from "react";
import { Plus, MessageSquare, User as UserIcon } from "lucide-react";
import { listSessions } from "../api";
import { useAuth } from "../context/AuthContext";
import { ripple } from "../lib/ripple";

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function Sidebar({ activeSessionId, onSelectSession, onNewChat, refreshKey }) {
  const { token, user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listSessions(token)
      .then(setSessions)
      .catch(() => setSessions([]))
      .finally(() => setLoading(false));
  }, [token, refreshKey]);

  return (
    <aside className="w-64 shrink-0 border-r border-gray-100 bg-surface flex flex-col h-full">
      <div className="p-3">
        <button
          onClick={onNewChat}
          onPointerDown={ripple}
          className="press ripple-host group w-full flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2.5 rounded-lg border border-gray-200 hover:border-brand hover:bg-brand-soft hover:text-brand hover:shadow-sm"
        >
          <Plus className="w-4 h-4 transition-transform duration-300 ease-spring group-hover:rotate-90" />
          New chat
        </button>
      </div>

      <div className="scroll-subtle flex-1 overflow-y-auto px-2 pb-3">
        {loading && (
          <div className="flex flex-col gap-2 px-2.5 py-2" aria-label="Loading conversations">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col gap-1.5 py-1">
                <div className="skeleton h-3.5" style={{ width: `${85 - i * 12}%` }} />
                <div className="skeleton h-2.5 w-12" />
              </div>
            ))}
          </div>
        )}
        {!loading && sessions.length === 0 && (
          <div className="px-2.5 py-6 text-center animate-fade-up">
            <MessageSquare className="w-5 h-5 text-muted/40 mx-auto mb-2 animate-float" />
            <p className="text-xs text-muted">No conversations yet.</p>
            <p className="text-[11px] text-muted/70 mt-0.5">Your chats will appear here.</p>
          </div>
        )}
        {!loading &&
          sessions.map((s, i) => {
            const active = activeSessionId === s.session_id;
            return (
              <button
                key={s.session_id}
                onClick={() => onSelectSession(s.session_id)}
                style={{ "--i": Math.min(i, 10) }}
                className={`press relative w-full text-left px-2.5 py-2 rounded-lg mb-1 animate-fade-up stagger ${
                  active
                    ? "bg-brand-soft border border-brand/20"
                    : "hover:bg-canvas border border-transparent hover:translate-x-0.5"
                }`}
              >
                <span
                  className={`absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-brand transition-all duration-300 ease-smooth ${
                    active ? "opacity-100 scale-y-100" : "opacity-0 scale-y-0"
                  }`}
                  aria-hidden="true"
                />
                <p className="text-sm truncate text-ink">{s.last_message}</p>
                <p className="text-[11px] text-muted font-mono mt-0.5">{timeAgo(s.last_at)}</p>
              </button>
            );
          })}
      </div>

      {user && (
        <div className="p-3 border-t border-gray-100 flex items-center gap-2.5 animate-fade-up">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-soft to-brand/20 flex items-center justify-center shrink-0 font-display text-xs font-semibold text-brand">
            {user.name?.trim()?.[0]?.toUpperCase() || <UserIcon className="w-3.5 h-3.5 text-brand" />}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-ink truncate">{user.name}</p>
            <p className="text-[11px] text-muted truncate">{user.email}</p>
          </div>
        </div>
      )}
    </aside>
  );
}
