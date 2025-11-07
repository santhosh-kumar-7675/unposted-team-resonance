import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Clock, Tag, List, CalendarDays } from "lucide-react";
import dayjs from "dayjs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import JournalEntryCard from "@/components/JournalEntryCard";
import { getAllJournalEntries } from "@/services/journalServices";
import type { JournalEntry } from "@/db/dexieDB";
import { getEmotionStyle } from "@/utils/emotionalStyleUtil";
import { ViewMultiJournalEntriesDialog } from "@/components/ViewMultiJournalEntriesDialog";
import { ViewJournalEntryDialog } from "@/components/ViewJournalEntryDialog";

export default function History() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [currentMonth, setCurrentMonth] = useState(dayjs());
  const [entries, setEntries] = useState<JournalEntry[] | []>([]);
  const [selectedEntries, setSelectedEntries] = useState<JournalEntry[]>([]);
  const [isMultiDialogOpen, setIsMultiDialogOpen] = useState(false);
  const [isSingleDialogOpen, setIsSingleDialogOpen] = useState(false);

  const monthEntries = entries.filter((entry) =>
    dayjs(entry.created_at).isSame(currentMonth, "month")
  );

  function handleDayClick(entries: JournalEntry[]) {
    if (entries.length === 1) {
      setSelectedEntries(entries);
      setIsSingleDialogOpen(true);

    } else if (entries.length > 1) {
      setSelectedEntries(entries);
      setIsMultiDialogOpen(true);
    }
  }
  const entriesByDate = monthEntries.reduce((acc, entry) => {
    const dateKey = dayjs(entry.created_at).format("YYYY-MM-DD");
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(entry);
    return acc;
  }, {} as Record<string, JournalEntry[]>);

  const daysInMonth = currentMonth.daysInMonth();
  const startDay = currentMonth.startOf("month").day(); // 0 = Sunday

  useEffect(() => {
    async function fetchEntries() {
      const data = await getAllJournalEntries();
      // Optionally sort by date
      const sorted = data.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setEntries(sorted);
    }
    fetchEntries();
  }, []);

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in">
          <div className="text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold mb-2 text-foreground">
              Your Journey
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground">
              All your reflections in one place.
            </p>
          </div>

          {/* Toggle View Button */}
          <Button
            variant="outline"
            onClick={() =>
              setViewMode((prev) => (prev === "list" ? "calendar" : "list"))
            }
            className="flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            {viewMode === "list" ? (
              <>
                <CalendarDays className="h-4 w-4" />
                Calendar View
              </>
            ) : (
              <>
                <List className="h-4 w-4" />
                List View
              </>
            )}
          </Button>
        </div>


        {/* === LIST VIEW === */}
        {viewMode === "list" && (
          <Card className="p-6 shadow-lg animate-fade-in">
            {/* Search Bar */}
            {/* <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search your reflections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div> */}

            {/* Time Filter Tabs */}
            <Tabs defaultValue="all" className="w-full mb-6">
              <TabsList className="grid w-full grid-cols-3 bg-primary/10 rounded-lg">
                <TabsTrigger value="all">All Time</TabsTrigger>
                <TabsTrigger value="week">This Week</TabsTrigger>
                <TabsTrigger value="month">This Month</TabsTrigger>
              </TabsList>

              {/* === All Time === */}
              <TabsContent value="all" className="mt-6 space-y-4">
                {entries.map((entry, index) => (
                  <JournalEntryCard
                    key={entry.id}
                    entry={entry}
                    index={index}
                  />
                ))}
              </TabsContent>

              {/* === This Week === */}
              <TabsContent value="week" className="mt-6 space-y-4">
                {entries
                  .filter((entry) =>
                    dayjs(entry.created_at).isAfter(dayjs().subtract(7, "day"))
                  )
                  .map((entry, index) => (
                    <JournalEntryCard
                      key={entry.id}
                      entry={entry}
                      index={index}
                    />
                  ))}
                {entries.filter((e) =>
                  dayjs(e.created_at).isAfter(dayjs().subtract(7, "day"))
                ).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No reflections from the last 7 days.
                    </div>
                  )}
              </TabsContent>

              {/* === This Month === */}
              <TabsContent value="month" className="mt-6 space-y-4">
                {entries
                  .filter((entry) =>
                    dayjs(entry.created_at).isSame(dayjs(), "month")
                  )
                  .map((entry, index) => (
                    <JournalEntryCard
                      key={entry.id}
                      entry={entry}
                      index={index}
                    />
                  ))}
                {entries.filter((e) =>
                  dayjs(e.created_at).isSame(dayjs(), "month")
                ).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No reflections recorded this month.
                    </div>
                  )}
              </TabsContent>
            </Tabs>
          </Card>
        )}

        {/* === CALENDAR VIEW === */}
        {viewMode === "calendar" && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <Button
                variant="ghost"
                onClick={() =>
                  setCurrentMonth(currentMonth.subtract(1, "month"))
                }
              >
                ← Prev
              </Button>
              <h2 className="text-2xl font-semibold text-foreground">
                {currentMonth.format("MMMM YYYY")}
              </h2>
              <Button
                variant="ghost"
                onClick={() => setCurrentMonth(currentMonth.add(1, "month"))}
              >
                Next →
              </Button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2 text-center">
              {/* Weekday headers */}
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="font-semibold text-muted-foreground text-sm">
                  {d}
                </div>
              ))}

              {/* Empty placeholders for offset */}
              {Array.from({ length: startDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}

              {/* Calendar days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const date = currentMonth.date(day);
                const dateKey = date.format("YYYY-MM-DD");
                const entries = entriesByDate[dateKey] ?? [];

                const latestEntry = entries.length
                  ? [...entries].sort(
                    (a, b) => dayjs(b.created_at).valueOf() - dayjs(a.created_at).valueOf()
                  )[0]
                  : null;

                const { emoji, color } = getEmotionStyle(latestEntry?.emotional_map);

                return (
                  <Card
                    key={day}
                    className={`relative p-3 min-h-[100px] flex flex-col items-center justify-center border transition-all hover:shadow-sm ${entries.length ? `${color} cursor-pointer` : "bg-muted/40"
                      }`}
                    onClick={() => handleDayClick(entries)}
                  >
                    {/* Date */}
                    <span
                      className={`font-semibold absolute top-2 left-2 text-sm ${dayjs().isSame(date, "day") ? "text-primary" : "text-foreground"
                        }`}
                    >
                      {day}
                    </span>

                    {/* Entry count badge */}
                    {entries.length > 1 && (
                      <div className="absolute top-2 right-2 bg-primary/70 text-primary-foreground text-[10px] px-1.5 py-0.5 rounded-full font-semibold shadow-sm">
                        {entries.length}
                      </div>
                    )}

                    {/* Mood display */}
                    {latestEntry && (
                      <div className="flex flex-col items-center mt-5 space-y-1">
                        <span className="text-2xl">{emoji}</span>
                        <p className="text-xs text-muted-foreground text-center w-20 truncate">
                          {latestEntry.mood}
                        </p>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <ViewMultiJournalEntriesDialog
        entries={selectedEntries}
        open={isMultiDialogOpen}
        onOpenChange={setIsMultiDialogOpen}
      />
      <ViewJournalEntryDialog
        entry={entries[0]}
        open={isSingleDialogOpen}
        onOpenChange={setIsSingleDialogOpen}
      />
    </div>
  );
}
