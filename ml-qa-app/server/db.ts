import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, questions, userPreferences, Question, UserPreference } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createQuestion(
  userId: number,
  question: string,
  language: string = "en"
): Promise<Question | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create question: database not available");
    return undefined;
  }

  try {
    const result = await db
      .insert(questions)
      .values({
        userId,
        question,
        language,
        isAnswered: 0,
      })
      .$returningId();

    if (result.length > 0) {
      const id = result[0].id;
      const rows = await db
        .select()
        .from(questions)
        .where(eq(questions.id, id))
        .limit(1);
      return rows.length > 0 ? rows[0] : undefined;
    }
    return undefined;
  } catch (error) {
    console.error("[Database] Failed to create question:", error);
    throw error;
  }
}

export async function updateQuestionAnswer(
  questionId: number,
  answer: string
): Promise<Question | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update question: database not available");
    return undefined;
  }

  try {
    await db
      .update(questions)
      .set({ answer, isAnswered: 1 })
      .where(eq(questions.id, questionId));

    const rows = await db
      .select()
      .from(questions)
      .where(eq(questions.id, questionId))
      .limit(1);

    return rows.length > 0 ? rows[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to update question:", error);
    throw error;
  }
}

export async function getUserQuestions(
  userId: number,
  limit: number = 50
): Promise<Question[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get questions: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(questions)
      .where(eq(questions.userId, userId))
      .orderBy((q) => q.createdAt)
      .limit(limit);
  } catch (error) {
    console.error("[Database] Failed to get questions:", error);
    return [];
  }
}

export async function deleteQuestion(questionId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete question: database not available");
    return false;
  }

  try {
    await db.delete(questions).where(eq(questions.id, questionId));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete question:", error);
    return false;
  }
}

export async function getUserPreference(
  userId: number
): Promise<UserPreference | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user preference: database not available");
    return undefined;
  }

  try {
    const result = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId))
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get user preference:", error);
    return undefined;
  }
}

export async function setUserPreference(
  userId: number,
  preferredLanguage: string
): Promise<UserPreference | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot set user preference: database not available");
    return undefined;
  }

  try {
    await db
      .insert(userPreferences)
      .values({ userId, preferredLanguage })
      .onDuplicateKeyUpdate({
        set: { preferredLanguage },
      });

    const result = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId))
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to set user preference:", error);
    return undefined;
  }
}


