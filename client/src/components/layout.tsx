import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Mic, BarChart3, BookOpen, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: BookOpen },
    { label: "Progress", href: "/progress", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <Link href={user ? "/dashboard" : "/"}>
              <div className="flex items-center gap-2 cursor-pointer group">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
                  <Mic size={20} fill="currentColor" className="text-white" />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                  SpeakEasy
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-6">
              {user ? (
                <>
                  {navItems.map((item) => (
                    <Link key={item.href} href={item.href}>
                      <span
                        className={`
                          flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer
                          ${location === item.href 
                            ? "bg-primary/10 text-primary" 
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}
                        `}
                      >
                        <item.icon size={18} />
                        {item.label}
                      </span>
                    </Link>
                  ))}
                  <div className="h-6 w-px bg-border/50 mx-2" />
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-foreground">
                      Hi, {user.firstName || "Friend"}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => logout()}
                      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                      <LogOut size={18} className="mr-2" />
                      Sign out
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-4">
                  <Button variant="ghost" onClick={() => window.location.href = "/api/login"}>
                    Log in
                  </Button>
                  <Button onClick={() => window.location.href = "/api/login"}>
                    Get Started
                  </Button>
                </div>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-muted/50 text-foreground"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background border-b border-border overflow-hidden"
          >
            <div className="px-4 py-4 space-y-3">
              {user ? (
                <>
                  {navItems.map((item) => (
                    <Link key={item.href} href={item.href}>
                      <div 
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer ${
                          location === item.href ? "bg-primary/10 text-primary" : "text-foreground"
                        }`}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <item.icon size={20} />
                        {item.label}
                      </div>
                    </Link>
                  ))}
                  <div className="h-px bg-border my-2" />
                  <Button 
                    variant="destructive" 
                    className="w-full justify-start" 
                    onClick={() => logout()}
                  >
                    <LogOut size={20} className="mr-2" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <Button className="w-full" onClick={() => window.location.href = "/api/login"}>
                  Log In
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
