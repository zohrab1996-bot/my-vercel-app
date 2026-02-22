import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createQuestion,
  updateQuestionAnswer,
  getUserQuestions,
  deleteQuestion,
  getUserPreference,
  setUserPreference,
} from "./db";
import { generateMLAnswer } from "./llm";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  qa: router({
    askQuestion: publicProcedure
      .input(
        z.object({
          question: z.string().min(1, "Question cannot be empty"),
          language: z.enum(["en", "az"]).default("en"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          // Generate answer without requiring authentication
          const answer = await generateMLAnswer(
            input.question,
            input.language
          );

          return {
            id: 0,
            userId: 0,
            question: input.question,
            answer: answer,
            language: input.language,
            category: null,
            isAnswered: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
        } catch (error) {
          console.error("[QA] Error asking question:", error);
          throw error;
        }
      }),

    getHistory: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(50),
        })
      )
      .query(async ({ ctx, input }) => {
        return await getUserQuestions(ctx.user.id, input.limit);
      }),

    deleteQuestion: protectedProcedure
      .input(
        z.object({
          questionId: z.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify ownership
        const questions = await getUserQuestions(ctx.user.id);
        const question = questions.find((q) => q.id === input.questionId);

        if (!question) {
          throw new Error("Question not found or unauthorized");
        }

        const success = await deleteQuestion(input.questionId);
        return { success };
      }),

    setLanguage: protectedProcedure
      .input(
        z.object({
          language: z.enum(["en", "az"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await setUserPreference(ctx.user.id, input.language);
      }),

    getLanguage: protectedProcedure.query(async ({ ctx }) => {
      const preference = await getUserPreference(ctx.user.id);
      return preference?.preferredLanguage || "en";
    }),
  }),
});

export type AppRouter = typeof appRouter;
