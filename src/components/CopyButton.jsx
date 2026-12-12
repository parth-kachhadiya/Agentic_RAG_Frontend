import { useEffect, useState } from "react";
import { Copy, Check } from "lucide-react";

export default function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      /* clipboard unavailable: fail quietly */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`press p-1 rounded-md ${
        copied ? "text-domain-billing bg-domain-billing/10" : "text-muted hover:text-ink hover:bg-gray-100"
      }`}
      aria-label={copied ? "Copied" : "Copy answer"}
      title={copied ? "Copied!" : "Copy"}
    >
      {copied ? (
        <Check key="check" className="w-3.5 h-3.5 animate-check-in" strokeWidth={2.5} />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
    </button>
  );
}
