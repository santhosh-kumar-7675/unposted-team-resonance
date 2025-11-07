import { saveJournalEntry } from "@/services/journalServices";
import { seedData } from "@/test/seedData";

export async function runSeed() {
  for (const entry of seedData) {
    await saveJournalEntry(entry);
  }
  console.log("Seeding complete!");
}
