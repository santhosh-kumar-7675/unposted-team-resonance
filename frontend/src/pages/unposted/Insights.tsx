import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Heart, Calendar, Target } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import dayjs from "dayjs";
import type { JournalEntry } from "@/db/dexieDB";
import { getAllJournalEntries } from "@/services/journalServices";
import { EmotionGraph } from "@/components/EmotionGraph";

// Emotional Center of Gravity Component
function EmotionSummaryGraph({ entries }: { entries: JournalEntry[] }) {
  if (entries.length === 0) return null;

  // Count entries in each quadrant
  const quadrants = {
    excited: 0,  // High arousal, Positive valence
    calm: 0,     // Low arousal, Positive valence
    tense: 0,    // High arousal, Negative valence
    low: 0,      // Low arousal, Negative valence
  };

  // Calculate average position
  let avgValence = 0;
  let avgArousal = 0;

  entries.forEach((entry) => {
    const { valence, arousal } = entry.emotional_map;
    
    avgValence += valence;
    avgArousal += arousal;

    // Categorize into quadrant
    if (valence >= 0 && arousal >= 0) quadrants.excited++;
    else if (valence >= 0 && arousal < 0) quadrants.calm++;
    else if (valence < 0 && arousal >= 0) quadrants.tense++;
    else quadrants.low++;
  });

  avgValence /= entries.length;
  avgArousal /= entries.length;

  // Find dominant quadrant
  const dominantQuadrant = Object.entries(quadrants).reduce((a, b) => 
    b[1] > a[1] ? b : a
  );

  const horizontalPosition = Math.max(5, Math.min(95, ((avgValence + 10) / 20) * 100));
  const verticalPosition = Math.max(5, Math.min(95, 100 - ((avgArousal + 10) / 20) * 100));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-foreground/80">
            Emotional Center of Gravity
          </h3>
          <p className="text-xs text-muted-foreground">
            Based on {entries.length} entries
          </p>
        </div>
        <div className="text-xs text-muted-foreground bg-muted/50 px-2.5 py-1 rounded-full border border-border/50">
          Avg: V {avgValence.toFixed(1)} | A {avgArousal.toFixed(1)}
        </div>
      </div>

      {/* Graph */}
      <div className="relative w-full aspect-square bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl overflow-hidden border border-primary/10">
        {/* Quadrant Backgrounds with opacity based on frequency */}
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
          {/* Top-left: Tense */}
          <div 
            className="bg-orange-500/30 border-r border-b border-primary/10 transition-opacity duration-500"
            style={{ opacity: Math.max(0.1, quadrants.tense / entries.length) }}
          />
          {/* Top-right: Excited */}
          <div 
            className="bg-green-500/30 border-b border-primary/10 transition-opacity duration-500"
            style={{ opacity: Math.max(0.1, quadrants.excited / entries.length) }}
          />
          {/* Bottom-left: Low */}
          <div 
            className="bg-blue-500/30 border-r border-primary/10 transition-opacity duration-500"
            style={{ opacity: Math.max(0.1, quadrants.low / entries.length) }}
          />
          {/* Bottom-right: Calm */}
          <div 
            className="bg-purple-500/30 transition-opacity duration-500"
            style={{ opacity: Math.max(0.1, quadrants.calm / entries.length) }}
          />
        </div>

        {/* Center lines */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-primary/20" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-primary/20" />

        {/* Axes labels */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="absolute left-2 top-1/2 -translate-y-1/2 rotate-[-90deg] text-xs text-muted-foreground font-medium">
            Energy ↑
          </div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-muted-foreground font-medium">
            Positivity →
          </div>
        </div>

        {/* Average point */}
        <div
          className="absolute flex items-center justify-center transition-all duration-500"
          style={{
            left: `calc(${horizontalPosition}% - 12px)`,
            top: `calc(${verticalPosition}% - 12px)`,
          }}
        >
          {/* Outer glow ring */}
          <div className="absolute w-12 h-12 bg-primary rounded-full opacity-25 blur-lg animate-pulse" />
          {/* Main circle */}
          <div className="relative w-6 h-6 bg-primary rounded-full shadow-lg border-2 border-background" />
        </div>

        {/* Quadrant labels with counts */}
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 text-[10px] font-semibold pointer-events-none">
          <div className="flex items-start justify-start p-2 text-orange-700/70">
            Tense
            <span className="ml-1 text-orange-600/60 text-[9px]">
              {quadrants.tense}
            </span>
          </div>
          <div className="flex items-start justify-end p-2 text-green-700/70">
            Excited
            <span className="ml-1 text-green-600/60 text-[9px]">
              {quadrants.excited}
            </span>
          </div>
          <div className="flex items-end justify-start p-2 text-blue-700/70">
            Low
            <span className="ml-1 text-blue-600/60 text-[9px]">
              {quadrants.low}
            </span>
          </div>
          <div className="flex items-end justify-end p-2 text-purple-700/70">
            Calm
            <span className="ml-1 text-purple-600/60 text-[9px]">
              {quadrants.calm}
            </span>
          </div>
        </div>
      </div>

      {/* Dominant Quadrant Info */}
      <div className="bg-primary/5 rounded-lg p-3 border border-primary/10">
        <p className="text-xs text-muted-foreground mb-1">Most Time Spent</p>
        <p className="text-sm font-semibold text-foreground capitalize">
          {dominantQuadrant[0]} Zone • {Math.round((dominantQuadrant[1] / entries.length) * 100)}%
        </p>
      </div>
    </div>
  );
}

export default function Insights() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [timeRange, setTimeRange] = useState<"week" | "month" | "all">("week");

  useEffect(() => {
    async function fetchEntries() {
      const data = await getAllJournalEntries();
      const sorted = data.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      setEntries(sorted);
    }
    fetchEntries();
  }, []);

  // Filter entries based on time range
  const filteredEntries = useMemo(() => {
    const now = dayjs();
    switch (timeRange) {
      case "week":
        return entries.filter((e) =>
          dayjs(e.created_at).isAfter(now.subtract(7, "day"))
        );
      case "month":
        return entries.filter((e) =>
          dayjs(e.created_at).isAfter(now.subtract(30, "day"))
        );
      case "all":
      default:
        return entries;
    }
  }, [entries, timeRange]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (filteredEntries.length === 0) {
      return {
        totalEntries: 0,
        avgValence: 0,
        avgArousal: 0,
        mostCommonMood: "N/A",
        moodCount: 0,
        topLabel: "N/A",
        labelCount: 0,
        activeDays: 0,
        totalDays: timeRange === "week" ? 7 : timeRange === "month" ? 30 : 365,
      };
    }

    // Average emotional values
    const avgValence =
      filteredEntries.reduce((sum, e) => sum + e.emotional_map.valence, 0) /
      filteredEntries.length;
    const avgArousal =
      filteredEntries.reduce((sum, e) => sum + e.emotional_map.arousal, 0) /
      filteredEntries.length;

    // Most common mood
    const moodCounts: Record<string, number> = {};
    filteredEntries.forEach((e) => {
      moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
    });
    const mostCommonMood = Object.entries(moodCounts).sort(
      ([, a], [, b]) => b - a
    )[0];

    // Most common label
    const labelCounts: Record<string, number> = {};
    filteredEntries.forEach((e) => {
      e.labels.forEach((label) => {
        labelCounts[label] = (labelCounts[label] || 0) + 1;
      });
    });
    const topLabel = Object.entries(labelCounts).sort(
      ([, a], [, b]) => b - a
    )[0];

    // Active days
    const uniqueDates = new Set(
      filteredEntries.map((e) => dayjs(e.created_at).format("YYYY-MM-DD"))
    );

    return {
      totalEntries: filteredEntries.length,
      avgValence: avgValence.toFixed(2),
      avgArousal: avgArousal.toFixed(2),
      mostCommonMood: mostCommonMood?.[0] || "N/A",
      moodCount: mostCommonMood?.[1] || 0,
      topLabel: topLabel?.[0] || "N/A",
      labelCount: topLabel?.[1] || 0,
      activeDays: uniqueDates.size,
      totalDays: timeRange === "week" ? 7 : timeRange === "month" ? 30 : 365,
    };
  }, [filteredEntries, timeRange]);

  // Prepare chart data - emotional journey over time
  const emotionalJourneyData = useMemo(() => {
    return filteredEntries.map((entry) => ({
      date: dayjs(entry.created_at).format("MMM DD"),
      valence: entry.emotional_map.valence,
      arousal: entry.emotional_map.arousal,
      mood: entry.mood,
      fullDate: entry.created_at,
    }));
  }, [filteredEntries]);

  // Mood distribution (for bar chart style visualization)
  const moodDistribution = useMemo(() => {
    const moodCounts: Record<string, number> = {};
    filteredEntries.forEach((e) => {
      moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
    });

    return Object.entries(moodCounts)
      .map(([mood, count]) => ({
        mood,
        count,
        percentage: ((count / filteredEntries.length) * 100).toFixed(0),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // Top 5 moods
  }, [filteredEntries]);

  const getMoodColor = (mood: string) => {
    const colors: Record<string, string> = {
      grateful: "hsl(var(--gratitude))",
      calm: "hsl(var(--calm))",
      hopeful: "hsl(var(--mint))",
      anxious: "hsl(var(--concern))",
      excited: "hsl(var(--growth))",
    };
    return colors[mood.toLowerCase()] || "hsl(var(--primary))";
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold mb-2 text-foreground">
            Your Insights
          </h1>
          <p className="text-lg text-muted-foreground">
            Track your emotional journey and personal growth.
          </p>
        </div>

        <Tabs
          defaultValue="week"
          className="w-full"
          onValueChange={(v) => setTimeRange(v as "week" | "month" | "all")}
        >
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-primary/10">
            <TabsTrigger value="week">This Week</TabsTrigger>
            <TabsTrigger value="month">This Month</TabsTrigger>
            <TabsTrigger value="all">All Time</TabsTrigger>
          </TabsList>

          <TabsContent value={timeRange} className="space-y-8">
            {filteredEntries.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground text-lg">
                  No journal entries found for this time period.
                </p>
                <p className="text-muted-foreground text-sm mt-2">
                  Start journaling to see your insights!
                </p>
              </Card>
            ) : (
              <>
                {/* Emotional Journey Line Chart */}
                <Card className="p-6 shadow-[var(--shadow-card)] animate-scale-in">
                  <h2 className="text-xl font-semibold mb-4 text-foreground">
                    Emotional Journey
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={emotionalJourneyData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        stroke="hsl(var(--muted-foreground))"
                      />
                      <YAxis
                        domain={[-10, 10]}
                        tick={{ fontSize: 12 }}
                        stroke="hsl(var(--muted-foreground))"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="valence"
                        stroke="hsl(var(--primary))"
                        strokeWidth={3}
                        dot={{ fill: "hsl(var(--primary))", r: 4 }}
                        name="Valence (Positivity)"
                      />
                      <Line
                        type="monotone"
                        dataKey="arousal"
                        stroke="hsl(var(--secondary))"
                        strokeWidth={3}
                        dot={{ fill: "hsl(var(--secondary))", r: 4 }}
                        name="Arousal (Energy)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>

                {/* Key Insights */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card
                    className="p-6 shadow-[var(--shadow-card)] animate-scale-in"
                    style={{ animationDelay: "0.1s" }}
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-[hsl(var(--gratitude))] to-[hsl(145_63%_60%)]">
                        <Heart className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Most Common Mood
                        </p>
                        <p className="text-2xl font-bold text-foreground">
                          {stats.mostCommonMood}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Appeared in {stats.moodCount} of {stats.totalEntries}{" "}
                      entries
                    </p>
                  </Card>

                  <Card
                    className="p-6 shadow-[var(--shadow-card)] animate-scale-in"
                    style={{ animationDelay: "0.2s" }}
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-[hsl(var(--growth))] to-[hsl(254_95%_55%)]">
                        <TrendingUp className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Top Theme
                        </p>
                        <p className="text-2xl font-bold text-foreground">
                          {stats.topLabel}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Mentioned {stats.labelCount} times
                    </p>
                  </Card>

                  <Card
                    className="p-6 shadow-[var(--shadow-card)] animate-scale-in"
                    style={{ animationDelay: "0.3s" }}
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-[hsl(var(--calm))] to-[hsl(210_100%_65%)]">
                        <Calendar className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Active Days
                        </p>
                        <p className="text-2xl font-bold text-foreground">
                          {stats.activeDays}/{stats.totalDays}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {((stats.activeDays / stats.totalDays) * 100).toFixed(0)}%
                      consistency
                    </p>
                  </Card>
                </div>

                {/* Emotional Patterns Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Emotional Center of Gravity */}
                  <Card
                    className="p-6 shadow-[var(--shadow-card)] animate-scale-in"
                    style={{ animationDelay: "0.4s" }}
                  >
                    <EmotionSummaryGraph entries={filteredEntries} />
                  </Card>

                  {/* Recent Individual Entries */}
                  {/* <Card
                    className="lg:col-span-2 p-6 shadow-[var(--shadow-card)] animate-scale-in"
                    style={{ animationDelay: "0.45s" }}
                  >
                    <h2 className="text-xl font-semibold mb-4 text-foreground">
                      Recent Emotional Patterns
                    </h2>
                    <p className="text-sm text-muted-foreground mb-6">
                      Your emotional landscape across recent entries
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredEntries.slice(0, 6).map((entry, idx) => (
                        <div
                          key={entry.id || idx}
                          className="animate-scale-in"
                          style={{ animationDelay: `${idx * 0.05}s` }}
                        >
                          <EmotionGraph
                            emotionalMap={entry.emotional_map}
                            mood={entry.mood}
                          />
                          <p className="text-xs text-muted-foreground mt-2 text-center">
                            {dayjs(entry.created_at).format("MMM DD, YYYY")}
                          </p>
                        </div>
                      ))}
                    </div>
                    {filteredEntries.length > 6 && (
                      <p className="text-sm text-muted-foreground text-center mt-4">
                        Showing 6 most recent of {filteredEntries.length} entries
                      </p>
                    )}
                  </Card> */}
                </div>

                {/* Mood Distribution */}
                <Card
                  className="p-6 shadow-[var(--shadow-card)] animate-scale-in"
                  style={{ animationDelay: "0.5s" }}
                >
                  <h2 className="text-xl font-semibold mb-6 text-foreground">
                    Top Moods
                  </h2>
                  <div className="space-y-4">
                    {moodDistribution.map((item, index) => (
                      <div key={index}>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="font-medium text-foreground capitalize">
                            {item.mood}
                          </span>
                          <span className="text-muted-foreground">
                            {item.percentage}% ({item.count} entries)
                          </span>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full transition-all duration-500"
                            style={{
                              width: `${item.percentage}%`,
                              backgroundColor: getMoodColor(item.mood),
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Growth Stats */}
                <Card
                  className="p-6 shadow-[var(--shadow-card)] animate-scale-in"
                  style={{ animationDelay: "0.6s" }}
                >
                  <h2 className="text-xl font-semibold mb-6 text-foreground">
                    Your Growth
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-[hsl(var(--primary))] mb-1">
                        {stats.totalEntries}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Total Entries
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-[hsl(var(--secondary))] mb-1">
                        {stats.activeDays}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Active Days
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-[hsl(var(--accent))] mb-1">
                        {stats.avgValence}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Avg. Positivity
                      </p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-[hsl(var(--calm))] mb-1">
                        {stats.avgArousal}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Avg. Energy
                      </p>
                    </div>
                  </div>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}