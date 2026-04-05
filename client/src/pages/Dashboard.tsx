import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../lib/auth";
import { curriculum } from "../lib/curriculum";
import { apiRequest } from "../lib/queryClient";
import { CheckCircle, Circle, BookOpen, Trophy, LogOut, Atom } from "lucide-react";

export function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const { data: progressData } = useQuery({
    queryKey: ["/api/progress", user?.id],
    queryFn: () => apiRequest("GET", `/api/progress/${user!.id}`).then((r) => r.json()),
    enabled: !!user,
  });

  const { data: certData } = useQuery({
    queryKey: ["/api/certificate", user?.id],
    queryFn: () => apiRequest("GET", `/api/certificate/${user!.id}`).then((r) => r.json()),
    enabled: !!user,
  });

  const completedIds = new Set<number>(
    progressData?.progress?.filter((p: any) => p.completed).map((p: any) => p.lecture_id) ?? []
  );

  const completedCount = completedIds.size;
  const totalLectures = curriculum.lectures.length;
  const pct = Math.round((completedCount / totalLectures) * 100);
  const hasCert = certData?.certificate;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="starfield" />

      {/* Sidebar + Main layout */}
      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 border-r border-border/40 bg-card/20 backdrop-blur-sm p-4 shrink-0">
          <div className="flex items-center gap-2.5 mb-8 px-2">
            <svg viewBox="0 0 36 36" width="32" height="32" aria-label="Logo">
              <circle cx="18" cy="18" r="15" fill="none" stroke="hsl(198,90%,55%)" strokeWidth="1.5"/>
              <ellipse cx="18" cy="18" rx="15" ry="5.5" fill="none" stroke="hsl(198,90%,55%)" strokeWidth="1" transform="rotate(-35 18 18)" opacity="0.6"/>
              <circle cx="18" cy="18" r="3.5" fill="hsl(198,90%,55%)"/>
            </svg>
            <span className="font-semibold text-sm text-foreground">GR Study</span>
          </div>

          <nav className="space-y-1 flex-1">
            <div
              onClick={() => setLocation("/")}
              className="nav-item active"
              data-testid="nav-dashboard"
            >
              <Atom size={16} />
              Dashboard
            </div>
            <div
              onClick={() => setLocation("/exam")}
              className="nav-item"
              data-testid="nav-exam"
            >
              <Trophy size={16} />
              Final Exam
            </div>
          </nav>

          {/* User info */}
          <div className="border-t border-border/40 pt-4 mt-4">
            <div className="flex items-center gap-3 px-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary text-xs font-bold">
                {(user?.name || user?.email || "?")[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{user?.name || "Student"}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
            <button
              data-testid="button-logout"
              onClick={logout}
              className="nav-item w-full text-left"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 px-6 py-8 max-w-4xl mx-auto w-full">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground mb-1">
                Welcome back, {user?.name || "Student"}
              </h1>
              <p className="text-muted-foreground text-sm">
                {completedCount === 0
                  ? "Start your journey through spacetime"
                  : `${completedCount} of ${totalLectures} lectures completed`}
              </p>
            </div>
            {hasCert && (
              <button
                data-testid="button-view-cert"
                onClick={() => setLocation(`/certificate/${hasCert.id}`)}
                className="px-4 py-2 rounded-lg border border-yellow-700/50 bg-yellow-950/30 text-yellow-400 text-sm font-medium flex items-center gap-2 hover:bg-yellow-950/50 transition-colors"
              >
                🏆 View Certificate
              </button>
            )}
          </div>

          {/* Progress Overview */}
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-card border border-border rounded-xl p-4">
              <div className="text-2xl font-bold text-primary mb-1">{completedCount}/{totalLectures}</div>
              <div className="text-xs text-muted-foreground mb-3">Lectures Completed</div>
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <div className="bg-card border border-border rounded-xl p-4">
              <div className="text-2xl font-bold text-accent mb-1">{pct}%</div>
              <div className="text-xs text-muted-foreground mb-3">Overall Progress</div>
              <div className="text-xs text-muted-foreground">
                {pct >= 100 ? "Ready for the exam!" : `${totalLectures - completedCount} lectures remaining`}
              </div>
            </div>
            <div
              className="bg-card border border-border rounded-xl p-4 cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => setLocation("/exam")}
              data-testid="card-exam"
            >
              <div className="text-2xl font-bold text-yellow-400 mb-1">{hasCert ? "✓" : "?"}</div>
              <div className="text-xs text-muted-foreground mb-3">Final Exam</div>
              <div className="text-xs text-primary">
                {hasCert ? "Certified!" : "Take the exam →"}
              </div>
            </div>
          </div>

          {/* Lectures Grid */}
          <h2 className="text-lg font-semibold text-foreground mb-4">Lectures</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {curriculum.lectures.map((lec) => {
              const done = completedIds.has(lec.id);
              return (
                <div
                  key={lec.id}
                  data-testid={`card-lecture-${lec.id}`}
                  onClick={() => setLocation(`/lecture/${lec.id}`)}
                  className="lecture-card p-5 cursor-pointer"
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border ${
                      done
                        ? "bg-primary/20 border-primary/50 text-primary"
                        : "bg-secondary border-border text-muted-foreground"
                    }`}>
                      {done ? <CheckCircle size={18} /> : lec.id}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground text-sm mb-1 leading-tight">
                        {lec.title}
                      </h3>
                      <p className="text-muted-foreground text-xs mb-3 leading-relaxed">
                        {lec.subtitle}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <BookOpen size={11} />
                          {lec.topics.length} topics
                        </span>
                        <span>·</span>
                        <span>{lec.exercises.length} exercises</span>
                        <span>·</span>
                        <span>{lec.key_equations.length} equations</span>
                      </div>
                    </div>
                  </div>
                  {done && (
                    <div className="mt-3 h-0.5 rounded-full bg-gradient-to-r from-primary to-accent opacity-50" />
                  )}
                </div>
              );
            })}
          </div>

          {/* CTA */}
          {completedCount >= 5 && !hasCert && (
            <div className="mt-8 p-5 rounded-xl border border-primary/30 bg-primary/5 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground mb-1">Ready for the Final Exam?</h3>
                <p className="text-muted-foreground text-sm">
                  Score 70% or higher to earn your certificate.
                </p>
              </div>
              <button
                data-testid="button-take-exam"
                onClick={() => setLocation("/exam")}
                className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap ml-4"
              >
                Take Exam →
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
