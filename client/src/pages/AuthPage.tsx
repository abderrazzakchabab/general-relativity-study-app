import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "../lib/auth";
import { useToast } from "@/hooks/use-toast";

export function AuthPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await login(email, name);
      setLocation("/");
    } catch (err) {
      toast({ title: "Error", description: "Could not sign in. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="starfield" />
      <div className="relative z-10 w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <svg viewBox="0 0 60 60" width="56" height="56" className="mx-auto mb-4" aria-label="Logo">
            <circle cx="30" cy="30" r="26" fill="none" stroke="hsl(198,90%,55%)" strokeWidth="2"/>
            <ellipse cx="30" cy="30" rx="26" ry="9" fill="none" stroke="hsl(198,90%,55%)" strokeWidth="1.5" transform="rotate(-35 30 30)" opacity="0.6"/>
            <circle cx="30" cy="30" r="6" fill="hsl(198,90%,55%)" opacity="0.9"/>
            <circle cx="30" cy="30" r="3" fill="hsl(222,47%,6%)"/>
          </svg>
          <h1 className="text-xl font-bold text-foreground">GR Study App</h1>
          <p className="text-muted-foreground text-sm mt-1">Enter your details to begin</p>
        </div>

        {/* Auth Card */}
        <div className="bg-card border border-border rounded-2xl p-6 glow-cyan">
          <div className="mb-4 p-3 rounded-lg bg-primary/10 border border-primary/20 text-xs text-primary flex items-center gap-2">
            <span>🔐</span>
            <span>Powered by Stytch magic link authentication</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
                Full Name (optional)
              </label>
              <input
                id="name"
                data-testid="input-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Albert Einstein"
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                Email Address <span className="text-destructive">*</span>
              </label>
              <input
                id="email"
                data-testid="input-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="einstein@princeton.edu"
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
              />
            </div>
            <button
              data-testid="button-sign-in"
              type="submit"
              disabled={loading || !email}
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? "Signing in..." : "Start Learning →"}
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-4">
            No password needed. Your progress is saved automatically.
          </p>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Based on Susskind's Stanford GR Lectures
        </p>
      </div>
    </div>
  );
}
