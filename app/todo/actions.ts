"use server";

import { getDb } from "@/db";
import { tasks } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function addTask(title: string) {
  if (typeof title !== "string") {
    throw new Error("Titre invalide");
  }

  title = title.trim();

  if (!title || title.length > 200) {
    throw new Error("Titre invalide");
  }

  const [task] = await getDb().insert(tasks).values({ title }).returning();

  return {
    ...task,
    createdAt: task.createdAt.toISOString(),
  };
}

export async function toggleTask(id: number, completed: boolean) {
  if (!Number.isInteger(id) || id <= 0 || typeof completed !== "boolean") {
    throw new Error("Données invalides");
  }

  const [task] = await getDb()
    .update(tasks)
    .set({ completed })
    .where(eq(tasks.id, id))
    .returning();

  if (!task) {
    throw new Error("Tâche introuvable");
  }

  return {
    ...task,
    createdAt: task.createdAt.toISOString(),
  };
}

export async function deleteTask(id: number) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Identifiant invalide");
  }

  const [deleted] = await getDb()
    .delete(tasks)
    .where(eq(tasks.id, id))
    .returning();

  if (!deleted) {
    throw new Error("Tâche introuvable");
  }
}
