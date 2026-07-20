import ReactMarkdown from "react-markdown";
import { Sparkles, AlertTriangle } from "lucide-react";
import DomainTag from "./DomainTag";
import FeedbackButtons from "./FeedbackButtons";
import LeadershipImages from "./LeadershipImages";

const markdownComponents = {
  h1: (props) => <h3 className="font-display font-semibold text-base mt-2 mb-1" {...props} />,
  h2: (props) => <h3 className="font-display font-semibold text-base mt-2 mb-1" {...props} />,
  h3: (props) => <h4 className="font-semibold text-sm mt-2 mb-1" {...props} />,
  p: (props) => <p className="mb-2 last:mb-0" {...props} />,
  ul: (props) => <ul className="list-disc pl-5 mb-2 space-y-0.5" {...props} />,
  ol: (props) => <ol className="list-decimal pl-5 mb-2 space-y-0.5" {...props} />,
  li: (props) => <li {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  a: (props) => <a className="text-brand underline" target="_blank" rel="noreferrer" {...props} />,
  code: (props) => <code className="bg-canvas px-1 py-0.5 rounded text-[13px] font-mono" {...props} />,
};

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end message-in">
        <div className="max-w-[75%] bg-brand text-white rounded-2xl rounded-br-md px-4 py-2.5 text-[15px] leading-relaxed shadow-md shadow-brand/15">
          {message.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start gap-2.5 message-in">
      <div className="w-7 h-7 rounded-full bg-brand-soft flex items-center justify-center shrink-0 mt-0.5">
        <Sparkles className="w-3.5 h-3.5 text-brand" />
      </div>

      <div className="max-w-[80%] flex flex-col gap-1.5 min-w-0">
        <div
          className={`rounded-2xl rounded-tl-md px-4 py-3 text-[15px] leading-relaxed border shadow-sm ${
            message.escalate
              ? "bg-domain-complaint/5 border-domain-complaint/25"
              : "bg-surface border-gray-100"
          }`}
        >
          {message.escalate && (
            <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wide text-domain-complaint mb-2 font-medium">
              <AlertTriangle className="w-3.5 h-3.5" />
              Escalated to our team
            </div>
          )}
          <div>
            <ReactMarkdown components={markdownComponents}>{message.text}</ReactMarkdown>
          </div>
          {!message.streaming && <LeadershipImages docs={message.docs} />}
          {message.streaming && <span className="cursor-blink text-brand ml-0.5">▍</span>}
        </div>

        {!message.streaming && message.domain && (
          <div className="px-1 flex items-center justify-between gap-3">
            <DomainTag domain={message.domain} />
            {message.conversationId && <FeedbackButtons conversationId={message.conversationId} />}
          </div>
        )}
      </div>
    </div>
  );
}
