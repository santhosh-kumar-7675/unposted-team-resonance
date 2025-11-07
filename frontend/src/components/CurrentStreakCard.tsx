import { achievements } from "@/data/achievements";
import { Card } from "@/components/ui/card";
import { Share2 } from "lucide-react";
import { Button } from "./ui/button";
import { ShareImageWrapper } from "./ShareImageWrapper";
import { StreakShareTemplate } from "./StreakShareTemplate";
import { useShareImage } from "@/hooks/use-share-image";

export default function CurrentStreakCard({ streak }: { streak: number }) {
  const { shareRef, downloadImage } = useShareImage();

  const streakAchievements = achievements
    .filter((a) => a.category === "streak")
    .map((a) => ({
      days: a.total ?? 0,
      emoji: a.emoji,
      id: a.id,
    }))
    .sort((a, b) => (a.days ?? 0) - (b.days ?? 0));

  const nextMilestone =
    streakAchievements.find((m) => streak < (m.days ?? 0)) ??
    streakAchievements.at(-1)!;

  const progress = Math.min(
    (streak / (nextMilestone.days ?? streak)) * 100,
    100
  );

  const handleShare = async () => {
    await downloadImage({
      fileName: `unposted-streak-${streak}`,
      width: 400,
      height: 700
    });
  };

  return (
    <>
      <Card className="relative p-8 bg-card border border-border shadow-md">
        <div className="flex items-center gap-4 mb-4">
          <div className="text-5xl animate-bounce">🎙️</div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-1 text-foreground">
              Current Streak
            </h2>
            <p className="text-3xl font-bold text-primary">
              {streak} Day Streak
            </p>
          </div>

          {/* 🎯 Next milestone emoji at the end */}
          <div className="flex text-4xl flex-col justify-center items-center">
            {nextMilestone.emoji}
            <div className="flex items-center justify-between text-sm">
              {/* <span className="text-muted-foreground">Progress</span> */}
              <span className="font-semibold">
                {streak} / {nextMilestone.days}
              </span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Tagline */}
        <p className="text-sm text-muted-foreground mt-2">
          Keep speaking — your voice shapes your story.
        </p>
        <Button
          onClick={handleShare}
          className="rounded-full bg-gradient-to-r from-primary to-secondary text-white flex items-center gap-2"
        >
          <Share2 className="w-4 h-4" /> Share
        </Button>
      </Card>
      
      <ShareImageWrapper shareRef={shareRef}>
        <StreakShareTemplate 
          streak={streak} 
          nextMilestone={nextMilestone} 
        />
      </ShareImageWrapper>
    </>
  );
}
