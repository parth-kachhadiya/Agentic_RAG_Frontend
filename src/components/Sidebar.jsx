import { useEffect, useState } from "react";
import { Plus, MessageSquare, User as UserIcon } from "lucide-react";
import { listSessions } from "../api";
import { useAuth } from "../context/AuthContext";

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
          className="w-full flex items-center justify-center gap-1.5 text-sm font-medium px-3 py-2.5 rounded-lg border border-gray-200 hover:border-brand hover:bg-brand-soft hover:text-brand transition-all"
        >
          <Plus className="w-4 h-4" />
          New chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-3">
        {loading && <p className="text-xs text-muted px-2.5 py-2 font-mono">Loading...</p>}
        {!loading && sessions.length === 0 && (
          <div className="px-2.5 py-6 text-center">
            <MessageSquare className="w-5 h-5 text-muted/40 mx-auto mb-2" />
            <p className="text-xs text-muted">No conversations yet.</p>
          </div>
        )}
        {sessions.map((s) => (
          <button
            key={s.session_id}
            onClick={() => onSelectSession(s.session_id)}
            className={`w-full text-left px-2.5 py-2 rounded-lg mb-1 transition-colors ${
              activeSessionId === s.session_id
                ? "bg-brand-soft border border-brand/20"
                : "hover:bg-canvas border border-transparent"
            }`}
          >
            <p className="text-sm truncate text-ink">{s.last_message}</p>
            <p className="text-[11px] text-muted font-mono mt-0.5">{timeAgo(s.last_at)}</p>
          </button>
        ))}
      </div>

      {user && (
        <div className="p-3 border-t border-gray-100 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-brand-soft flex items-center justify-center shrink-0">
            <UserIcon className="w-3.5 h-3.5 text-brand" />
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
