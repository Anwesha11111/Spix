import { motion } from "framer-motion";
import { Check, AlertCircle } from "lucide-react";

interface ScoreDisplayProps {
  score: number;
  mistakes: string[];
}

export function ScoreDisplay({ score, mistakes }: ScoreDisplayProps) {
  let color = "text-red-500";
  let bg = "bg-red-100";
  let message = "Keep practicing!";

  if (score >= 90) {
    color = "text-green-500";
    bg = "bg-green-100";
    message = "Excellent!";
  } else if (score >= 70) {
    color = "text-yellow-600";
    bg = "bg-yellow-100";
    message = "Good job!";
  }

  return (
    <div className="w-full text-center space-y-6">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="inline-block"
      >
        <div className={`w-32 h-32 rounded-full border-8 border-current flex items-center justify-center ${color} mx-auto bg-white`}>
          <span className="text-4xl font-bold">{score}%</span>
        </div>
        <h3 className={`mt-4 text-2xl font-bold ${color}`}>{message}</h3>
      </motion.div>

      {mistakes.length > 0 ? (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-border text-left max-w-md mx-auto">
          <div className="flex items-center gap-2 mb-3 text-orange-600 font-semibold">
            <AlertCircle size={20} />
            <h4>Words to practice</h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {mistakes.map((word, i) => (
              <span key={i} className="px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-sm font-medium border border-orange-100">
                {word}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-green-50 text-green-700 p-4 rounded-xl flex items-center justify-center gap-2 max-w-md mx-auto">
          <Check size={20} />
          <span className="font-medium">Perfect pronunciation!</span>
        </div>
      )}
    </div>
  );
}
