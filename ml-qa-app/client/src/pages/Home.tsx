import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Send, Trash2, Menu, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { MarkdownAnswer } from "@/components/MarkdownAnswer";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@shared/i18n";
import { Question } from "@shared/types";

export default function Home() {
  const { language } = useLanguage();
  const [question, setQuestion] = useState("");
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [localHistory, setLocalHistory] = useState<Question[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Ask question mutation
  const askQuestionMutation = trpc.qa.askQuestion.useMutation({
    onSuccess: (data) => {
      setSelectedQuestion(data);
      // Add to local history
      const newHistory = [data, ...localHistory];
      setLocalHistory(newHistory);
      localStorage.setItem("ml-qa-history", JSON.stringify(newHistory));
      setQuestion("");
      setIsLoading(false);
    },
    onError: () => {
      setIsLoading(false);
    },
  });

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("ml-qa-history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setLocalHistory(parsed);
      } catch (e) {
        console.error("Failed to parse history:", e);
      }
    }
  }, []);

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    await askQuestionMutation.mutateAsync({
      question: question.trim(),
      language: language,
    });
  };

  const handleDeleteQuestion = (index: number) => {
    const newHistory = localHistory.filter((_, i) => i !== index);
    setLocalHistory(newHistory);
    localStorage.setItem("ml-qa-history", JSON.stringify(newHistory));
    if (selectedQuestion && selectedQuestion.id === localHistory[index].id) {
      setSelectedQuestion(null);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 hover:bg-muted rounded-lg transition-colors"
            >
              {isSidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <h1 className="text-xl font-bold gradient-text">
              {t("appTitle", language)}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - History */}
        <aside
          className={`${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 absolute lg:relative w-64 bg-card border-r border-border transition-transform duration-300 z-10 h-full flex flex-col`}
        >
          <div className="p-4 border-b border-border">
            <h2 className="font-semibold text-sm">{t("history", language)}</h2>
          </div>
          <div className="flex-1 overflow-auto">
            {localHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-4">
                <p className="text-muted-foreground text-sm">
                  {t("noHistory", language)}
                </p>
              </div>
            ) : (
              <div className="space-y-2 p-4">
                {localHistory.map((q, index) => (
                  <div
                    key={index}
                    className="group p-3 rounded-lg border border-border hover:bg-muted cursor-pointer transition-colors"
                    onClick={() => {
                      setSelectedQuestion(q);
                      setIsSidebarOpen(false);
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {q.question}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(q.createdAt).toLocaleDateString(
                            language === "az" ? "az-AZ" : "en-US"
                          )}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteQuestion(index);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {selectedQuestion ? (
            // Question Detail View
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="p-6 border-b border-border bg-card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold mb-2">
                      {selectedQuestion.question}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {new Date(selectedQuestion.createdAt).toLocaleDateString(
                        language === "az" ? "az-AZ" : "en-US"
                      )}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const index = localHistory.findIndex(
                        (q) => q.question === selectedQuestion.question
                      );
                      if (index !== -1) {
                        handleDeleteQuestion(index);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Answer Display */}
              <div className="flex-1 overflow-auto p-6">
                {selectedQuestion.answer ? (
                  <MarkdownAnswer content={selectedQuestion.answer} />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    {t("thinking", language)}
                  </div>
                )}
              </div>

              {/* Back Button */}
              <div className="p-4 border-t border-border">
                <Button
                  variant="outline"
                  onClick={() => setSelectedQuestion(null)}
                  className="w-full"
                >
                  {t("askQuestion", language)}
                </Button>
              </div>
            </div>
          ) : (
            // Ask Question View
            <div className="flex-1 flex flex-col justify-between p-6">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2">
                  {t("welcome", language)}
                </h2>
                <p className="text-muted-foreground">
                  {t("startAsking", language)}
                </p>
              </div>

              <div className="flex-1 flex items-center justify-center mb-8">
                <div className="w-full max-w-2xl space-y-4">
                  {localHistory.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {localHistory.slice(0, 4).map((q: Question, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedQuestion(q)}
                          className="p-3 text-left rounded-lg border border-border hover:bg-muted transition-colors"
                        >
                          <p className="text-sm font-medium truncate">
                            {q.question}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Question Input Form */}
              <form
                onSubmit={handleAskQuestion}
                className="w-full max-w-2xl mx-auto"
              >
                <div className="flex gap-2">
                  <Input
                    ref={inputRef}
                    type="text"
                    placeholder={t("placeholder", language)}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button
                    type="submit"
                    disabled={isLoading || !question.trim()}
                    className="gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t("sending", language)}
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        {t("send", language)}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
