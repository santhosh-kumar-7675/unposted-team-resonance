import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Phone, MessageCircle, Book, Wind, Brain, Activity, Anchor } from "lucide-react";

const mindfulnessTools = [
  { icon: Wind, title: "Breathing Exercise", color: "bg-blue-100" },
  { icon: Brain, title: "Meditation Guide", color: "bg-purple-100" },
  { icon: Activity, title: "Body Scan", color: "bg-green-100" },
  { icon: Anchor, title: "Grounding Technique", color: "bg-amber-100" },
];

const resources = [
  { title: "Understanding Emotions", color: "gradient-primary" },
  { title: "Building Resilience", color: "gradient-accent" },
  { title: "Self-Care Guide", color: "gradient-mint" },
];

export default function Support() {
  return (
    <div className="flex-1 p-8">
      <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
        <h1 className="text-4xl font-bold text-foreground">Guided Prompts & Support</h1>

        {/* Wellness Check */}
        <Card className="shadow-soft border-2 border-secondary/50">
          <CardContent className="p-8">
            <div className="flex items-start gap-6">
              <div className="p-4 rounded-2xl bg-secondary/20">
                <Heart className="w-8 h-8 text-secondary" />
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h2 className="text-2xl font-semibold text-foreground mb-2">
                    How are you feeling today?
                  </h2>
                  <p className="text-muted-foreground">
                    Take a quick wellness check to better understand your emotional state.
                  </p>
                </div>
                <Button className="rounded-full gradient-mint text-foreground shadow-soft">
                  Take Wellness Check
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Crisis Support */}
        <Card className="shadow-soft border-2 border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">Crisis Support</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              If you're in crisis or need immediate support, please reach out to these resources:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card className="bg-destructive/10 border-destructive/20">
                <CardContent className="p-4 flex items-center gap-3">
                  <Phone className="w-6 h-6 text-destructive" />
                  <div>
                    <p className="font-semibold text-foreground">Crisis Hotline</p>
                    <Button variant="link" className="p-0 h-auto text-destructive">
                      Call Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-destructive/10 border-destructive/20">
                <CardContent className="p-4 flex items-center gap-3">
                  <MessageCircle className="w-6 h-6 text-destructive" />
                  <div>
                    <p className="font-semibold text-foreground">Crisis Text Line</p>
                    <Button variant="link" className="p-0 h-auto text-destructive">
                      Text Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Mental Health Resources */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">Mental Health Resources</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {resources.map((resource, index) => (
              <Card
                key={index}
                className="shadow-soft hover:scale-105 transition-transform cursor-pointer"
              >
                <CardContent className="p-6 space-y-3">
                  <div className={`h-3 w-16 rounded-full ${resource.color}`} />
                  <h3 className="font-semibold text-foreground">{resource.title}</h3>
                  <Button variant="link" className="p-0 h-auto text-primary">
                    Learn More →
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Mindfulness & Coping */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">Mindfulness & Coping Tools</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {mindfulnessTools.map((tool, index) => (
              <Card
                key={index}
                className={`${tool.color} border-0 shadow-soft hover:scale-105 transition-transform cursor-pointer`}
              >
                <CardContent className="p-6 flex flex-col items-center text-center space-y-3">
                  <tool.icon className="w-8 h-8 text-foreground" />
                  <p className="text-sm font-medium text-foreground">{tool.title}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Contact Support */}
        <div className="flex justify-center pt-4">
          <Button
            variant="outline"
            size="lg"
            className="rounded-full hover:bg-accent hover:text-white transition-colors"
          >
            <Book className="mr-2 w-5 h-5" />
            Contact Support
          </Button>
        </div>
      </div>
    </div>
  );
}
