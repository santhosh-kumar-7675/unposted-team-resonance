import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Heart, Zap, Target, Sun, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import { getLatestJournalEntry } from "@/services/journalServices";
import type { JournalEntry } from "@/db/dexieDB";
import { EmotionGraph } from "@/components/EmotionGraph";
import { Badge } from "@/components/ui/badge";

const themes = [
  {
    icon: Heart,
    color: "bg-orange-100",
    text: "Gratitude for small moments",
    emoji: "🧡",
  },
  {
    icon: Zap,
    color: "bg-amber-100",
    text: "Energy levels are fluctuating",
    emoji: "⚡",
  },
  {
    icon: Target,
    color: "bg-rose-100",
    text: "Seeking clarity on goals",
    emoji: "🎯",
  },
];

const emotions = [
  { name: "Joy", value: 65, color: "bg-yellow-400" },
  { name: "Calm", value: 50, color: "bg-blue-400" },
  { name: "Stress", value: 30, color: "bg-red-400" },
  { name: "Hope", value: 75, color: "bg-green-400" },
];

export default function Reflection() {
  const navigate = useNavigate();
  const [journalEntry, setJournalEntry] = useState<JournalEntry>()
  const getLastestJournal = async () => {
    const journal = await getLatestJournalEntry()
    setJournalEntry(journal)
  }

  useEffect(() => {
    getLastestJournal()
  }, [])

  return (
    <div className="flex-1 p-8">
      <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
        <h1 className="text-4xl font-bold text-foreground">
          Your Personal Reflection
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Key Themes */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-foreground">
              Here's what your voice revealed about your inner world today.
            </h2>

            <div className="flex flex-col gap-4">
              {journalEntry?.key_points?.map((point, index) => (
                <Card
                  key={index}
                  className="bg-white dark:bg-neutral-900 border border-border shadow-sm hover:shadow-md transition-transform duration-300 hover:scale-[1.02]"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardContent className="p-4 flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 text-muted-foreground font-semibold">
                      {index + 1}
                    </div>
                    <p className="text-base font-medium text-foreground ml-2">
                      {point}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Right: Emotional Landscape */}
          <div className="space-y-6">
            <Card className="p-6 shadow-lg">
              <h2 className="text-xl font-semibold mb-6">
                Emotional Landscape
              </h2>

              {/* 2D Chart Area - Perfect Square */}
              <div className="relative w-full aspect-square bg-primary/5 rounded-xl mb-6 flex items-center justify-center">
                <EmotionGraph emotionalMap={journalEntry?.emotional_map} mood={journalEntry?.mood || ""} />

                {/* Axes */}
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  Arousal
                </div>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">
                  Valence
                </div>
              </div>


            </Card>
          </div>
        </div>


        {journalEntry && journalEntry.labels?.length > 0 && (
          <>
            <h4 className="text-primary">Labels</h4>
            <div className="flex items-center gap-2 mt-3">
              <Tag className="h-4 w-4 text-muted-foreground" />
              {journalEntry.labels.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div></>
        )}


        {journalEntry && journalEntry?.reflection?.learnings?.length > 0 &&
          <h4 className="text-primary">Learning</h4>}
        {journalEntry && journalEntry?.reflection?.learnings?.length > 0 && (
          <section className="mb-6">
            <div className="bg-card rounded-card rounded-sm p-5 shadow-soft border border-border">
              <ul className="space-y-3">
                {journalEntry?.reflection?.learnings.map((learning, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="text-accent mt-1">→</span>
                    <span className="text-foreground flex-1">{learning}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>)}
        {journalEntry && journalEntry?.reflection?.learnings?.length > 0 &&
          <h4 className="text-primary">Gratitude</h4>}
        {journalEntry && journalEntry?.reflection?.gratitude?.length > 0 && (
          <section className="mb-6">
            <div className="bg-card rounded-card rounded-sm p-5 shadow-soft border border-border">
              <ul className="space-y-3">
                {journalEntry?.reflection?.gratitude.map((g, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="text-accent mt-1">✨</span>
                    <span className="text-foreground flex-1">{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>)}

        {/* CTA */}
        <div className="flex justify-center pt-4">
          <Button
            onClick={() => navigate("/tomorrow")}
            size="lg"
            className="rounded-full gradient-accent text-white px-8 shadow-glow hover:scale-105 transition-transform"
          >
            See Tomorrow's Guidance
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
