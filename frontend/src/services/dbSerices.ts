import { db } from "@/db/dexieDB";

export async function resetJournalDB() {
  await db.delete();
  await db.open();
}
