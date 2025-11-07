import { ReminderContext } from "@/context/remainderContext";
import { useContext } from "react";

export const useReminder = () => {
  const context = useContext(ReminderContext);
  if (!context)
    throw new Error("useReminder must be used within ReminderProvider");
  return context;
};
