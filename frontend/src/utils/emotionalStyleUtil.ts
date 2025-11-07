/**
 * Converts a valence/arousal emotional map into color + emoji,
 * and adds hover variants for interactive states.
 * @param emotionalMap { valence: number; arousal: number }
 * @returns { emoji: string, color: string }
 */
export function getEmotionStyle(
  emotionalMap?: { valence: number; arousal: number }
) {
  if (!emotionalMap) {
    return {
      emoji: "😶",
      color:
        "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700",
    };
  }

  const { valence, arousal } = emotionalMap;
  const v = Math.max(0, Math.min(10, valence));
  const a = Math.max(0, Math.min(10, arousal));

  if (v >= 7 && a >= 7)
    return {
      emoji: "🤩",
      color:
        "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200 hover:bg-pink-200 dark:hover:bg-pink-800",
    };
  if (v >= 7 && a <= 4)
    return {
      emoji: "😌",
      color:
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800",
    };
  if (v >= 7 && a > 4 && a < 7)
    return {
      emoji: "😊",
      color:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-800",
    };
  if (v <= 3 && a >= 7)
    return {
      emoji: "😡",
      color:
        "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-800",
    };
  if (v <= 3 && a <= 4)
    return {
      emoji: "😢",
      color:
        "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800",
    };
  if (v <= 3 && a > 4 && a < 7)
    return {
      emoji: "😟",
      color:
        "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 hover:bg-indigo-200 dark:hover:bg-indigo-800",
    };
  if (v > 3 && v < 7 && a <= 4)
    return {
      emoji: "😶",
      color:
        "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700",
    };
  if (v > 3 && v < 7 && a > 4)
    return {
      emoji: "🤔",
      color:
        "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-800",
    };

  return {
    emoji: "🫶",
    color:
      "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800",
  };
}
