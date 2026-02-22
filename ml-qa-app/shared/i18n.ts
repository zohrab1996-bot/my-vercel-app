export type Language = "en" | "az";

export const translations = {
  en: {
    // Navigation & Header
    appTitle: "ML Q&A Assistant",
    appDescription: "Ask questions about Machine Learning",
    language: "Language",
    logout: "Logout",
    login: "Login",

    // Main Interface
    askQuestion: "Ask a Question",
    placeholder: "Ask anything about machine learning...",
    send: "Send",
    sending: "Sending...",
    clear: "Clear",
    copy: "Copy",
    copied: "Copied!",

    // History
    history: "History",
    noHistory: "No questions yet",
    deleteQuestion: "Delete",
    confirmDelete: "Are you sure?",
    cancel: "Cancel",

    // Responses
    thinking: "Thinking...",
    error: "Error",
    errorOccurred: "An error occurred while processing your question",
    tryAgain: "Try again",

    // Categories
    category: "Category",
    fundamentals: "Fundamentals",
    algorithms: "Algorithms",
    deepLearning: "Deep Learning",
    nlp: "NLP",
    computerVision: "Computer Vision",
    reinforcementLearning: "Reinforcement Learning",
    other: "Other",

    // Messages
    welcome: "Welcome to ML Q&A Assistant",
    startAsking: "Start asking questions about machine learning",
    questionSaved: "Question saved",
    answerStreaming: "Streaming answer...",
  },
  az: {
    // Navigation & Header
    appTitle: "ML Q&A Asistenti",
    appDescription: "Maşın Öyrənməsi haqqında suallar soruşun",
    language: "Dil",
    logout: "Çıxış",
    login: "Giriş",

    // Main Interface
    askQuestion: "Sual Soruşun",
    placeholder: "Maşın öyrənməsi haqqında hər şeyi soruşun...",
    send: "Göndər",
    sending: "Göndərilir...",
    clear: "Təmizlə",
    copy: "Kopyala",
    copied: "Kopyalandı!",

    // History
    history: "Tarixçə",
    noHistory: "Hələ sual yoxdur",
    deleteQuestion: "Sil",
    confirmDelete: "Əminsiniz?",
    cancel: "Ləğv et",

    // Responses
    thinking: "Düşünülür...",
    error: "Xəta",
    errorOccurred: "Sualınızı işləyərkən xəta baş verdi",
    tryAgain: "Yenidən cəhd edin",

    // Categories
    category: "Kateqoriya",
    fundamentals: "Əsaslar",
    algorithms: "Alqoritmlər",
    deepLearning: "Dərin Öyrənmə",
    nlp: "Təbii Dil İşləməsi",
    computerVision: "Kompüter Görmə",
    reinforcementLearning: "Gücləndirilmiş Öyrənmə",
    other: "Digər",

    // Messages
    welcome: "ML Q&A Asistentinə xoş gəldiniz",
    startAsking: "Maşın öyrənməsi haqqında suallar soruşmağa başlayın",
    questionSaved: "Sual saxlanıldı",
    answerStreaming: "Cavab axını...",
  },
};

export function t(key: keyof (typeof translations)["en"], language: Language): string {
  return translations[language]?.[key as keyof (typeof translations)[Language]] || key;
}

export function getLanguageName(lang: Language): string {
  return lang === "en" ? "English" : "Azərbaycanca";
}
