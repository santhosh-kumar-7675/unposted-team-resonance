import { Users, Star, Lightbulb } from "lucide-react";

export default function ArrePlaceHolder() {
  return (
    <div className="relative flex flex-col items-center justify-center h-full min-h-screen bg-[#0A0A0A] text-center overflow-hidden">
      {/* Subtle Grid Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[length:40px_40px] opacity-30"></div>

      {/* Floating Icons */}
      <div className="absolute flex justify-center items-center">
        <div className="absolute -left-40 top-10 flex items-center justify-center w-16 h-16 rounded-full border border-green-500/30 bg-black/40 backdrop-blur-sm">
          <Star className="w-6 h-6 text-green-400" />
        </div>
        <div className="absolute top-[-100px] left-[50%] -translate-x-1/2 flex items-center justify-center w-16 h-16 rounded-full border border-green-500/30 bg-black/40 backdrop-blur-sm">
          <Users className="w-6 h-6 text-green-400" />
        </div>
        <div className="absolute -right-40 top-10 flex items-center justify-center w-16 h-16 rounded-full border border-green-500/30 bg-black/40 backdrop-blur-sm">
          <Lightbulb className="w-6 h-6 text-green-400" />
        </div>
      </div>

      {/* Main Title */}
      <h1 className="text-3xl md:text-4xl font-bold text-green-400 z-10">
        Arré Voice × AI Hackathon
      </h1>
    </div>
  );
}
