import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, RefreshCw, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

interface VoiceRecorderProps {
  expectedText: string;
  onResult: (transcript: string, isFinal: boolean) => void;
  onRecordingStateChange?: (isRecording: boolean) => void;
}

export function VoiceRecorder({ expectedText, onResult, onRecordingStateChange }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setIsRecording(true);
        onRecordingStateChange?.(true);
        setError(null);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
        onRecordingStateChange?.(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        if (event.error === 'not-allowed') {
          setError("Microphone access denied. Please allow microphone access.");
        } else {
          setError("Speech recognition failed. Try again.");
        }
        setIsRecording(false);
        onRecordingStateChange?.(false);
      };

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const currentText = finalTranscript || interimTranscript;
        setTranscript(currentText);
        onResult(currentText, !!finalTranscript);
      };
    } else {
      setError("Browser not supported. Please use Chrome, Edge or Safari.");
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [onResult, onRecordingStateChange]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      setTranscript("");
      recognitionRef.current?.start();
    }
  };

  const reset = () => {
    setTranscript("");
    onResult("", false);
    if (isRecording) {
      recognitionRef.current?.stop();
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* Visual Feedback Area */}
      <div className="relative w-full max-w-2xl min-h-[120px] p-6 rounded-2xl bg-white border-2 border-dashed border-border flex items-center justify-center text-center">
        {transcript ? (
          <p className="text-2xl font-medium text-foreground/80 leading-relaxed">
            {transcript}
          </p>
        ) : (
          <p className="text-muted-foreground text-lg">
            Tap the microphone and start reading...
          </p>
        )}
        
        {isRecording && (
          <div className="absolute top-3 right-3 flex gap-1">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="w-1.5 bg-red-500 rounded-full"
                animate={{ height: [8, 24, 8] }}
                transition={{ 
                  duration: 0.8, 
                  repeat: Infinity, 
                  delay: i * 0.1,
                  ease: "easeInOut" 
                }}
              />
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm font-medium">
          {error}
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-4">
        <Button
          onClick={toggleRecording}
          size="lg"
          className={`
            h-16 w-16 rounded-full shadow-lg transition-all duration-300
            ${isRecording 
              ? "bg-red-500 hover:bg-red-600 shadow-red-500/30 animate-pulse" 
              : "bg-primary hover:bg-primary/90 shadow-primary/30 hover:scale-105"}
          `}
        >
          {isRecording ? <MicOff size={28} /> : <Mic size={28} />}
        </Button>

        {transcript && !isRecording && (
          <Button
            variant="outline"
            size="lg"
            onClick={reset}
            className="rounded-full h-12 w-12 p-0 border-2"
          >
            <RefreshCw size={20} />
          </Button>
        )}
      </div>
    </div>
  );
}
