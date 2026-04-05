import { useLocation } from "wouter";
import heroImg from "../assets/gr_hero.png";
import { curriculum } from "../lib/curriculum";

export function LandingPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="starfield" />

      {/* Nav */}
      <nav className="relative z-10 border-b border-border/30 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 40 40" width="36" height="36" aria-label="GR Study App Logo">
              <circle cx="20" cy="20" r="17" fill="none" stroke="hsl(198,90%,55%)" strokeWidth="1.5"/>
              <ellipse cx="20" cy="20" rx="17" ry="6" fill="none" stroke="hsl(198,90%,55%)" strokeWidth="1" transform="rotate(-35 20 20)" opacity="0.7"/>
              <circle cx="20" cy="20" r="4" fill="hsl(198,90%,55%)"/>
              <circle cx="20" cy="20" r="2" fill="hsl(222,47%,6%)"/>
            </svg>
            <span className="font-semibold text-foreground">GR Study</span>
          </div>
          <button
            data-testid="button-get-started-nav"
            onClick={() => setLocation("/auth")}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-16 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Stanford Susskind Lectures • 10 Modules
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-4">
              Master{" "}
              <span className="gradient-text">General Relativity</span>
            </h1>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              Deep-dive into Einstein's theory of gravity — from the equivalence principle
              to gravitational waves. Based on Susskind's legendary Stanford lectures with
              exercises, solutions, and a certified final exam.
            </p>
            <div className="flex flex-wrap gap-3 mb-10">
              <button
                data-testid="button-start-learning"
                onClick={() => setLocation("/auth")}
                className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all glow-cyan"
              >
                Start Learning
              </button>
              <button
                data-testid="button-view-curriculum"
                onClick={() => {
                  document.getElementById("curriculum")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-6 py-3 rounded-xl border border-border text-foreground font-medium hover:bg-secondary transition-colors"
              >
                View Curriculum
              </button>
            </div>
            <div className="flex items-center gap-8 text-sm">
              {[
                { label: "Lectures", value: "10" },
                { label: "Topics", value: "57+" },
                { label: "Exercises", value: "30+" },
                { label: "Certificate", value: "PDF" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-primary font-bold text-xl">{s.value}</div>
                  <div className="text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 blur-3xl -z-10" />
            <img
              src={heroImg}
              alt="Spacetime curvature around a black hole"
              className="w-full rounded-2xl border border-border/50 shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 border-y border-border/30 bg-card/20 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              {
                icon: "🔭",
                title: "Deep-Dive Topics",
                desc: "Each lecture expanded with detailed explanations, LaTeX equations, and connections to modern research.",
              },
              {
                icon: "✏️",
                title: "Exercises & Solutions",
                desc: "30+ problems across all difficulty levels with full step-by-step solutions and hints.",
              },
              {
                icon: "🎓",
                title: "Certified Exam",
                desc: "Pass the final exam with ≥70% to earn a downloadable PDF certificate with LinkedIn sharing.",
              },
            ].map((f) => (
              <div key={f.title} className="flex flex-col gap-3">
                <span className="text-3xl">{f.icon}</span>
                <h3 className="font-semibold text-foreground">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curriculum */}
      <section id="curriculum" className="relative z-10 max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-foreground mb-8">Curriculum</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {curriculum.lectures.map((lec) => (
            <div key={lec.id} className="lecture-card p-5">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm">
                  {lec.id}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm mb-1">{lec.title}</h3>
                  <p className="text-muted-foreground text-xs">{lec.subtitle}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span>{lec.topics.length} topics</span>
                    <span>·</span>
                    <span>{lec.exercises.length} exercises</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <button
            data-testid="button-enroll"
            onClick={() => setLocation("/auth")}
            className="px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:opacity-90 transition-all glow-cyan"
          >
            Enroll Now — Free
          </button>
        </div>
      </section>
    </div>
  );
}
