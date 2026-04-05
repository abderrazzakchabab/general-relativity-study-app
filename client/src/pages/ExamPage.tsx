import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { buildFinalExam, curriculum } from "../lib/curriculum";
import { useAuth } from "../lib/auth";
import { apiRequest } from "../lib/queryClient";
import { RichText } from "../components/MathBlock";
import { CheckCircle, XCircle, Trophy, ArrowLeft, Timer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const EXAM_QUESTIONS = buildFinalExam();

type ExamState = "intro" | "active" | "submitted";

export function ExamPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [state, setState] = useState<ExamState>("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{
    score: number; correct: number; total: number; passed: boolean; certificateId: string | null;
  } | null>(null);

  const submitMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/exam/submit", data).then((r) => r.json()),
    onSuccess: (data) => {
      setResult({
        score: data.score,
        correct: data.correct,
        total: data.total,
        passed: data.passed,
        certificateId: data.certificateId,
      });
      setState("submitted");
    },
    onError: () => {
      toast({ title: "Error", description: "Could not submit exam. Please try again.", variant: "destructive" });
    },
  });

  const handleAnswer = (qId: string, optionIdx: number) => {
    if (state !== "active") return;
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleNext = () => {
    if (current < EXAM_QUESTIONS.length - 1) {
      setCurrent((c) => c + 1);
    }
  };

  const handlePrev = () => {
    if (current > 0) setCurrent((c) => c - 1);
  };

  const handleSubmit = () => {
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < EXAM_QUESTIONS.length) {
      const unanswered = EXAM_QUESTIONS.length - answeredCount;
      if (!window.confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) return;
    }

    const questions = EXAM_QUESTIONS.map((q) => ({
      id: q.id,
      correctIndex: q.correctIndex ?? 0,
    }));

    submitMutation.mutate({
      userId: user?.id,
      answers,
      questions,
    });
  };

  const q = EXAM_QUESTIONS[current];
  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / EXAM_QUESTIONS.length) * 100;

  // Intro screen
  if (state === "intro") {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <div className="starfield" />
        <div className="relative z-10 border-b border-border/40 bg-card/20 backdrop-blur-sm">
          <div className="max-w-3xl mx-auto px-6 h-14 flex items-center gap-3">
            <button
              data-testid="button-back-to-dashboard"
              onClick={() => setLocation("/")}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm"
            >
              <ArrowLeft size={16} />
              Dashboard
            </button>
          </div>
        </div>

        <div className="relative z-10 flex-1 flex items-center justify-center p-6">
          <div className="max-w-2xl w-full">
            <div className="text-center mb-8">
              <div className="w-20 h-20 rounded-full bg-yellow-950/40 border border-yellow-600/40 flex items-center justify-center mx-auto mb-5">
                <Trophy size={36} className="text-yellow-400" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-2">General Relativity Final Exam</h1>
              <p className="text-muted-foreground">
                Based on Susskind's Stanford GR Lectures — 10 modules, 20 questions
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-8">
              {[
                { label: "Questions", value: EXAM_QUESTIONS.length.toString() },
                { label: "Pass threshold", value: "70%" },
                { label: "Reward", value: "Certificate" },
              ].map((s) => (
                <div key={s.label} className="bg-card border border-border rounded-xl p-4 text-center">
                  <div className="text-xl font-bold text-primary mb-1">{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="bg-card border border-border rounded-xl p-5 mb-6">
              <h3 className="font-semibold text-foreground mb-3">Topics covered:</h3>
              <div className="grid sm:grid-cols-2 gap-1.5">
                {curriculum.lectures.map((lec) => (
                  <div key={lec.id} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="w-5 h-5 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs flex-shrink-0">
                      {lec.id}
                    </span>
                    {lec.title}
                  </div>
                ))}
              </div>
            </div>

            <button
              data-testid="button-start-exam"
              onClick={() => setState("active")}
              className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:opacity-90 transition-opacity glow-cyan"
            >
              Begin Exam
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Results screen
  if (state === "submitted" && result) {
    const { score, correct, total, passed, certificateId } = result;
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <div className="starfield" />
        <div className="relative z-10 flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg w-full text-center animate-fade-in">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${
              passed
                ? "bg-emerald-950 border border-emerald-600 glow-cyan"
                : "bg-red-950 border border-red-700"
            }`}>
              {passed
                ? <Trophy size={40} className="text-yellow-400" />
                : <XCircle size={40} className="text-red-400" />}
            </div>

            <h1 className="text-2xl font-bold text-foreground mb-2">
              {passed ? "Congratulations!" : "Almost there!"}
            </h1>
            <p className="text-muted-foreground mb-6">
              {passed
                ? "You've passed the General Relativity final exam."
                : `You scored ${Math.round(score)}%. You need 70% to pass.`}
            </p>

            <div className="bg-card border border-border rounded-2xl p-6 mb-6">
              <div className="text-5xl font-bold mb-2" style={{
                color: passed ? "hsl(var(--success))" : "hsl(var(--destructive))",
              }}>
                {Math.round(score)}%
              </div>
              <div className="text-muted-foreground text-sm mb-4">
                {correct} / {total} correct answers
              </div>
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${score}%`,
                    background: passed
                      ? "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--success)))"
                      : "linear-gradient(90deg, hsl(var(--destructive)), hsl(0 72% 60%))",
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {passed && certificateId && (
                <button
                  data-testid="button-view-certificate"
                  onClick={() => setLocation(`/certificate/${certificateId}`)}
                  className="py-3 rounded-xl bg-yellow-500/20 border border-yellow-600/50 text-yellow-300 font-semibold hover:bg-yellow-500/30 transition-colors flex items-center justify-center gap-2"
                >
                  <Trophy size={18} />
                  View & Download Certificate
                </button>
              )}
              {!passed && (
                <button
                  data-testid="button-retry-exam"
                  onClick={() => {
                    setState("intro");
                    setAnswers({});
                    setCurrent(0);
                    setResult(null);
                  }}
                  className="py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90"
                >
                  Try Again
                </button>
              )}
              <button
                data-testid="button-back-to-dashboard-result"
                onClick={() => setLocation("/")}
                className="py-3 rounded-xl border border-border text-muted-foreground hover:bg-secondary transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active exam
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <div className="starfield" />

      {/* Exam Header */}
      <div className="relative z-10 border-b border-border/40 bg-card/20 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">
              Question {current + 1} of {EXAM_QUESTIONS.length}
            </span>
            <span className="text-xs text-muted-foreground">
              {answeredCount} answered
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
          {/* Question nav dots */}
          <div className="flex flex-wrap gap-1 mt-2">
            {EXAM_QUESTIONS.map((_, i) => (
              <button
                key={i}
                data-testid={`dot-question-${i}`}
                onClick={() => setCurrent(i)}
                className={`w-5 h-5 rounded-full text-xs font-medium transition-colors ${
                  i === current
                    ? "bg-primary text-primary-foreground"
                    : answers[EXAM_QUESTIONS[i].id] !== undefined
                    ? "bg-primary/30 text-primary border border-primary/40"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Source lecture badge */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary border border-border text-xs text-muted-foreground mb-5">
          From Lecture {q.id.split("-")[0].replace("L", "").replace(/\D/g, "")}
        </div>

        <h2 className="text-lg font-semibold text-foreground mb-6 leading-relaxed">
          <RichText text={q.question} />
        </h2>

        {/* Options */}
        <div className="space-y-3 mb-8">
          {(q.options || []).map((opt, oi) => {
            const selected = answers[q.id] === oi;
            return (
              <button
                key={oi}
                data-testid={`option-${oi}`}
                onClick={() => handleAnswer(q.id, oi)}
                className={`exam-option w-full text-left ${selected ? "selected" : ""}`}
              >
                <div className={`flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-colors ${
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground"
                }`}>
                  {String.fromCharCode(65 + oi)}
                </div>
                <span className="text-sm text-foreground leading-relaxed">
                  <RichText text={opt} />
                </span>
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            data-testid="button-prev-question"
            onClick={handlePrev}
            disabled={current === 0}
            className="px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            ← Previous
          </button>

          {current < EXAM_QUESTIONS.length - 1 ? (
            <button
              data-testid="button-next-question"
              onClick={handleNext}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Next →
            </button>
          ) : (
            <button
              data-testid="button-submit-exam"
              onClick={handleSubmit}
              disabled={submitMutation.isPending}
              className="px-6 py-2 rounded-lg bg-yellow-500 text-yellow-950 text-sm font-bold hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitMutation.isPending ? "Submitting..." : "Submit Exam"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
