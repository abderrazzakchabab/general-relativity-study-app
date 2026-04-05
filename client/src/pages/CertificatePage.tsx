import { useRef, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "../lib/queryClient";
import { useAuth } from "../lib/auth";
import { Download, Share2, Linkedin, ArrowLeft, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function drawCertificate(canvas: HTMLCanvasElement, name: string, score: number, date: string, certId: string) {
  const ctx = canvas.getContext("2d")!;
  const W = canvas.width;
  const H = canvas.height;

  // Deep space background
  ctx.fillStyle = "#080e1c";
  ctx.fillRect(0, 0, W, H);

  // Radial glow center
  const grd = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * 0.6);
  grd.addColorStop(0, "rgba(14,30,60,0.8)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, W, H);

  // Stars
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  for (let i = 0; i < 80; i++) {
    const x = (Math.sin(i * 137.5) * 0.5 + 0.5) * W;
    const y = (Math.cos(i * 211.3) * 0.5 + 0.5) * H;
    const r = 0.5 + Math.random() * 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer border
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Inner border
  ctx.strokeStyle = "rgba(56,189,248,0.3)";
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 34, W - 68, H - 68);

  // Corner ornaments
  const corners = [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]];
  corners.forEach(([cx, cy]) => {
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fill();
  });

  // Black hole emblem (top center)
  const bx = W / 2, by = 90;
  // Accretion disk glow
  const diskGrd = ctx.createRadialGradient(bx, by, 0, bx, by, 40);
  diskGrd.addColorStop(0, "rgba(56,189,248,0.1)");
  diskGrd.addColorStop(0.5, "rgba(56,189,248,0.05)");
  diskGrd.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = diskGrd;
  ctx.fillRect(bx - 60, by - 60, 120, 120);
  // Ring
  ctx.beginPath();
  ctx.ellipse(bx, by, 35, 12, -0.5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(56,189,248,0.6)";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Black hole
  ctx.beginPath();
  ctx.arc(bx, by, 16, 0, Math.PI * 2);
  ctx.fillStyle = "#080e1c";
  ctx.fill();
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.stroke();

  // CERTIFICATE OF COMPLETION
  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 13px 'Arial', sans-serif";
  ctx.letterSpacing = "6px";
  ctx.fillText("CERTIFICATE OF COMPLETION", W / 2, 155);

  // Decorative line
  const lineGrd = ctx.createLinearGradient(W * 0.2, 170, W * 0.8, 170);
  lineGrd.addColorStop(0, "transparent");
  lineGrd.addColorStop(0.5, "#38bdf8");
  lineGrd.addColorStop(1, "transparent");
  ctx.strokeStyle = lineGrd;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W * 0.2, 170);
  ctx.lineTo(W * 0.8, 170);
  ctx.stroke();

  // "This certifies that"
  ctx.fillStyle = "#94a3b8";
  ctx.font = "italic 16px Georgia, serif";
  ctx.fillText("This certifies that", W / 2, 205);

  // Name
  ctx.font = "bold 42px Georgia, serif";
  ctx.fillStyle = "#e2e8f0";
  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 12;
  ctx.fillText(name, W / 2, 260);
  ctx.shadowBlur = 0;

  // "has successfully completed"
  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px Georgia, serif";
  ctx.fillText("has successfully completed", W / 2, 295);

  // Course name
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillText("General Relativity", W / 2, 340);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "14px Georgia, serif";
  ctx.fillText("Based on Leonard Susskind's Stanford University Lectures", W / 2, 368);

  // Einstein field equation
  ctx.fillStyle = "rgba(251,191,36,0.8)";
  ctx.font = "italic 18px Georgia, serif";
  ctx.fillText("G_μν + Λg_μν = 8πG/c⁴ · T_μν", W / 2, 400);

  // Score badge
  const sbx = W / 2, sby = 445;
  ctx.beginPath();
  ctx.roundRect(sbx - 70, sby - 18, 140, 36, 18);
  ctx.fillStyle = "rgba(16,185,129,0.15)";
  ctx.fill();
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#10b981";
  ctx.font = "bold 14px Arial, sans-serif";
  ctx.fillText(`Score: ${Math.round(score)}%  ·  Distinction`, sbx, sby + 5);

  // Divider
  ctx.beginPath();
  ctx.moveTo(W * 0.15, 480);
  ctx.lineTo(W * 0.85, 480);
  ctx.strokeStyle = "rgba(100,116,139,0.3)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Footer
  ctx.fillStyle = "#64748b";
  ctx.font = "11px Arial, sans-serif";
  ctx.fillText(`Issued: ${date}`, W / 2 - 120, 505);
  ctx.fillText(`Certificate ID: ${certId}`, W / 2 + 80, 505);

  // Seal
  const sx = W - 80, sy = H - 70;
  ctx.beginPath();
  ctx.arc(sx, sy, 28, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(56,189,248,0.1)";
  ctx.fill();
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 8px Arial, sans-serif";
  ctx.fillText("GR", sx, sy - 2);
  ctx.fillText("STUDY", sx, sy + 8);
}

export function CertificatePage() {
  const { certId } = useParams<{ certId: string }>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendered, setRendered] = useState(false);
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const { data, isLoading, error } = useQuery({
    queryKey: ["/api/certificate/id", certId],
    queryFn: () => apiRequest("GET", `/api/certificate/id/${certId}`).then((r) => r.json()),
    enabled: !!certId,
  });

  const cert = data?.certificate;
  const certUser = data?.user;

  const displayName = certUser?.name || user?.name || "Scholar";
  const score = cert?.score ?? 0;
  const issuedDate = cert?.issuedAt
    ? new Date(typeof cert.issuedAt === "number" ? cert.issuedAt * 1000 : cert.issuedAt).toLocaleDateString("en-US", {
        year: "numeric", month: "long", day: "numeric",
      })
    : new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  const renderCanvas = () => {
    if (!canvasRef.current) return;
    drawCertificate(canvasRef.current, displayName, score, issuedDate, certId || "CERT-0001");
    setRendered(true);
  };

  // Auto-render when data loads
  if (cert && !rendered && canvasRef.current) {
    setTimeout(renderCanvas, 100);
  }

  const handleDownload = () => {
    if (!canvasRef.current) return;
    if (!rendered) renderCanvas();
    const url = canvasRef.current.toDataURL("image/png", 1.0);
    const a = document.createElement("a");
    a.href = url;
    a.download = `GR_Certificate_${displayName.replace(/\s+/g, "_")}.png`;
    a.click();
    toast({ title: "Certificate downloaded!", description: "Your PNG certificate has been saved." });
  };

  const handleLinkedIn = () => {
    const certUrl = `${window.location.origin}${window.location.pathname}`;
    const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(certUrl)}&title=${encodeURIComponent("I completed General Relativity — Stanford Susskind Lectures!")}`;
    window.open(linkedInShareUrl, "_blank", "noopener");
  };

  const handleShare = () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: "General Relativity Certificate",
        text: `${displayName} completed General Relativity — Susskind Lectures with ${Math.round(score)}%!`,
        url: shareUrl,
      });
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast({ title: "Link copied!", description: "Certificate link copied to clipboard." });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">Loading certificate...</p>
        </div>
      </div>
    );
  }

  if (error || !cert) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center">
          <Award size={40} className="text-muted-foreground mx-auto mb-3" />
          <h2 className="font-semibold text-foreground mb-2">Certificate not found</h2>
          <p className="text-muted-foreground text-sm mb-4">
            This certificate link may be invalid or expired.
          </p>
          <button onClick={() => setLocation("/")} className="text-primary hover:underline text-sm">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="starfield" />

      {/* Header */}
      <div className="relative z-10 border-b border-border/40 bg-card/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          {user && (
            <button
              data-testid="button-back"
              onClick={() => setLocation("/")}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm"
            >
              <ArrowLeft size={16} />
              Dashboard
            </button>
          )}
          <div className="ml-auto flex items-center gap-3">
            <button
              data-testid="button-share"
              onClick={handleShare}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-secondary transition-colors"
            >
              <Share2 size={15} />
              Share
            </button>
            <button
              data-testid="button-linkedin"
              onClick={handleLinkedIn}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0077B5] text-white text-sm font-medium hover:bg-[#006097] transition-colors"
            >
              <Linkedin size={15} />
              Add to LinkedIn
            </button>
            <button
              data-testid="button-download"
              onClick={handleDownload}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <Download size={15} />
              Download PNG
            </button>
          </div>
        </div>
      </div>

      {/* Certificate Canvas */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="text-center mb-6">
          <h1 className="text-xl font-bold text-foreground mb-1">Your Certificate of Completion</h1>
          <p className="text-muted-foreground text-sm">
            General Relativity — Based on Susskind's Stanford Lectures
          </p>
        </div>

        <div className="flex justify-center">
          <div className="relative rounded-2xl overflow-hidden border border-border shadow-2xl glow-cyan">
            <canvas
              ref={canvasRef}
              width={800}
              height={540}
              id="certificate-canvas"
              className="block w-full max-w-2xl"
              style={{ imageRendering: "crisp-edges" }}
            />
            {/* Auto-render trigger */}
            <div
              ref={(el) => {
                if (el && cert && !rendered) {
                  renderCanvas();
                }
              }}
            />
          </div>
        </div>

        {/* Info below certificate */}
        <div className="mt-6 grid sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
          <div className="bg-card border border-border rounded-xl p-4 text-center">
            <div className="text-xl font-bold text-primary mb-1">{Math.round(score)}%</div>
            <div className="text-xs text-muted-foreground">Final Score</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 text-center">
            <div className="text-xl font-bold text-accent mb-1">10</div>
            <div className="text-xs text-muted-foreground">Lectures Mastered</div>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 text-center">
            <div className="text-xl font-bold text-yellow-400 mb-1">✓</div>
            <div className="text-xs text-muted-foreground">Distinction</div>
          </div>
        </div>

        {/* LinkedIn guidance */}
        <div className="mt-6 max-w-2xl mx-auto p-4 rounded-xl border border-[#0077B5]/30 bg-[#0077B5]/5">
          <h3 className="font-semibold text-foreground text-sm mb-2 flex items-center gap-2">
            <Linkedin size={16} className="text-[#0077B5]" />
            Add to LinkedIn Profile
          </h3>
          <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Download the certificate PNG above</li>
            <li>Go to LinkedIn → Profile → Add section → Licenses & certifications</li>
            <li>Name: "General Relativity (Susskind Lectures)" | Issuer: "GR Study App"</li>
            <li>Upload the certificate image in the media section</li>
            <li>Or click "Add to LinkedIn" to share as a post</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
