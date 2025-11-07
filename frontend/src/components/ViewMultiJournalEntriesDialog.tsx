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

export function ViewMultiJournalEntriesDialog({
    entries,
    open,
    onOpenChange,
}: {
    entries: JournalEntry[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const sortedEntries = [...entries].sort(
        (a, b) => dayjs(b?.created_at).valueOf() - dayjs(a?.created_at).valueOf()
    );

    const dateLabel = dayjs(sortedEntries[0]?.created_at).format("dddd, MMM D YYYY");

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden p-0 rounded-lg flex flex-col">
                {/* Sticky header */}
                <DialogHeader className="flex-shrink-0 bg-background/80 backdrop-blur-md border-b p-6">
                    <DialogTitle className="text-xl font-semibold">
                        <span className="text-foreground">Entries from {dateLabel}</span>
                    </DialogTitle>
                    <p className="text-sm text-muted-foreground">
                        Showing {entries.length} reflections
                    </p>
                </DialogHeader>

                {/* Scrollable content */}
                <div
                    className="overflow-y-auto flex-1 p-6 space-y-6 min-h-0"
                    style={{ scrollbarWidth: "thin" }}
                >
                    {sortedEntries.map((entry, idx) => {
                        const { emoji, color } = getEmotionStyle(entry.emotional_map);
                        const audioUrl = getAudioUrl(entry?.audio_blob)
                        return (
                            <Card
                                key={entry.created_at + idx}
                                className={`p-5 border rounded-md shadow-sm hover:shadow-md transition duration-300 ${color.replace(/hover:[^\s]+/g, "")}`}
                            >
                                {/* Entry header */}
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <span className="text-3xl">{emoji}</span>
                                        <div>
                                            <h3 className="text-lg font-semibold capitalize">
                                                {entry.conversation_starter}
                                            </h3>
                                            <p className="text-xs text-muted-foreground">
                                                {dayjs(entry.created_at).format("hh:mm A")}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge className={`${color} border-none`}>{entry.mood}</Badge>
                                </div>

                                {/* Labels */}
                                {entry.labels?.length > 0 && (
                                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                                        <Tag className="h-4 w-4 text-muted-foreground" />
                                        {entry.labels.map((tag) => (
                                            <Badge key={tag} variant="outline" className="text-xs">
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                )}

                                {/* 🎧 Audio player */}
                                {audioUrl && (
                                //   <Card
                                //     className="p-4 bg-background shadow-[var(--shadow-card)] animate-scale-in"
                                //     style={{ animationDelay: "0.05s" }}
                                //   >
                                //     <p className="text-sm font-medium text-foreground/80 mb-2">
                                //       Audio Recording:
                                //     </p>
                                    <audio
                                      controls
                                      src={audioUrl}
                                      className="w-full"
                                      preload="metadata"
                                    />
                                //   </Card>
                                )}
                                {/* Transcript */}
                                {entry.transcript && (
                                    <div className="bg-primary/5 p-3 rounded-md mb-3">
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {entry.transcript}
                                        </p>
                                    </div>
                                )}

                                {/* Key Points */}
                                {entry.key_points?.length ? (
                                    <div className="mb-3">
                                        <p className="text-sm font-medium text-foreground/80 mb-2">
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
                                    </div>
                                ) : null}

                                {/* Emotional Graph */}
                                <div className="mt-4">
                                    <EmotionGraph
                                        emotionalMap={entry.emotional_map}
                                        mood={entry.mood}
                                    />
                                </div>
                            </Card>
                        );
                    })}
                </div>
            </DialogContent>
        </Dialog>
    );
}
