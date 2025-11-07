import { getEmotionStyle } from "@/utils/emotionalStyleUtil";

export function EmotionGraph({
  emotionalMap,
  mood,
}: {
  emotionalMap?: { valence: number; arousal: number };
  mood: string;
}) {
  if (!emotionalMap) return null;
  const { color } = getEmotionStyle(emotionalMap);

  const { valence, arousal } = emotionalMap;

  // Convert from -10 to +10 range to 0-100 percentage
  // valence: -10 = 0%, 0 = 50%, +10 = 100%
  // arousal: -10 = 100% (bottom), 0 = 50%, +10 = 0% (top)
  const horizontalPosition = Math.max(5, Math.min(95, ((valence + 10) / 20) * 100));
  const verticalPosition = Math.max(5, Math.min(95, ((10 - arousal) / 20) * 100));
  const dotOffset = 10;

  return (
    <div className="space-y-3">
      {/* Header - Responsive layout */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="text-sm font-medium">
            Emotional Landscape
          </h3>
          <div className="flex items-center gap-1.5">
            <div
              className={`${color} text-xs font-medium px-2.5 py-1 rounded-full capitalize`}
            >
              {mood}
            </div>
          </div>
        </div>

        <div className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200 w-fit">
          V: {valence.toFixed(1)} | A: {arousal.toFixed(1)}
        </div>
      </div>

      {/* Graph Container */}
      <div className="relative w-full aspect-square bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl overflow-hidden border border-slate-200">
        {/* Center lines */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-300" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-slate-300" />

        {/* Axes labels */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 rotate-[-90deg] text-[10px] sm:text-xs text-slate-500 font-medium">
            {/* Energy ↑ */}
          </div>
          <div className="absolute bottom-1 sm:bottom-2 left-1/2 -translate-x-1/2 text-[10px] sm:text-xs text-slate-500 font-medium">
            {/* Positivity → */}
          </div>
        </div>

        {/* Emotion data point (dot only, no emoji) */}
        <div
          className="absolute flex items-center justify-center transition-all duration-300"
          style={{
            left: `calc(${horizontalPosition}% - ${dotOffset}px)`,
            top: `calc(${verticalPosition}% - ${dotOffset}px)`,
          }}
        >
          {/* Outer glow ring */}
          <div className="absolute w-8 h-8 bg-blue-500 rounded-full opacity-25 blur-md" />

          {/* Main circle */}
          <div className="relative w-4 h-4 bg-blue-500 rounded-full shadow-lg" />
        </div>

        {/* Quadrant indicators (subtle) */}
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 text-[9px] sm:text-[10px] text-slate-400 font-medium pointer-events-none">
          <div className="flex items-start justify-start p-1.5 sm:p-2">Tense</div>
          <div className="flex items-start justify-end p-1.5 sm:p-2">Excited</div>
          <div className="flex items-end justify-start p-1.5 sm:p-2">Low</div>
          <div className="flex items-end justify-end p-1.5 sm:p-2">Calm</div>
        </div>
      </div>
    </div>
  );
}