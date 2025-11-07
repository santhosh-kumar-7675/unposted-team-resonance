import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Lock, Sparkles, Mic, Share2 } from "lucide-react";
import { getUserAchievements, getUserStreak } from "@/services/userServices";
import CurrentStreakCard from "@/components/CurrentStreakCard";
import { useShareImage } from "@/hooks/use-share-image";
import { ShareImageWrapper } from "@/components/ShareImageWrapper";
import { AchievementShareTemplate } from "@/components/AchievementShareTemplate";

interface Achievement {
  id: number;
  title: string;
  description: string;
  emoji: string;
  unlocked: boolean;
  progress?: number;
  total?: number;
  category: string;
}

export default function Achievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const { shareRef, downloadImage } = useShareImage();
  const [shareAchievement, setShareAchievement] = useState<Achievement | null>(
    null
  );

  useEffect(() => {
    async function fetchAchievements() {
      const data = await getUserAchievements(1);
      setAchievements(data);
    }
    async function fetchStreak() {
      const data = await getUserStreak(1);
      setStreak(data);
    }
    fetchAchievements();
    fetchStreak();
  }, []);

  const handleShare = async (achievement: Achievement) => {
    setShareAchievement(achievement);

    await downloadImage({
      fileName: `unposted-streak-${streak}`,
      width: 400,
      height: 700,
    });
  };

  return (
    <div className="min-h-screen p-8 bg-background">
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Your Achievements
          </h1>
          <p className="text-muted-foreground text-lg">
            Every voice reflection builds your calm and clarity.
          </p>
        </div>

        {/* Current Streak */}
        <CurrentStreakCard streak={streak} />

        {/* Trophy Collection */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold flex items-center gap-2 text-foreground">
            <Mic className="w-6 h-6 text-primary" />
            Your Journey
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            {achievements.map((achievement) => (
              <Card
                key={achievement.id}
                className={`p-6 transition-all duration-300 border border-border ${
                  achievement.unlocked
                    ? "bg-card shadow-md hover:shadow-lg hover:scale-[1.02]"
                    : "bg-disabled/30 opacity-70"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="relative">
                    <div className="text-5xl">{achievement.emoji}</div>
                    {!achievement.unlocked && (
                      <Lock className="absolute -bottom-1 -right-1 w-4 h-4 text-muted-foreground" />
                    )}
                  </div>

                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-1 text-foreground">
                      {achievement.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {achievement.description}
                    </p>

                    {!achievement.unlocked &&
                      achievement.progress !== undefined &&
                      achievement.total && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                              Progress
                            </span>
                            <span className="font-semibold">
                              {achievement.progress} / {achievement.total}
                            </span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-1000"
                              style={{
                                width: `${
                                  (achievement.progress / achievement.total) *
                                  100
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                  </div>

                  {achievement.unlocked && (
                    <div className="text-secondary">
                      <Sparkles className="w-6 h-6" />
                    </div>
                  )}
                  {achievement.unlocked && (
                    <div
                      className="text-primary cursor-pointer"
                      onClick={() => handleShare(achievement)}
                    >
                      <Share2 className="w-6 h-6" />
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
          <Share2 className="w-6 h-6" />

          {shareAchievement && (
            <ShareImageWrapper shareRef={shareRef}>
              <AchievementShareTemplate
                title={shareAchievement?.title}
                description={shareAchievement?.description}
                emoji={shareAchievement?.emoji}
                category={shareAchievement?.category}
              />
            </ShareImageWrapper>
          )}
        </div>
      </div>
    </div>
  );
}
