import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Tag } from "lucide-react";
import dayjs from "dayjs";
import { Button } from "@/components/ui/button";
import type { JournalEntry } from "@/db/dexieDB";
import { getEmotionStyle } from "@/utils/emotionalStyleUtil";
import { useState } from "react";
import { ViewJournalEntryDialog } from "./ViewJournalEntryDialog";

interface Props {
  entry: JournalEntry;
  index: number;
}

export default function JournalEntryCard({ entry, index }: Props) {
  const { emoji, color } = getEmotionStyle(entry.emotional_map);
  const [open, setOpen] = useState(false);

  return (
    <Card
      key={entry.id}
      className="p-6 hover:shadow-lg transition-shadow cursor-pointer animate-fade-in"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-4xl">{emoji}</div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold mb-2 text-foreground">
            {entry.conversation_starter}
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {dayjs(entry.created_at).format("MMM D, YYYY")}
            </span>
            <span>•</span>
            {/* <span>{entry?.duration }</span> */}
            <Badge className={`${color} border-none`}>{entry.mood}</Badge>
          </div>

          {entry.labels?.length > 0 && (
            <div className="flex items-center gap-2 mt-3">
              <Tag className="h-4 w-4 text-muted-foreground" />
              {entry.labels.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
        <Button variant="outline" onClick={() => setOpen(true)}>
          View
        </Button>
      </div>
      <ViewJournalEntryDialog
        entry={entry}
        open={open}
        onOpenChange={setOpen}
      />
    </Card>
  );
}
