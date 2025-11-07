import { useEffect, useState } from "react";
import { X } from "lucide-react";

interface Achievement {
  id: number;
  title: string;
  description: string;
  emoji: string;
  category: string;
}

interface AchievementModalProps {
  achievement: Achievement | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AchievementModal({ achievement, isOpen, onClose }: AchievementModalProps) {
  const [phase, setPhase] = useState<'grayscale' | 'transition' | 'color'>('grayscale');

  useEffect(() => {
    if (isOpen && achievement) {
      setPhase('grayscale');
      
      const transitionTimer = setTimeout(() => setPhase('transition'), 800);
      const colorTimer = setTimeout(() => setPhase('color'), 1400);
      
      return () => {
        clearTimeout(transitionTimer);
        clearTimeout(colorTimer);
      };
    }
  }, [isOpen, achievement]);

  if (!isOpen || !achievement) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Minimal Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-500"
        onClick={onClose}
      />

      {/* Card */}
      <div className={`relative w-full max-w-md bg-card rounded-2xl shadow-2xl overflow-hidden transition-all duration-700 ${
        phase === 'grayscale' ? 'scale-90 opacity-0' : 'scale-100 opacity-100'
      }`}>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-all duration-200"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content */}
        <div className="p-12 text-center space-y-6">
          
          {/* Emoji with Grayscale to Color Animation */}
          <div className="relative flex justify-center">
            <div 
              className={`text-8xl transition-all duration-1000 ${
                phase === 'grayscale' ? 'grayscale brightness-50 scale-75' :
                phase === 'transition' ? 'grayscale-[0.5] brightness-75 scale-90' :
                'grayscale-0 brightness-100 scale-100'
              }`}
              style={{
                filter: phase === 'grayscale' ? 'grayscale(1) brightness(0.5)' :
                        phase === 'transition' ? 'grayscale(0.5) brightness(0.75)' :
                        'grayscale(0) brightness(1)',
                transform: phase === 'grayscale' ? 'scale(0.75) translateY(10px)' :
                          phase === 'transition' ? 'scale(0.9) translateY(5px)' :
                          'scale(1) translateY(0)'
              }}
            >
              {achievement.emoji}
            </div>

            {/* Ripple Effect */}
            {phase === 'color' && (
              <>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full border-2 border-primary/30 animate-ping-slow" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-40 h-40 rounded-full border border-primary/20 animate-ping-slower" />
                </div>
              </>
            )}
          </div>

          {/* Text Content - Fades in after emoji */}
          <div className={`space-y-4 transition-all duration-700 delay-300 ${
            phase === 'color' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            {/* Achievement Label */}
            <p className="text-xs font-semibold tracking-widest uppercase text-primary">
              Achievement Unlocked
            </p>

            {/* Title */}
            <h3 className="text-2xl font-bold text-foreground">
              {achievement.title}
            </h3>

            {/* Description */}
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
              {achievement.description}
            </p>

            {/* Category Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-secondary/10 rounded-full border border-secondary/20">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
              <span className="text-xs font-medium text-secondary capitalize">
                {achievement.category}
              </span>
            </div>
          </div>

          {/* CTA Button - Fades in last */}
          <div className={`pt-4 transition-all duration-700 delay-500 ${
            phase === 'color' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            <button
              onClick={onClose}
              className="w-full px-6 py-3 gradient-primary rounded-full text-primary-foreground font-semibold text-sm shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
            >
              Keep Going 🚀
            </button>
          </div>
        </div>
      </div>

      {/* Custom Animations */}
      <style>{`
        @keyframes ping-slow {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }

        @keyframes ping-slower {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(2.5);
            opacity: 0;
          }
        }

        .animate-ping-slow {
          animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }

        .animate-ping-slower {
          animation: ping-slower 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}

// Demo
export default function Demo() {
  const [isOpen, setIsOpen] = useState(false);
  
  const sampleAchievement = {
    id: 1,
    title: "First Steps",
    description: "You've completed your first journal entry! This is the beginning of an amazing journey.",
    emoji: "🎯",
    category: "milestone"
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <button
        onClick={() => setIsOpen(true)}
        className="px-8 py-4 gradient-primary text-primary-foreground rounded-full font-bold text-lg shadow-glow hover:shadow-xl hover:scale-105 transition-all"
      >
        Unlock Achievement
      </button>
      
      <AchievementModal
        achievement={sampleAchievement}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </div>
  );
}