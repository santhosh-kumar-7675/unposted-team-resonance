import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import dayjs from "dayjs";
import { getEmotionStyle } from "@/utils/emotionalStyleUtil";
import type { JournalEntry } from "@/db/dexieDB";
import { Tag } from "lucide-react";
import { Badge } from "./ui/badge";
import { EmotionGraph } from "./EmotionGraph";
import { Card } from "./ui/card";
import { getAudioUrl } from "@/utils/audioUrlUtil";

export function ViewJournalEntryDialog({
  entry,
  open,
  onOpenChange,
}: {
  entry: JournalEntry;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!entry) return;
  const audioUrl = getAudioUrl(entry?.audio_blob);
  const { emoji, color } = getEmotionStyle(entry.emotional_map);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-hidden p-0 rounded-lg flex flex-col">
        {/* Sticky header */}
        <DialogHeader className="flex-shrink-0 bg-background/80 backdrop-blur-md border-b p-6">
          <DialogTitle className="flex items-center gap-2 text-xl font-semibold">
            <span className="text-3xl">{emoji}</span>
            <span className="capitalize">{entry?.conversation_starter}</span>
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            {dayjs(entry.created_at).format("dddd, MMM D YYYY")}
          </p>
          <Badge className={`${color} border-none`}>{entry.mood}</Badge>

          {entry.labels?.length > 0 && (
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <Tag className="h-4 w-4 text-muted-foreground" />
              {entry.labels.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </DialogHeader>

        {/* Scrollable content */}
        <div
          className="overflow-y-auto flex-1 p-6 space-y-6 min-h-0"
          style={{ scrollbarWidth: "thin" }}
        >
          {/* 🎧 Audio player */}
          {audioUrl && (
            <Card
              className="p-4 bg-background shadow-[var(--shadow-card)] animate-scale-in"
              style={{ animationDelay: "0.05s" }}
            >
              <p className="text-sm font-medium text-foreground/80 mb-2">
                Audio Recording:
              </p>
              <audio
                controls
                src={audioUrl}
                className="w-full"
                preload="metadata"
              />
            </Card>
          )}

          {entry.transcript && (
            <Card
              className="p-6  bg-primary/10 shadow-[var(--shadow-card)] animate-scale-in"
              style={{ animationDelay: "0.1s" }}
            >
              <p className="text-sm font-medium text-foreground/80">
                Transcript:
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {entry.transcript}
              </p>
            </Card>
          )}

          {entry.key_points?.length ? (
            <Card
              className="p-6 shadow-[var(--shadow-card)] animate-scale-in"
              style={{ animationDelay: "0.1s" }}
            >
              <p className="text-sm font-medium text-foreground/80">
                Key Points:
              </p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {entry.key_points.map((point, i) => (
                  <li
                    key={i}
                    className="flex items-center rounded-md p-2 hover:bg-primary/10 transition"
                  >
                    <div className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-primary/20 text-primary-foreground font-semibold text-xs mt-0.5">
                      {i + 1}
                    </div>

                    <p className="ml-2 leading-snug">{point}</p>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}


          <Card
            className="p-4 shadow-[var(--shadow-card)] animate-scale-in"
            style={{ animationDelay: "0.1s" }}
          >
            <EmotionGraph emotionalMap={entry.emotional_map} mood={entry.mood} />
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
