interface StreakShareTemplateProps {
  streak: number;
  nextMilestone?: {
    days: number;
    emoji: string;
  };
}

export function StreakShareTemplate({
  streak,
  nextMilestone,
}: StreakShareTemplateProps) {
  const progress = nextMilestone
    ? Math.min((streak / nextMilestone.days) * 100, 100)
    : 100;

  return (
    <>
      {/* Main emoji and title */}
      <div className="text-center mb-6">
        <div className="text-6xl mb-4 animate-pulse">🎙️</div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
          {streak} Day Streak
        </h1>
        <p className="text-lg text-muted-foreground">
          Keep speaking — your voice shapes your story
        </p>
      </div>

      {/* Progress section */}
      {nextMilestone && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Next milestone</span>
            <span className="font-semibold text-foreground">
              {nextMilestone.emoji} {nextMilestone.days} days
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-3 bg-muted/50 rounded-full overflow-hidden">
            <div
              className="h-full gradient-primary rounded-full transition-all duration-1000"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{streak} days</span>
            <span>{nextMilestone.days} days</span>
          </div>
        </div>
      )}

      {/* Branding */}
      <div className="absolute bottom-4 left-0 right-0 text-center">
        <p className="text-sm text-muted-foreground">
          Shared from{" "}
          <span className="font-bold capitalize text-primary">unposted</span>
        </p>
      </div>
    </>
  );
}
