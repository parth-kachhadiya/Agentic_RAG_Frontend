import { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { submitFeedback } from "../api";
import { useAuth } from "../context/AuthContext";

const BURST_COLORS = ["#2F9E68", "#5B4FE8", "#C9932E", "#3B6FE0", "#2F9E68", "#8B5FE8"];

export default function FeedbackButtons({ conversationId }) {
  const { token } = useAuth();
  const [rated, setRated] = useState(null);

  async function rate(satisfaction) {
    if (rated !== null) return;
    setRated(satisfaction);
    try {
      await submitFeedback(conversationId, satisfaction, token);
    } catch {
      setRated(null);
    }
  }

  return (
    <div className="flex items-center gap-0.5">
      {rated !== null && (
        <span
          className="text-[11px] text-muted mr-1.5 animate-fade-up"
          role="status"
        >
          {rated ? "Glad it helped!" : "Thanks, we'll do better."}
        </span>
      )}
      <button
        onClick={() => rate(true)}
        disabled={rated !== null}
        className={`press relative p-1 rounded-md ${
          rated === true
            ? "text-domain-billing bg-domain-billing/10"
            : rated === false
            ? "text-muted/30"
            : "text-muted hover:text-domain-billing hover:bg-domain-billing/10 hover:-translate-y-px"
        }`}
        aria-label="Thumbs up"
      >
        <ThumbsUp
          className={`w-3.5 h-3.5 ${rated === true ? "animate-pop" : ""}`}
          strokeWidth={rated === true ? 2.5 : 2}
        />
        {rated === true &&
          BURST_COLORS.map((c, i) => (
            <span
              key={i}
              className="burst"
              style={{ background: c, "--a": `${i * 60}deg` }}
              aria-hidden="true"
            />
          ))}
      </button>
      <button
        onClick={() => rate(false)}
        disabled={rated !== null}
        className={`press p-1 rounded-md ${
          rated === false
            ? "text-domain-complaint bg-domain-complaint/10"
            : rated === true
            ? "text-muted/30"
            : "text-muted hover:text-domain-complaint hover:bg-domain-complaint/10 hover:translate-y-px"
        }`}
        aria-label="Thumbs down"
      >
        <ThumbsDown
          className={`w-3.5 h-3.5 ${rated === false ? "animate-nod" : ""}`}
          strokeWidth={rated === false ? 2.5 : 2}
        />
      </button>
    </div>
  );
}
