export default function StageIndicator({ message }) {
  if (!message) return null;

  return (
    <div className="flex items-center gap-2.5 font-mono text-sm text-muted px-1 py-2 message-in">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand opacity-50"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-brand"></span>
      </span>
      <span key={message} className="animate-[fadeIn_0.3s_ease-out]">
        {message}
      </span>
      <span className="cursor-blink text-brand">▍</span>
    </div>
  );
}
