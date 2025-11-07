import { db } from "@/db/dexieDB";
import { achievements as allAchievements } from "@/data/achievements";
import type { User } from "@/db/dexieDB";

export async function getUserAchievements(user_id: number) {
  const user: User | undefined = await db.users.get(user_id);

  const userData = user?.achievements ?? [];
  return allAchievements.map((base) => {
    const userAchievement = userData.find((a) => a.id === base.id);
    return {
      ...base,
      unlocked: userAchievement?.unlocked ?? false,
      progress: userAchievement?.progress ?? base.progress ?? 0,
      total: base.total,
      unlockedAt: userAchievement?.unlockedAt,
    };
  });
}

export async function getUserStreak(user_id: number) {
  const user: User | undefined = await db.users.get(user_id);
  return user?.streak_count || 0;
}

export async function getUser(user_id: number) {
  const user: User | undefined = await db.users.get(user_id);
  return user;
}
