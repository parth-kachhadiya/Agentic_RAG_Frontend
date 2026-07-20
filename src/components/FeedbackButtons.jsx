import { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { submitFeedback } from "../api";
import { useAuth } from "../context/AuthContext";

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
      <button
        onClick={() => rate(true)}
        disabled={rated !== null}
        className={`p-1 rounded-md transition-all ${
          rated === true
            ? "text-domain-billing bg-domain-billing/10"
            : rated === false
            ? "text-muted/30"
            : "text-muted hover:text-domain-billing hover:bg-domain-billing/10"
        }`}
        aria-label="Thumbs up"
      >
        <ThumbsUp className="w-3.5 h-3.5" strokeWidth={rated === true ? 2.5 : 2} />
      </button>
      <button
        onClick={() => rate(false)}
        disabled={rated !== null}
        className={`p-1 rounded-md transition-all ${
          rated === false
            ? "text-domain-complaint bg-domain-complaint/10"
            : rated === true
            ? "text-muted/30"
            : "text-muted hover:text-domain-complaint hover:bg-domain-complaint/10"
        }`}
        aria-label="Thumbs down"
      >
        <ThumbsDown className="w-3.5 h-3.5" strokeWidth={rated === false ? 2.5 : 2} />
      </button>
    </div>
  );
}
