/**
 * WelcomeScreen.jsx
 * شاشة ترحيب تفاعلية مع تأثيرات بصرية وحركية.
 * تظهر عند دخول المستخدم لأول مرة إلى اللعبة.
 */

import { useEffect, useState } from "react";
import { Mask, ShieldCheck, Users, Clock, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: Users,
    title: "لعب جماعي",
    description: "من 5 إلى 15 لاعباً في غرفة واحدة، Ducさい.",
  },
  {
    icon: ShieldCheck,
    title: "أدوار سرّية",
    description: "مافيا، طبيب، محقق، قناص، وقروي — كل لاعب يعرف دوره فقط.",
  },
  {
    icon: Clock,
    title: "جولات ليلي ونهارية",
    description: "المافيا تقتل ليلاً، والبلدة تصوّت نهاراً لإقصاء المشتبه به.",
  },
  {
    icon: Sparkles,
    title: "بدون تسجيل",
    description: "ابذل بلعب كضيف باسم مستعار، أو أنشئ حساباً لحفظ تقدمك.",
  },
];

export default function WelcomeScreen({ onClose }) {
  const [step, setStep] = useState(0);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
  }, []);

  const handleNext = () => {
    if (step < FEATURES.length - 1) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  const handleSkip = () => {
    onClose();
  };

  const current = FEATURES[step];
  const Icon = current.icon;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#0a0a0d] via-[#111827] to-[#0f172a]",
        animate ? "opacity-100 transition-opacity duration-500" : "opacity-0"
      )}
      onClick={handleNext}
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] h-[400px] w-[400px] rounded-full bg-primary/20 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] h-[400px] w-[400px] rounded-full bg-accent/20 blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />
        <div className="absolute top-[30%] left-[40%] h-[200px] w-[200px] rounded-full bg-secondary/30 blur-[80px] animate-pulse" style={{ animationDelay: "4s" }} />
      </div>

      <div className="relative z-10 w-full max-w-md px-6 py-8 text-center">
        <div className="flex justify-center mb-12">
          {FEATURES.map((_, index) => (
            <div
              key={index}
              className={cn(
                "h-1 w-3 rounded-full transition-all duration-300",
                index <= step ? "bg-accent" : "bg-border/50"
              )}
            />
          ))}
        </div>

        <div className="mx-auto mb-8">
          <div
            className={cn(
              "h-20 w-20 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform duration-500",
              animate ? "animate-bounce" : "",
              current.title.includes("بدون") ? "bg-accent/20 border border-accent/40" :
              current.title.includes("أدوار") ? "bg-primary/20 border border-primary/40" :
              current.title.includes("جولات") ? "bg-emerald-400/20 border border-emerald-400/40" :
              "bg-secondary/30 border border-border/60"
            )}
          >
            <Icon className="h-10 w-10" />
          </div>
        </div>

        <h2
          className={cn(
            "text-3xl font-display font-bold text-foreground mb-4 transition-all duration-500",
            animate ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}
        >
          {current.title}
        </h2>

        <p
          className={cn(
            "text-base text-muted-foreground mb-8 transition-all duration-500",
            animate ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}
        >
          {current.description}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 px-4">
          {step < FEATURES.length - 1 ? (
            <Button
              size="lg"
              className="w-full sm:w-auto glow-accent flex items-center justify-center gap-2"
              onClick={handleNext}
            >
              <Play className="h-4 w-4" />
              التالي
            </Button>
          ) : (
            <Button
              size="lg"
              className="w-full sm:w-auto glow-primary flex items-center justify-center gap-2"
              onClick={handleNext}
            >
              <Mask className="h-4 w-4" />
              ابدأ اللعب
            </Button>
          )}
        </div>

        <button
          onClick={handleSkip}
          className="mt-6 text-xs text-muted-foreground hover:text-foreground transition-colors"
          aria-label="تخطي التعرف على اللعبة"
        >
          تخطي
        </button>
      </div>
    </div>
  );
}
