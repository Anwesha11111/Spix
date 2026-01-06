import { useRoute, Link } from "wouter";
import { useExercise } from "@/hooks/use-exercises";
import { useSaveProgress } from "@/hooks/use-progress";
import { VoiceRecorder } from "@/components/voice-recorder";
import { ScoreDisplay } from "@/components/ui/score-display";
import { Button } from "@/components/ui/button";
import { Loader2, ChevronLeft, Lightbulb, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";

// Simple Levenshtein distance for scoring
function calculateScore(expected: string, actual: string) {
  const clean = (s: string) => s.toLowerCase().replace(/[^\w\s]/g, '').trim();
  const target = clean(expected).split(/\s+/);
  const input = clean(actual).split(/\s+/);

  // Simple "bag of words" match for MVP tolerance
  const matches = target.filter(word => input.includes(word));
  const score = Math.round((matches.length / target.length) * 100);
  
  // Find missing words
  const mistakes = target.filter(word => !input.includes(word));
  
  return { score: Math.min(100, score), mistakes };
}

export default function Practice() {
  const [, params] = useRoute("/practice/:id");
  const exerciseId = Number(params?.id);
  const { user } = useAuth();
  
  const { data: exercise, isLoading } = useExercise(exerciseId);
  const { mutate: saveProgress, isPending: isSaving } = useSaveProgress();
  
  const [result, setResult] = useState<{ score: number; mistakes: string[] } | null>(null);
  const [startTime] = useState(Date.now());

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!exercise) return <div>Exercise not found</div>;

  const handleResult = (transcript: string, isFinal: boolean) => {
    // Only process if user stops speaking or confirms
    // This function is called in real-time by VoiceRecorder
  };

  const handleFinish = (transcript: string) => {
    if (!transcript.trim()) return;
    
    const { score, mistakes } = calculateScore(exercise.content, transcript);
    setResult({ score, mistakes });

    const duration = Math.round((Date.now() - startTime) / 1000);

    if (user) {
      saveProgress({
        userId: user.id, // Replit Auth ID is string
        exerciseId,
        score,
        duration,
        mistakes,
      });
    }
  };

  if (result) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-8 animate-in fade-in duration-500">
        <ScoreDisplay score={result.score} mistakes={result.mistakes} />
        
        <div className="flex justify-center gap-4">
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
          <Link href={`/module/${exercise.moduleId}`}>
            <Button>Next Exercise</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-12">
      <div className="flex items-center justify-between">
        <Link href={`/module/${exercise.moduleId}`}>
          <Button variant="ghost" className="pl-0">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </Link>
        <span className="text-sm font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">
          Practice Mode
        </span>
      </div>

      <div className="text-center space-y-8">
        <div className="bg-white p-10 rounded-3xl shadow-sm border border-border/50">
          <h2 className="text-4xl md:text-5xl font-display font-medium leading-tight text-foreground">
            {exercise.content}
          </h2>
        </div>

        {exercise.tips && (
          <div className="flex items-start gap-3 bg-blue-50 text-blue-700 p-4 rounded-xl text-left max-w-xl mx-auto">
            <Lightbulb className="h-5 w-5 shrink-0 mt-0.5" />
            <p className="text-sm">{exercise.tips}</p>
          </div>
        )}

        <div className="flex flex-col items-center gap-8">
          <VoiceRecorder 
            expectedText={exercise.content}
            onResult={(transcript, isFinal) => {
              // We could implement real-time checking here
            }}
          />
          
          <Button 
            size="lg" 
            className="w-full max-w-xs"
            onClick={() => {
              // In a real app, VoiceRecorder would expose transcript state up
              // For this implementation, we assume user clicks "Finish" after seeing their transcript
              const text = document.querySelector('p.text-2xl')?.textContent || "";
              handleFinish(text);
            }}
          >
            Finish & Check Score
          </Button>
        </div>
      </div>
    </div>
  );
}
