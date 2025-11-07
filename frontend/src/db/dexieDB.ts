import Dexie from "dexie";
import type { Table } from "dexie";

export interface PodcastIdea {
  title: string;
  angle: string;
  why: string;
}

export interface Reflection {
  gratitude: string[];
  learnings: string[];
}

export interface JournalEntry {
  id?: number;
  audio_blob: Blob | null;
  transcript: string;
  key_points: string[];
  emotional_map: { valence: number; arousal: number };
  labels: string[];
  people: string[];
  mood: string;
  tomorrow_topic: string;
  created_at: string;
  conversation_starter: string;
  podcast_ideas: PodcastIdea[]; // ⬅️ updated type
  reflection: Reflection;       // ⬅️ new field
  events: string[];             // ⬅️ new field
  suggested_topic: string;      // ⬅️ new field
  user_id?: number;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  emoji: string;
  category: "streak" | "activity" | "context";
  unlocked: boolean;
  progress?: number;
  total?: number;
  unlockedAt?: string;
}

export interface User {
  id?: number;
  name: string;
  email: string;
  preferences?: {
    reminder?: {
      time: string;
      is_enabled: boolean;
      is_daily: boolean;
    };
    [key: string]: any;
  };
  achievements?: {
    id: number;
    unlocked: boolean;
    unlockedAt?: string;
    progress?: number;
  }[];
  streak_count: number;
  last_entry_date: string | null;
}

export class JournalDB extends Dexie {
  journalEntries!: Table<JournalEntry, number>;
  users!: Table<User, number>;

  constructor() {
    super("JournalDB");

    this.version(1).stores({
      journalEntries: "++id, created_at, user_id",
      users: "++id, email",
    });

    // 🔹 Runs only once, when DB is first created
    this.on("populate", async () => {
      await this.users.add({
        id: 1,
        name: "User",
        email: "user@mail.com",
        preferences: {},
        achievements: [
          { id: 1, unlocked: false },
          { id: 2, unlocked: false },
          { id: 3, unlocked: false, progress: 0 },
          { id: 4, unlocked: false, progress: 0 },
          { id: 5, unlocked: false },
          { id: 6, unlocked: false },
          { id: 7, unlocked: false },
          { id: 8, unlocked: false },
          { id: 9, unlocked: false },
          { id: 10, unlocked: false },
        ],
        streak_count: 1,
        last_entry_date: null,
      });
    });
  }
}

export const db = new JournalDB();
db.open(); // 👈 Ensures the populate event triggers on first load
