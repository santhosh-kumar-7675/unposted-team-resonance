import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mic, Pause, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Record = () => {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timer, setTimer] = useState(0);
  const [category, setCategory] = useState("random");

  useEffect(() => {
    let interval: number;
    if (isRecording && !isPaused) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, isPaused]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleRecord = () => {
    if (!isRecording) {
      setIsRecording(true);
      setTimer(0);
    }
  };

  const handleStop = () => {
    setIsRecording(false);
    setIsPaused(false);
    navigate("/processing");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-between p-6 animate-fade-in">
      <header className="w-full max-w-md pt-4">
        <h1 className="text-2xl font-semibold text-center">Unposted 🎧</h1>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <p className="text-muted-foreground">
            {isRecording
              ? "Recording your reflection..."
              : "Tap to begin your reflection (60–90 sec)"}
          </p>
          {isRecording && (
            <p className="text-3xl font-mono text-primary">{formatTime(timer)}</p>
          )}
        </div>

        <div className="relative">
          <button
            onClick={handleRecord}
            disabled={isRecording}
            className={`w-32 h-32 rounded-full bg-primary flex items-center justify-center transition-all ${
              isRecording ? "animate-pulse-glow" : "hover:scale-105"
            }`}
          >
            <Mic className="w-16 h-16 text-primary-foreground" />
          </button>

          {isRecording && (
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-2">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 h-8 bg-accent rounded-full animate-wave"
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
          )}
        </div>

        {isRecording && (
          <div className="flex gap-4 animate-fade-in">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => setIsPaused(!isPaused)}
            >
              <Pause className="w-5 h-5 mr-2" />
              {isPaused ? "Resume" : "Pause"}
            </Button>
            <Button variant="destructive" size="lg" onClick={handleStop}>
              <Square className="w-5 h-5 mr-2" />
              Stop
            </Button>
          </div>
        )}

        <p className="text-sm text-muted-foreground text-center">
          Private by default · Stored locally
        </p>
      </main>

      <footer className="w-full max-w-md pb-4">
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select conversation starter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="work">Work</SelectItem>
            <SelectItem value="relationships">Relationships</SelectItem>
            <SelectItem value="self">Self</SelectItem>
            <SelectItem value="random">Random</SelectItem>
          </SelectContent>
        </Select>
      </footer>
    </div>
  );
};

export default Record;
