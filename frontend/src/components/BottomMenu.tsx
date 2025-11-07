import { useState } from "react";
import {
    Plus,
    Mic,
    Headphones,
    Users,
    FileQuestion,
} from "lucide-react";
import {
    Popover,
    PopoverTrigger,
    PopoverContent,
} from "@/components/ui/popover";
import { NavLink } from "react-router-dom";

export default function BottomMenu() {
    const [open, setOpen] = useState(false);

     const isDesktop = window.innerWidth >= 768;
    const handleNavigate = () => setOpen(false);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                {isDesktop ?
                    (<div
                        className=
                        "flex items-center gap-3 py-3 rounded-2xl transition-all duration-300 w-44 h-5" >
                        <Plus
                            className={`w-6 h-6 transition-transform duration-300 ${open ? "rotate-45" : "rotate-0"
                                }`}
                        />
                        Add

                    </div>) :
                    <button
                        onClick={() => setOpen(!open)}
                        className="flex flex-col items-center justify-center text-xs text-primary hover:text-foreground transition-all duration-300"
                    >
                        <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 ${open
                                ? "bg-destructive text-destructive-foreground"
                                : "bg-muted text-foreground"
                                }`}
                        >
                            <Plus
                                className={`w-6 h-6 transition-transform duration-300 ${open ? "rotate-45" : "rotate-0"
                                    }`}
                            />
                        </div>
                    </button>}
            </PopoverTrigger>

            {/* Responsive popover positioning */}
            <PopoverContent
                side={isDesktop ? "right" : "top"}
                align={isDesktop ? "start" : "center"}
                sideOffset={isDesktop ? 16 : 12}
                className="w-44 bg-transparent border-none shadow-none p-0 flex flex-col gap-2"
            >
                <ActionItem icon={<Mic size={16} />} label="VoicePool" />
                <ActionItem icon={<Headphones size={16} />} label="VoicePod" />
                <ActionItem icon={<Users size={16} />} label="VoiceClub" />
                <NavLink to={'/home'} onClick={handleNavigate}><ActionItem icon={<FileQuestion size={16} />} label="Unposted" /></NavLink>
            </PopoverContent>
        </Popover >
    );
}

const ActionItem = ({
    icon,
    label,
}: {
    icon: React.ReactNode;
    label: string;
}) => (
    <div
        className={`
      flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300
      text-foreground bg-card hover:bg-muted shadow-sm cursor-pointer
      dark:bg-[hsl(240,10%,12%)] dark:hover:bg-[hsl(240,10%,18%)]
    `}
    >
        {icon}
        <span className="text-sm">{label}</span>
    </div>
);
