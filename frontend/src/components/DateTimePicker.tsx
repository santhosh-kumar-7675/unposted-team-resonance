import * as React from "react";
import { Calendar as CalendarIcon, Clock } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";

type DateTimePickerProps = {
    value?: Date;
    onChange?: (date: Date) => void;
    placeholder?: string;
};

export function DateTimePicker({ value, onChange, placeholder = "Pick a date & time" }: DateTimePickerProps) {
    const [date, setDate] = React.useState<Date | undefined>(value);
    const [open, setOpen] = React.useState(false);

    const handleSelectDate = (selectedDate: Date | undefined) => {
        if (!selectedDate) return;
        const newDate = date
            ? dayjs(selectedDate)
                .hour(dayjs(date).hour())
                .minute(dayjs(date).minute())
                .toDate()
            : selectedDate;
        setDate(newDate);
        onChange?.(newDate);
    };

    const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!date) return;
        const [hour, minute] = e.target.value.split(":").map(Number);
        const newDate = dayjs(date).hour(hour).minute(minute).toDate();
        setDate(newDate);
        onChange?.(newDate);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        "w-[260px] justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? dayjs(date).format("DD/MM/YYYY hh:mm A") : placeholder}
                </Button>
            </PopoverTrigger>

            <PopoverContent
                className="w-[320px] p-6 rounded-2xl shadow-xl border bg-background flex flex-col gap-5 animate-in fade-in slide-in-from-top-2"
                align="start"
                sideOffset={10}
            >
                <div className="flex flex-col items-center gap-4">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={handleSelectDate}
                        className="rounded-xl border p-4 w-full"
                    />

                    <div className="flex items-center gap-3 w-full justify-center">
                        <Clock className="h-5 w-5 text-muted-foreground" />
                        <Input
                            type="time"
                            className="w-[160px] text-center"
                            value={date ? dayjs(date).format('HH:mm') : ''}
                            onChange={handleTimeChange}
                        />
                        <Button onClick={()=>setOpen(false)}>Set</Button>
                    </div>
                </div>
            </PopoverContent>

        </Popover>
    );
}
