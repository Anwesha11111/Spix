import { useRoute, Link } from "wouter";
import { useExercises, useExercise } from "@/hooks/use-exercises";
import { useModule } from "@/hooks/use-modules";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChevronLeft, PlayCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function ExercisesList() {
  const [, params] = useRoute("/module/:id");
  const moduleId = Number(params?.id);
  
  const { data: moduleData, isLoading: moduleLoading } = useModule(moduleId);
  const { data: exercises, isLoading: exercisesLoading } = useExercises(moduleId);

  if (moduleLoading || exercisesLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!moduleData) return <div>Module not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link href="/dashboard">
        <Button variant="ghost" className="pl-0 hover:bg-transparent hover:text-primary">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <div>
        <h1 className="text-3xl font-bold mb-2">{moduleData.title}</h1>
        <p className="text-muted-foreground text-lg">{moduleData.description}</p>
      </div>

      <div className="space-y-4">
        {exercises?.map((exercise, i) => (
          <motion.div
            key={exercise.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link href={`/practice/${exercise.id}`}>
              <Card className="hover:border-primary cursor-pointer transition-colors group">
                <CardContent className="p-6 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold mb-1 group-hover:text-primary transition-colors">
                      {exercise.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {exercise.content}
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <PlayCircle size={24} />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
