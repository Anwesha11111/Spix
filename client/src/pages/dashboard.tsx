import { useModules } from "@/hooks/use-modules";
import { useGenerateExercise } from "@/hooks/use-exercises";
import { Link } from "wouter";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, ArrowRight, Brain, Sparkles } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: modules, isLoading } = useModules();
  
  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Select a module or generate a new exercise.</p>
        </div>
        <GenerateExerciseDialog />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules?.map((module, i) => (
          <motion.div
            key={module.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Link href={`/module/${module.id}`}>
              <Card className="h-full cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all duration-300 group">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <span className={`
                      text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider
                      ${module.difficulty === 'beginner' ? 'bg-green-100 text-green-700' : 
                        module.difficulty === 'intermediate' ? 'bg-blue-100 text-blue-700' : 
                        'bg-purple-100 text-purple-700'}
                    `}>
                      {module.difficulty}
                    </span>
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {module.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {module.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
                    Start Practicing <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}

        {/* Empty State / Prompt to Create */}
        {modules?.length === 0 && (
          <div className="col-span-full py-12 text-center bg-muted/30 rounded-3xl border-2 border-dashed border-muted-foreground/20">
            <Brain className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-foreground">No modules yet</h3>
            <p className="text-muted-foreground mb-6">Generate your first AI-powered exercise to get started.</p>
            <GenerateExerciseDialog />
          </div>
        )}
      </div>
    </div>
  );
}

function GenerateExerciseDialog() {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("beginner");
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useGenerateExercise();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate(
      { topic, difficulty },
      {
        onSuccess: () => {
          setOpen(false);
          setTopic("");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-lg shadow-primary/20">
          <Sparkles className="mr-2 h-4 w-4" />
          AI Generate Exercise
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Generate New Exercise</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Topic or Phrase</label>
            <Input
              placeholder="e.g., Ordering coffee, introducing myself..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Difficulty</label>
            <Select value={difficulty} onValueChange={setDifficulty}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="beginner">Beginner (Simple words)</SelectItem>
                <SelectItem value="intermediate">Intermediate (Sentences)</SelectItem>
                <SelectItem value="advanced">Advanced (Complex flow)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              "Create Exercise"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
