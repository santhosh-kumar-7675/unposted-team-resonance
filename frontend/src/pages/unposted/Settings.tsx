import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Shield,
  Download,
  Upload,
  Trash2,
  Calendar as CalendarIcon,
} from "lucide-react";
import { exportEncryptedHtml } from "@/utils/exportEncryptedHtml";
import { ThemeToggle } from "@/components/ToggleTheme";

export default function Settings() {
  async function exportBackup() {
    exportEncryptedHtml();
  }
  return (
    <div className="flex-1 p-8">
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        <h1 className="text-4xl font-bold text-foreground">Settings</h1>

        {/* Data Privacy */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Data Privacy
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/50">
              <div>
                <p className="font-medium text-foreground">Process Locally</p>
                <p className="text-sm text-muted-foreground">
                  All processing happens on your device
                </p>
              </div>
              <Switch defaultChecked />
            </div> */}

            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/50">
              <div>
                <p className="font-medium text-foreground">
                  Private by Default
                </p>
                <p className="text-sm text-muted-foreground">
                  Reflections never sync to cloud
                </p>
              </div>
              <Switch defaultChecked disabled />
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/50">
              <div>
                <p className="font-medium text-foreground">
                  Theme
                </p>
                <p className="text-sm text-muted-foreground">
                  Toggle between dark and like theme mode
                </p>
              </div>
              <ThemeToggle />
            </div>

            <div className="pt-4 border-t border-border">
              <Button variant="destructive" className="rounded-full">
                <Trash2 className="mr-2 w-4 h-4" />
                Delete All Entries
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Export & Backup */}
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle>Export & Backup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => exportBackup()}
              variant="outline"
              className="w-full justify-start rounded-2xl"
              size="lg"
            >
              <Download className="mr-3 w-5 h-5" />
              Export Encrypted HTML
            </Button>
            {/* <Button
              variant="outline"
              className="w-full justify-start rounded-2xl"
              size="lg"
            >
              <Upload className="mr-3 w-5 h-5" />
              Backup Locally
            </Button> */}
          </CardContent>
        </Card>

        {/* Habit Tools */}
        {/* <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-accent" />
              Habit Tools
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-8">
              <div className="grid grid-cols-7 gap-4 mb-4">
                {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
                  <div
                    key={i}
                    className="text-center text-sm font-medium text-muted-foreground"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-4">
                {Array.from({ length: 28 }).map((_, i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded-xl flex items-center justify-center text-sm font-medium ${
                      i % 3 === 0
                        ? "bg-primary text-primary-foreground"
                        : "bg-white border border-border text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground">
                  🔥 Current streak: <span className="font-bold text-primary">3 days</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card> */}

        {/* Footer Note */}
        <Card className="shadow-soft border-2 border-primary/20">
          <CardContent className="">
            <p className="text-center text-sm text-muted-foreground">
              🔒 Your reflections never leave your device. 
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
