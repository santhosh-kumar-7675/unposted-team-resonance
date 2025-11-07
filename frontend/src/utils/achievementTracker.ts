import type { JournalEntry } from "@/db/dexieDB";
import { db } from "@/db/dexieDB";

export async function updateUserAchievements(user_id: number) {
  const user = await db.users.get(user_id);
  if (!user) return;

  const entries = await db.journalEntries
    .where("user_id")
    .equals(user_id)
    .toArray();

 if (entries.length === 0) return { newAchievements: [], streak: 0 };

  const achievements = user.achievements ?? [];
  const previousAchievements = (user.achievements ?? []).map(a => ({...a}));
  const sortedEntries = entries.sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  const today = new Date();
  const streak = calculateStreak(sortedEntries);
  const unlocked: number[] = [];

  // 🎯 First Reflection
  if (entries.length >= 1) unlocked.push(7);

  // 🔥 Streak milestones (correct IDs)
  const streakMilestones = [
    { id: 1, days: 3 },
    { id: 2, days: 7 },
    { id: 3, days: 30 },
    { id: 4, days: 100 },
    { id: 5, days: 365 },
    { id: 6, days: 1095 },
  ];

  for (const milestone of streakMilestones) {
    if (streak >= milestone.days) unlocked.push(milestone.id);
  }

  // 🎙️ Smooth Speaker — 5 entries
  if (entries.length >= 5) unlocked.push(8);

  // 🧘 Deep Reflection — transcript > 400 words
  if (entries.some((e) => e.transcript.split(" ").length > 400)) unlocked.push(9);

  // 🌅 Morning Mind
  if (entries.some((e) => new Date(e.created_at).getHours() < 9)) unlocked.push(10);

  // 🌙 Night Whisper
  if (entries.some((e) => new Date(e.created_at).getHours() >= 22)) unlocked.push(11);

  // 🌿 Calm Voice — peaceful emotions
  const calmCount = entries.filter(
    (e) => e.emotional_map.valence > 6 && e.emotional_map.arousal < 4
  ).length;
  if (calmCount >= 3) unlocked.push(12);

  // 💪 Resilience — came back after missing a few days
  if (hasComeBack(sortedEntries)) unlocked.push(13);

  // 🔄 Merge & add progress for streaks
  const newAchievements = mergeAchievements(achievements, unlocked, streak, streakMilestones);
  const newlyUnlocked = newAchievements.filter(newAch => 
    newAch.unlocked && 
    (previousAchievements.length === 0 || 
     !previousAchievements.find(prevAch => prevAch.id === newAch.id && prevAch.unlocked))
  );
  // 🧩 Update user record
  await db.users.update(user_id, {
    achievements: newAchievements,
    streak_count: streak,
    last_entry_date: sortedEntries.at(-1)?.created_at ?? today.toISOString(),
  });
  
  return { 
    newAchievements: newlyUnlocked, 
    streak 
  };
}


/* 🧮 Calculate Current Streak */
function calculateStreak(entries: JournalEntry[]): number {
  if (entries.length === 0) return 0;

  const days = Array.from(
    new Set(entries.map((e) => new Date(e.created_at).toDateString()))
  ).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  let streak = 1;
  for (let i = days.length - 1; i > 0; i--) {
    const curr = new Date(days[i]);
    const prev = new Date(days[i - 1]);
    const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
    if (diff === 1) streak++;
    else if (diff > 1) break;
  }
  return streak;
}

/* 🔁 Detect comeback */
function hasComeBack(entries: JournalEntry[]): boolean {
  if (entries.length < 2) return false;
  let missed = false;
  for (let i = 1; i < entries.length; i++) {
    const diff =
      (new Date(entries[i].created_at).getTime() -
        new Date(entries[i - 1].created_at).getTime()) /
      (1000 * 60 * 60 * 24);
    if (diff > 3) missed = true;
  }
  return missed;
}

/* 🔄 Merge & Progress Tracker */
function mergeAchievements(
  existing: any[],
  unlockedIds: number[],
  streak: number,
  milestones: { id: number; days: number }[]
) {
  const updated = [...existing];

  // Mark unlocked achievements
  unlockedIds.forEach((id) => {
    const found = updated.find((a) => a.id === id);
    if (!found) {
      updated.push({
        id,
        unlocked: true,
        unlockedAt: new Date().toISOString(),
      });
    } else if (!found.unlocked) {
      found.unlocked = true;
      found.unlockedAt = new Date().toISOString();
    }
  });

  // Update progress for all streak milestones
  milestones.forEach((milestone) => {
    const existingMilestone = updated.find((a) => a.id === milestone.id);
    if (existingMilestone) {
      existingMilestone.progress = Math.min(streak, milestone.days);
      existingMilestone.total = milestone.days;
    } else {
      updated.push({
        id: milestone.id,
        unlocked: streak >= milestone.days,
        progress: Math.min(streak, milestone.days),
        total: milestone.days,
        unlockedAt: streak >= milestone.days ? new Date().toISOString() : undefined,
      });
    }
  });

  return updated;
}
