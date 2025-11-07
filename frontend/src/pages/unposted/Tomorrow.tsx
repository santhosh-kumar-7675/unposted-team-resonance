import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Mic,
  Trash2,
  FileDown,
  Trophy,
  FileText,
  Edit2,
  BookOpen,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { JournalEntry } from "@/db/dexieDB";
import { useEffect, useState } from "react";
import { getLatestJournalEntry } from "@/services/journalServices";
import CurrentStreakCard from "@/components/CurrentStreakCard";
import { getUserStreak } from "@/services/userServices";
import { Checkbox } from "@/components/ui/checkbox";

export default function Tomorrow() {
  const navigate = useNavigate();
  const [journalEntry, setJournalEntry] = useState<JournalEntry>()
  const [streak, setStreak] = useState<number>(0);

  useEffect(() => {

    async function fetchStreak() {
      const data = await getUserStreak(1);
      setStreak(data);
    }
    fetchStreak();
  }, []);

  const getLastestJournal = async () => {
    const journal = await getLatestJournalEntry()
    setJournalEntry(journal)
  }

  useEffect(() => {
    getLastestJournal()
  }, [])

  return (
    <div className="flex-1 p-8">
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        <div className="text-center space-y-4">
          <div className="text-6xl">😊</div>
          <h1 className="text-4xl font-bold text-foreground">For Tomorrow</h1>
        </div>

        {/* Tomorrow's Reflection Card */}
        <Card className="p-8 shadow-[var(--shadow-card)] animate-scale-in">
          <h2 className="text-2xl font-semibold mb-4 text-foreground">
            Prompt for tomorrow
          </h2>
          <p className="text-lg leading-relaxed text-foreground/90 mb-8">
            {journalEntry?.tomorrow_topic}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              size="lg"
              onClick={() => navigate("/reminder")}
              className="flex-1 rounded-full min-h-[56px] text-base sm:text-lg px-6"
            >
              <Bell className="h-5 w-5 mr-2" />
              Remind Me Tomorrow
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/home")}
              className="flex-1 rounded-full min-h-[56px] text-base sm:text-lg px-6 hover:bg-primary"
            >
              <Mic className="h-5 w-5 mr-2" />
              Start New Entry
            </Button>
          </div>

        </Card>

        {/* Your Journey */}
        <CurrentStreakCard streak={streak} />
        {journalEntry && journalEntry?.podcast_ideas?.length > 0 && (
          <section className="mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Podcast Ideas
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {journalEntry.podcast_ideas.map((idea, index) => (
                <div
                  key={index}
                  className="bg-card rounded-card rounded-sm p-5 shadow-soft border border-border transition-transform hover:scale-[1.02]"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-foreground flex-1">
                      {idea.title}
                    </h3>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="font-medium text-muted-foreground">Angle: </span>
                      <span className="text-foreground">{idea.angle}</span>
                    </div>
                    <div>
                      <span className="font-medium text-muted-foreground">Why: </span>
                      <span className="text-foreground">{idea.why}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}


        {/* Footer Actions */}
        <Card
          className="p-6 shadow-[var(--shadow-card)] animate-scale-in"
          style={{ animationDelay: "0.2s" }}
        >
          <h3 className="font-semibold mb-4 text-foreground">
            Reflection Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button
              variant="outline"
              className="justify-start text-destructive hover:text-destructive hover:bg-red-200"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Reflection
            </Button>
            {/* <Button variant="outline" className="justify-start">
              <FileText className="h-4 w-4 mr-2" />
              Export Summary
            </Button> */}
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate("/history")}
            >
              <BookOpen className="w-6 h-6" />
              <span className="text-sm">View All Entries</span>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
