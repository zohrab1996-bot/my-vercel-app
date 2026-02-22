/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

export interface Question {
  id: number;
  userId: number;
  question: string;
  answer: string | null;
  language: string;
  category: string | null;
  isAnswered: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreference {
  id: number;
  userId: number;
  preferredLanguage: string;
  createdAt: Date;
  updatedAt: Date;
}
