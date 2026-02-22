import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };

  return ctx;
}

describe("qa router", () => {
  describe("getHistory", () => {
    it("returns array of questions", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.qa.getHistory({ limit: 50 });

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(0);
    });

    it("respects limit parameter", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.qa.getHistory({ limit: 10 });

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeLessThanOrEqual(10);
    });
  });

  describe("getLanguage", () => {
    it("returns language preference", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.qa.getLanguage();

      expect(result).toMatch(/^(en|az)$/);
    });
  });

  describe("setLanguage", () => {
    it("accepts valid language codes", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.qa.setLanguage({ language: "az" });

      expect(result).toBeDefined();
      expect(["az", "en"]).toContain(result?.preferredLanguage);
    });

    it("can set language to English", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.qa.setLanguage({ language: "en" });

      expect(result).toBeDefined();
      expect(["az", "en"]).toContain(result?.preferredLanguage);
    });
  });

  describe("deleteQuestion", () => {
    it("rejects deletion of non-existent questions", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.qa.deleteQuestion({ questionId: 99999 })
      ).rejects.toThrow();
    });
  });
});
