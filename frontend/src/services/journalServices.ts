import { db } from "../db/dexieDB";
import type { JournalEntry } from "../db/dexieDB";

/**
 * Save a new journal entry (with audio, transcript, etc.)
 */
export async function saveJournalEntry(
  entry: Omit<
    JournalEntry,
    "id"
    // | "created_at"
  >
) {
  const id = await db.journalEntries.add({
    ...entry,
  });
  return id;
}

/**
 * Get all stored journal entries
 */
export async function getAllJournalEntries() {
  return await db.journalEntries.toArray();
}

/**
 * Get a single journal entry by ID
 */
export async function getJournalEntryById(id: number) {
  return await db.journalEntries.get(id);
}

/**
 * Delete a journal entry by ID
 */
export async function deleteJournalEntry(id: number) {
  return await db.journalEntries.delete(id);
}

export async function getLatestJournalEntry() {
  return await db.journalEntries.orderBy("created_at").reverse().limit(1).first();
}
