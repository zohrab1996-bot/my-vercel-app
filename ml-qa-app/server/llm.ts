import { invokeLLM } from "./_core/llm";

const ML_SYSTEM_PROMPT = `You are an expert Machine Learning assistant. You provide clear, accurate, and comprehensive answers to questions about machine learning, including:
- Machine learning fundamentals and theory
- Algorithms and their applications
- Deep learning and neural networks
- Natural Language Processing (NLP)
- Computer Vision
- Reinforcement Learning
- Data preprocessing and feature engineering
- Model evaluation and optimization
- Real-world applications and best practices

Provide answers that are:
1. Technically accurate but accessible
2. Include code examples when relevant
3. Use proper formatting with markdown
4. Explain concepts clearly with examples
5. Mention important considerations and trade-offs

When code examples are provided, use proper syntax highlighting.`;

export async function generateMLAnswer(
  question: string,
  language: "en" | "az"
): Promise<string> {
  const languageInstruction =
    language === "az"
      ? "Please answer in Azerbaijani language."
      : "Please answer in English language.";

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `${ML_SYSTEM_PROMPT}\n\n${languageInstruction}`,
        },
        {
          role: "user",
          content: question,
        },
      ],
    });

    const answer =
      response.choices?.[0]?.message?.content || "Unable to generate answer";
    return typeof answer === "string" ? answer : JSON.stringify(answer);
  } catch (error) {
    console.error("[LLM] Error generating answer:", error);
    throw new Error("Failed to generate answer from LLM");
  }
}

export async function* generateMLAnswerStream(
  question: string,
  language: "en" | "az"
): AsyncGenerator<string, void, unknown> {
  const languageInstruction =
    language === "az"
      ? "Please answer in Azerbaijani language."
      : "Please answer in English language.";

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `${ML_SYSTEM_PROMPT}\n\n${languageInstruction}`,
        },
        {
          role: "user",
          content: question,
        },
      ],
    });

    const answer =
      response.choices?.[0]?.message?.content || "Unable to generate answer";
    const answerText = typeof answer === "string" ? answer : JSON.stringify(answer);

    // Simulate streaming by yielding chunks
    const chunkSize = 50;
    for (let i = 0; i < answerText.length; i += chunkSize) {
      yield answerText.slice(i, i + chunkSize);
    }
  } catch (error) {
    console.error("[LLM] Error generating answer stream:", error);
    throw new Error("Failed to generate answer from LLM");
  }
}
