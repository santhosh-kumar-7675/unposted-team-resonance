import { createContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { getUser } from "@/services/userServices";

interface ReminderContextValue {
  showReminder: () => void;
  isReminderActive: boolean;
}

export const ReminderContext = createContext<ReminderContextValue | null>(null);

export function ReminderProvider({ children }: { children: React.ReactNode }) {
  const [isFlashing, setIsFlashing] = useState(false);
  const timeoutIdRef = useRef<number | null>(null);
  const flashIntervalRef = useRef<number | null>(null);
  const originalTitleRef = useRef(document.title);

  const startFlashing = () => {
    setIsFlashing(true);
    let showBell = true;
    flashIntervalRef.current = window.setInterval(() => {
      document.title = showBell ? "🔔 Time to Reflect!" : "⏰ Reminder!";
      showBell = !showBell;
    }, 1000);
  };

  const stopFlashing = () => {
    setIsFlashing(false);
    if (flashIntervalRef.current) {
      clearInterval(flashIntervalRef.current);
      flashIntervalRef.current = null;
    }
    document.title = originalTitleRef.current;
  };

  const showReminder = () => {
    startFlashing();
    toast("Time to Reflect! 🌟", {
      description: "Take a moment to record your thoughts and reflections.",
      action: {
        label: "Dismiss",
        onClick: () => stopFlashing(),
      },
      duration: Infinity,
      onDismiss: () => stopFlashing(),
    });

    setTimeout(() => {
      if (isFlashing) stopFlashing();
    }, 30000);
  };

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
        timeoutIdRef.current = scheduleReminder(reminderTime, isDaily);
      }
    }, timeUntilReminder);

    return timeoutId;
  };

  useEffect(() => {
    const loadAndScheduleReminder = async () => {
      try {
        const user = await getUser(1);
        const saved = user?.preferences?.reminder;
        if (saved?.is_enabled) {
          timeoutIdRef.current = scheduleReminder(saved.time, saved.is_daily);
        }
      } catch (error) {
        console.error("Could not load saved reminder:", error);
      }
    };

    loadAndScheduleReminder();

    return () => {
      if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);
      stopFlashing();
    };
  }, []);

  return (
    <ReminderContext.Provider value={{ showReminder, isReminderActive: !!timeoutIdRef.current }}>
      {children}
    </ReminderContext.Provider>
  );
}
