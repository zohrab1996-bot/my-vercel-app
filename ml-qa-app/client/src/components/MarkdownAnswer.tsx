import { Streamdown } from "streamdown";

interface MarkdownAnswerProps {
  content: string;
  isStreaming?: boolean;
}

export function MarkdownAnswer({
  content,
  isStreaming = false,
}: MarkdownAnswerProps) {
  return (
    <div className={`prose-content ${isStreaming ? "fade-in" : ""}`}>
      <Streamdown>{content}</Streamdown>
    </div>
  );
}
