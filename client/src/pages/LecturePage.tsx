import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getLecture } from "../lib/curriculum";
import { useAuth } from "../lib/auth";
import { apiRequest } from "../lib/queryClient";
import { MathBlock, RichText } from "../components/MathBlock";
import {
  ChevronLeft, ChevronRight, ChevronDown, ChevronUp,
  CheckCircle, Lightbulb, BookOpen, Sigma, Dumbbell, ArrowLeft
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Tab = "topics" | "equations" | "exercises";

export function LecturePage() {
  const { id } = useParams<{ id: string }>();
  const lectureId = parseInt(id || "1");
  const lecture = getLecture(lectureId);
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [activeTab, setActiveTab] = useState<Tab>("topics");
  const [expandedTopics, setExpandedTopics] = useState<Set<number>>(new Set([0]));
  const [showSolutions, setShowSolutions] = useState<Set<string>>(new Set());
  const [showHints, setShowHints] = useState<Set<string>>(new Set());

  const { data: progressData } = useQuery({
    queryKey: ["/api/progress", user?.id],
    queryFn: () => apiRequest("GET", `/api/progress/${user!.id}`).then((r) => r.json()),
    enabled: !!user,
  });

  const completeMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/progress/complete", { userId: user!.id, lectureId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/progress", user?.id] });
      toast({ title: "Lecture completed! ✓", description: "Progress saved." });
    },
  });

  const isCompleted = progressData?.progress?.some(
    (p: any) => p.lecture_id === lectureId && p.completed
  );

  if (!lecture) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Lecture not found</p>
          <button onClick={() => setLocation("/")} className="text-primary hover:underline">
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  const toggleTopic = (i: number) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const toggleSolution = (id: string) => {
    setShowSolutions((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleHint = (id: string) => {
    setShowHints((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const TABS: { key: Tab; label: string; icon: any; count: number }[] = [
    { key: "topics", label: "Topics", icon: BookOpen, count: lecture.topics.length },
    { key: "equations", label: "Equations", icon: Sigma, count: lecture.key_equations.length },
    { key: "exercises", label: "Exercises", icon: Dumbbell, count: lecture.exercises.length },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="starfield" />

      {/* Top Bar */}
      <div className="relative z-10 border-b border-border/40 bg-card/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            data-testid="button-back"
            onClick={() => setLocation("/")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            <ArrowLeft size={16} />
            Dashboard
          </button>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Lecture {lectureId}</span>
            <span>/</span>
            <span>10</span>
          </div>
          <div className="flex items-center gap-2">
            {lectureId > 1 && (
              <button
                data-testid="button-prev-lecture"
                onClick={() => setLocation(`/lecture/${lectureId - 1}`)}
                className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground"
              >
                <ChevronLeft size={18} />
              </button>
            )}
            {lectureId < 10 && (
              <button
                data-testid="button-next-lecture"
                onClick={() => setLocation(`/lecture/${lectureId + 1}`)}
                className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground"
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Lecture Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs mb-3">
            Lecture {lectureId}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 leading-tight">
            {lecture.title}
          </h1>
          <p className="text-muted-foreground">{lecture.subtitle}</p>

          <div className="flex items-center justify-between mt-5">
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              {TABS.map((t) => (
                <span key={t.key}>{t.count} {t.label.toLowerCase()}</span>
              ))}
            </div>
            {!isCompleted && (
              <button
                data-testid="button-mark-complete"
                onClick={() => completeMutation.mutate()}
                disabled={completeMutation.isPending}
                className="px-4 py-2 rounded-lg border border-primary/40 bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors disabled:opacity-50"
              >
                {completeMutation.isPending ? "Saving..." : "Mark Complete ✓"}
              </button>
            )}
            {isCompleted && (
              <div className="flex items-center gap-1.5 text-primary text-sm">
                <CheckCircle size={16} />
                Completed
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-border/40 pb-0">
          {TABS.map((t) => (
            <button
              key={t.key}
              data-testid={`tab-${t.key}`}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
                activeTab === t.key
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <t.icon size={15} />
              {t.label}
              <span className={`text-xs rounded-full px-1.5 py-0.5 ${
                activeTab === t.key ? "bg-primary/20" : "bg-secondary"
              }`}>
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* Topics Tab */}
        {activeTab === "topics" && (
          <div className="space-y-3 animate-fade-in">
            {lecture.topics.map((topic, i) => (
              <div key={i} className="topic-section">
                <button
                  data-testid={`topic-toggle-${i}`}
                  onClick={() => toggleTopic(i)}
                  className="w-full flex items-start justify-between gap-4 text-left"
                >
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{topic.name}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      <RichText text={topic.explanation} />
                    </p>
                  </div>
                  <div className="flex-shrink-0 mt-0.5 text-muted-foreground">
                    {expandedTopics.has(i) ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </button>
                {expandedTopics.has(i) && topic.details && (
                  <div className="mt-4 pt-4 border-t border-border/40 text-sm text-muted-foreground leading-relaxed animate-fade-in">
                    <RichText text={topic.details} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Equations Tab */}
        {activeTab === "equations" && (
          <div className="space-y-4 animate-fade-in">
            {lecture.key_equations.map((eq, i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-5">
                <h3 className="font-semibold text-foreground mb-2">{eq.name}</h3>
                <div className="equation-block">
                  <MathBlock math={eq.latex} display />
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  <RichText text={eq.description} />
                </p>
              </div>
            ))}
            {lecture.key_equations.length === 0 && (
              <p className="text-muted-foreground text-center py-8">
                No key equations for this lecture.
              </p>
            )}
          </div>
        )}

        {/* Exercises Tab */}
        {activeTab === "exercises" && (
          <div className="space-y-6 animate-fade-in">
            {lecture.exercises.map((ex, i) => (
              <div key={ex.id} className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-sm font-mono">#{i + 1}</span>
                    <span className={`badge-difficulty ${ex.difficulty}`}>{ex.difficulty}</span>
                  </div>
                </div>

                <p className="text-foreground mb-4 leading-relaxed">
                  <RichText text={ex.question} />
                </p>

                {/* Hint */}
                <button
                  data-testid={`button-hint-${ex.id}`}
                  onClick={() => toggleHint(ex.id)}
                  className="flex items-center gap-2 text-accent text-xs font-medium mb-3 hover:text-accent/80 transition-colors"
                >
                  <Lightbulb size={13} />
                  {showHints.has(ex.id) ? "Hide hint" : "Show hint"}
                </button>

                {showHints.has(ex.id) && (
                  <div className="mb-4 p-3 rounded-lg bg-accent/10 border border-accent/20 text-accent text-sm animate-fade-in">
                    <RichText text={ex.hint} />
                  </div>
                )}

                {/* Solution toggle */}
                <button
                  data-testid={`button-solution-${ex.id}`}
                  onClick={() => toggleSolution(ex.id)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-secondary/50 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  <CheckCircle size={14} className={showSolutions.has(ex.id) ? "text-primary" : "text-muted-foreground"} />
                  {showSolutions.has(ex.id) ? "Hide solution" : "View solution"}
                </button>

                {showSolutions.has(ex.id) && (
                  <div className="mt-4 p-4 rounded-lg bg-primary/5 border border-primary/20 animate-fade-in">
                    <h4 className="text-primary text-xs font-semibold uppercase tracking-wider mb-3">
                      Solution
                    </h4>
                    <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                      <RichText text={ex.solution} />
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Exam teaser */}
            <div className="p-5 rounded-xl border border-yellow-800/40 bg-yellow-950/20 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-yellow-300 mb-1">Ready for exam-level questions?</h3>
                <p className="text-muted-foreground text-sm">
                  This lecture contributes 2 questions to the final exam.
                </p>
              </div>
              <button
                data-testid="button-go-exam"
                onClick={() => setLocation("/exam")}
                className="px-4 py-2 rounded-lg bg-yellow-500/20 border border-yellow-600/40 text-yellow-300 text-sm font-medium hover:bg-yellow-500/30 transition-colors ml-4 whitespace-nowrap"
              >
                Take Exam →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
