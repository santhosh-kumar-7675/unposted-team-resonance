import { useNavigate } from "react-router-dom";
import { Trash2, Download, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

const Prompt = () => {
  const navigate = useNavigate();
  const streak = 3;

  const handleDelete = () => {
    toast.success("Entry deleted successfully");
    navigate("/");
  };

  const handleExport = () => {
    toast.success("Summary exported");
  };

  const handleReminder = () => {
    toast.success("Reminder set for tomorrow");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-between p-6 animate-fade-in">
      <div className="w-full max-w-md space-y-6 flex-1 flex flex-col justify-center">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-semibold">Your Next Reflection</h1>
        </div>

        <Card className="border-border/50 bg-card/50 backdrop-blur">
          <CardContent className="p-6 space-y-6">
            <p className="text-lg text-foreground/90 leading-relaxed">
              "Tomorrow, maybe reflect on what helped you stay grounded today."
            </p>

            <div className="pt-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground mb-3">
                Keep your streak alive 🌙
              </p>
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  {[...Array(7)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full ${
                        i < streak ? "bg-primary" : "bg-muted"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-primary">
                  {streak}-day streak
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Button
            onClick={() => navigate("/")}
            className="w-full"
            size="lg"
          >
            Start New Entry
          </Button>
          <Button
            onClick={handleReminder}
            variant="outline"
            className="w-full"
            size="lg"
          >
            <Bell className="w-4 h-4 mr-2" />
            Set Reminder
          </Button>
        </div>
      </div>

      <footer className="w-full max-w-md space-y-4 pb-4">
        <div className="flex gap-3">
          <Button
            onClick={handleDelete}
            variant="destructive"
            className="flex-1"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Entry
          </Button>
          <Button
            onClick={handleExport}
            variant="outline"
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
        <p className="text-xs text-center text-muted-foreground">
          Private by default · Local storage only
        </p>
      </footer>
    </div>
  );
};

export default Prompt;
