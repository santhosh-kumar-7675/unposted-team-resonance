import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const EmotionMap = () => {
  const navigate = useNavigate();
  const [showWords, setShowWords] = useState(false);

  // Position: 60% positive, 40% calm (calm-positive quadrant)
  const emotionX = 60;
  const emotionY = 40;

  const emotionWords = ["peaceful", "content", "grateful", "grounded"];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold">Emotional Insights</h1>
        </div>

        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardContent className="p-6">
            <div className="relative w-full aspect-square">
              {/* Axes */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-px bg-border" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-px h-full bg-border" />
              </div>

              {/* Labels */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">
                Energized
              </div>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">
                Calm
              </div>
              <div className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                Negative
              </div>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                Positive
              </div>

              {/* Emotion dot */}
              <div
                className="absolute w-4 h-4 -ml-2 -mt-2 rounded-full bg-primary animate-pulse-glow transition-all duration-500"
                style={{
                  left: `${emotionX}%`,
                  top: `${100 - emotionY}%`,
                }}
              />

              {/* Emotion words overlay */}
              {showWords && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex flex-wrap gap-2 justify-center animate-fade-in">
                    {emotionWords.map((word) => (
                      <span
                        key={word}
                        className="px-3 py-1 rounded-full bg-primary/20 text-primary text-sm"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 text-center space-y-4">
              <p className="text-foreground">
                Detected mood: <span className="text-primary font-medium">Calm and content</span> 🌿
              </p>
              <Button
                variant="outline"
                onClick={() => setShowWords(!showWords)}
                className="w-full"
              >
                {showWords ? "Hide" : "Show"} Sentiment Words
              </Button>
            </div>
          </CardContent>
        </Card>

        <Button
          onClick={() => navigate("/prompt")}
          className="w-full"
          size="lg"
        >
          Next Prompt
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </div>
  );
};

export default EmotionMap;
