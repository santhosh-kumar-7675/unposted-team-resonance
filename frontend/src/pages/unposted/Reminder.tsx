import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Clock, Bell, Settings, X, Calendar } from "lucide-react";
import { toast } from "sonner";
import { db, type User } from "@/db/dexieDB";
import { getUser } from "@/services/userServices";
import { useReminder } from "@/hooks/user-remainder";

const updateUserPreferences = async (
  newPrefs: Partial<User["preferences"]>
): Promise<void> => {
  const user = await getUser(1);
  if (!user) return;
  const existingReminder = user.preferences?.reminder ?? {
    time: "09:00",
    is_enabled: false,
    is_daily: true,
  };
  if (!newPrefs) return;
  const updatedPrefs: User["preferences"] = {
    ...user.preferences,
    ...newPrefs,
    reminder: {
      ...existingReminder,
      ...newPrefs.reminder,
    },
  };
  await db.users.update(1, { preferences: updatedPrefs });
};

// ──────────────────────────────────────────────
// Settings Modal Component
// ──────────────────────────────────────────────
function SettingsModal({
  isOpen,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (time: string, isDaily: boolean) => void;
}) {
  const [time, setTime] = useState("09:00");
  const [dailyReminder, setDailyReminder] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      const user = await getUser(1);
      const saved = user?.preferences?.reminder;
      if (saved) {
        setTime(saved.time || "09:00");
        setDailyReminder(saved.is_daily ?? true);
      }
    };
    if (isOpen) loadSettings();
  }, [isOpen]);

  const handleSave = () => {
    onSave(time, dailyReminder);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-md w-full shadow-xl">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Settings className="w-6 h-6" />
              Reminder Settings
            </h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Reminder Time
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 bg-primary border-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl ">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span className="text-sm font-medium">Daily Reminder</span>
              </div>
              <Switch
                checked={dailyReminder}
                onCheckedChange={setDailyReminder}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSave}
              className="flex-1 rounded-full bg-gradient-to-r from-blue-600 to-purple-600"
            >
              Save Changes
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 rounded-full"
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ──────────────────────────────────────────────
// Main Reminder Component
// ──────────────────────────────────────────────
export default function ReminderPage() {
  const { showReminder } = useReminder();
  const [reminderSet, setReminderSet] = useState(false);
  const [time, setTime] = useState("09:00");
  const [dailyReminder, setDailyReminder] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const timeoutIdRef = useRef<number | null>(null);

  const scheduleReminder = (reminderTime: string, isDaily: boolean): number => {
    const [hours, minutes] = reminderTime.split(":").map(Number);
    const now = new Date();
    const scheduledTime = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hours,
      minutes,
      0
    );

    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }

    const timeUntilReminder = scheduledTime.getTime() - now.getTime();

    const timeoutId = window.setTimeout(() => {
      showReminder();
      if (isDaily) {
        const nextTimeoutId = scheduleReminder(reminderTime, isDaily);
        timeoutIdRef.current = nextTimeoutId;
      }
    }, timeUntilReminder);

    return timeoutId;
  };

  const handleSetReminder = async (newTime?: string, newDaily?: boolean) => {
    const reminderTime = newTime || time;
    const isDaily = newDaily !== undefined ? newDaily : dailyReminder;

    if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);

    const timeoutId = scheduleReminder(reminderTime, isDaily);
    timeoutIdRef.current = timeoutId;

    try {
      await updateUserPreferences({
        reminder: {
          time: reminderTime,
          is_enabled: true,
          is_daily: isDaily,
        },
      });
    } catch (error) {
      console.error("Failed to save reminder settings:", error);
    }

    setTime(reminderTime);
    setDailyReminder(isDaily);
    setReminderSet(true);

    toast.success("Reminder Set!", {
      description: `You'll be reminded at ${reminderTime} ${
        isDaily ? "every day" : "once"
      }.`,
    });
  };

  const handleCancelReminder = async () => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }

    try {
      await updateUserPreferences({
        reminder: {
          time,
          is_enabled: false,
          is_daily: dailyReminder,
        },
      });
    } catch (error) {
      console.error("Failed to clear reminder settings:", error);
    }

    setReminderSet(false);
    toast.info("Reminder Cancelled");
  };

  useEffect(() => {
    const loadSavedReminder = async () => {
      try {
        const user = await getUser(1);
        const saved = user?.preferences?.reminder;
        if (saved) {
          setTime(saved.time || "09:00");
          setDailyReminder(saved.is_daily ?? true);
          if (saved.is_enabled) {
            const timeoutId = scheduleReminder(saved.time, saved.is_daily);
            timeoutIdRef.current = timeoutId;
            setReminderSet(true);
          }
        }
      } catch (error) {
        console.error("Could not load saved reminder:", error);
      }
    };
    loadSavedReminder();

    return () => {
      if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);
    };
  }, []);

  return (
    <>
      <div className="min-h-screen flex items-center justify-center p-8 bg-gradient-to-br from-blue-50 to-purple-50">
        <Card className="max-w-md w-full shadow-lg">
          <CardContent className="p-8 space-y-6">
            <div className="text-center space-y-2">
              <Clock className="w-16 h-16 mx-auto text-blue-600" />
              <h1 className="text-3xl font-bold">Reminder</h1>
              <p>
                Get reminded to record your reflections
              </p>
            </div>

            {reminderSet && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
                <Bell className="w-5 h-5 text-green-600 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-900">
                    Reminder Active ✓
                  </p>
                  <p className="text-xs text-green-700">
                    Set for {time} {dailyReminder ? "daily" : "once"}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <Button
                onClick={() => setShowSettings(true)}
                size="lg"
                className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600"
              >
                <Settings className="w-4 h-4 mr-2" />
                {reminderSet ? "Change Settings" : "Set Up Reminder"}
              </Button>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={() => showReminder()}
                  variant="outline"
                  size="lg"
                  className="rounded-full"
                >
                  Test Reminder
                </Button>
                {reminderSet && (
                  <Button
                    onClick={handleCancelReminder}
                    variant="outline"
                    size="lg"
                    className="rounded-full text-red-600 hover:text-red-700"
                  >
                    Turn Off
                  </Button>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
              <p className="text-xs text-blue-900">
                <strong>How it works:</strong> When it's time for your reminder,
                you'll see a Sonner toast notification and the browser tab title
                will flash with bell icons 🔔. Works on any page as long as the
                tab stays open!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSave={handleSetReminder}
      />
    </>
  );
}
