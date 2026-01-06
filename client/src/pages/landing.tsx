import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Mic, ArrowRight, BrainCircuit, Activity, Volume2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function Landing() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  if (user) {
    // Redirect if already logged in (managed by App router usually, but safe fallback)
    window.location.href = "/dashboard";
    return null;
  }

  const features = [
    {
      icon: Mic,
      title: "Voice Analysis",
      description: "Advanced speech recognition technology gives you instant feedback on your pronunciation."
    },
    {
      icon: BrainCircuit,
      title: "AI-Powered",
      description: "Generates unlimited practice exercises tailored to your specific difficulty level."
    },
    {
      icon: Activity,
      title: "Progress Tracking",
      description: "Monitor your improvement over time with detailed charts and history logs."
    }
  ];

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center py-20 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium mb-6">
              <Volume2 size={18} />
              <span>Your personal speech therapy companion</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6">
              Find your voice with <span className="text-primary">confidence</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Accessible, AI-powered speech therapy exercises you can practice anytime, anywhere.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 rounded-full shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:-translate-y-1"
              onClick={() => window.location.href = "/api/login"}
            >
              Start Practice Free
              <ArrowRight className="ml-2" />
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="text-lg px-8 py-6 rounded-full border-2"
              onClick={() => window.scrollTo({ top: 800, behavior: 'smooth' })}
            >
              Learn More
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-white py-24 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-background p-8 rounded-3xl border border-border/50 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6">
                  <feature.icon size={32} />
                </div>
                <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof / Trust */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-6">Why SpeakEasy?</h2>
          <p className="text-lg text-muted-foreground">
            Traditional speech therapy can be expensive and inaccessible. We believe everyone deserves the tools to improve their communication skills, whether recovering from injury or simply wanting to speak more clearly.
          </p>
        </div>
      </section>
    </div>
  );
}
