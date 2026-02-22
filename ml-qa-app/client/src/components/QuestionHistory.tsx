import { Question } from "@shared/types";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { az } from "date-fns/locale";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@shared/i18n";

interface QuestionHistoryProps {
  questions: Question[];
  onSelectQuestion: (question: Question) => void;
  onDeleteQuestion: (questionId: number) => void;
  isDeleting?: boolean;
}

export function QuestionHistory({
  questions,
  onSelectQuestion,
  onDeleteQuestion,
  isDeleting = false,
}: QuestionHistoryProps) {
  const { language } = useLanguage();

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-4">
        <MessageSquare className="w-12 h-12 text-muted-foreground mb-3" />
        <p className="text-muted-foreground">{t("noHistory", language)}</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-2 p-4">
        {questions.map((question) => (
          <div
            key={question.id}
            className="group p-3 rounded-lg border border-border hover:bg-muted cursor-pointer transition-colors"
            onClick={() => onSelectQuestion(question)}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {question.question}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(new Date(question.createdAt), {
                    addSuffix: true,
                    locale: language === "az" ? az : undefined,
                  })}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteQuestion(question.id);
                }}
                disabled={isDeleting}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
