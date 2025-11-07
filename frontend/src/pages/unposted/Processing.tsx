import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mic, Brain, TrendingUp, Shield } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const processingSteps = [
  // {
  //   icon: Mic,
  //   title: "Transcription",
  //   description: "Converting speech to text with high accuracy.",
  // },
  {
    icon: Brain,
    title: "Analysis",
    description: "Understanding emotions and key themes.",
  },
  {
    icon: TrendingUp,
    title: "Insights",
    description: "Generating personalized reflections.",
  },
];

export default function Processing() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => navigate("/reflection"), 1000);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [navigate]);

  return (
    <div className="max-w-4xl mx-auto mb-4 p-8">
      {/* Header */}
      <div className="text-center mb-12 animate-slide-in">
        <h1 className="text-4xl font-bold mb-3">Processing Your Reflection</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Our AI is carefully analyzing your words, tone, and emotions to create
          meaningful insights just for you.
        </p>
      </div>

      <div className="space-y-8">
        {/* Progress Indicator */}
        <Card className="border border-border/50 bg-white dark:bg-card shadow-sm animate-slide-in">
          <CardContent className="pt-8 pb-8">
            <div className="flex flex-col items-center gap-6">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="hsl(var(--border))"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="hsl(var(--primary))"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 56}`}
                    strokeDashoffset={`${
                      2 * Math.PI * 56 * (1 - progress / 100)
                    }`}
                    className="transition-all duration-300 ease-in-out"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold">
                    {Math.round(progress)}%
                  </span>
                </div>
              </div>
              <div className="w-full max-w-md">
                <Progress value={progress} className="h-2" />
              </div>
              <p className="text-muted-foreground">Processing...</p>
            </div>
          </CardContent>
        </Card>

        {/* Steps */}
        <div className="grid md:grid-cols-2 gap-6">
          {processingSteps.map((step, index) => {
            const isActive =
              progress >= index * 33 && progress < (index + 1) * 33;
            const isCompleted = progress >= (index + 1) * 33;

            return (
              <Card
                key={step.title}
                className={`border border-border/50 bg-white dark:bg-card shadow-md transition-all duration-500 
                  ${
                    isActive
                      ? "bg-gradient-to-br from-primary/10 via-primary/5 to-white"
                      : ""
                  }
                  ${isCompleted ? "ring-2 ring-primary/50" : ""}`}
              >
                <CardContent className="pt-6 pb-6">
                  <div className="flex flex-col items-center text-center gap-4">
                    <div
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                        isCompleted || isActive
                          ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-md"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <step.icon className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">{step.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Privacy Note */}
        <div className="text-center text-sm text-muted-foreground">
          🔒 End-to-end encrypted • Processed locally • Never stored in the
          cloud
        </div>
      </div>
    </div>
  );
}
