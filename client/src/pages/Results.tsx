import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Copy, Check, Share2, Star, Trophy, Loader2, RefreshCw } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Streamdown } from "streamdown";
import type { ExecutionStep } from "../../../server/routers";
import { PERSONALITY_TYPES } from "../../../shared/planTypes";

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied!");
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5 border-border hover:border-primary/50 text-xs">
      {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
      {label ?? "Copy"}
    </Button>
  );
}

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button" onClick={() => onChange(star)}>
          <Star className={`w-6 h-6 transition-colors ${star <= value ? "text-secondary fill-secondary" : "text-muted-foreground"}`} />
        </button>
      ))}
    </div>
  );
}

const REACTION_EMOJIS = ["🎉", "😱", "🤯", "😂", "🙌", "🔥", "💀", "👑"];

const PHASE_COLORS: Record<string, string> = {
  prep: "bg-blue-500/20 border-blue-500/40 text-blue-300",
  depart: "bg-purple-500/20 border-purple-500/40 text-purple-300",
  transit: "bg-yellow-500/20 border-yellow-500/40 text-yellow-300",
  arrival: "bg-orange-500/20 border-orange-500/40 text-orange-300",
  reveal: "bg-green-500/20 border-green-500/40 text-green-300",
};

const PHASE_LABELS: Record<string, string> = {
  prep: "Prep",
  depart: "Depart",
  transit: "Transit",
  arrival: "Arrival",
  reveal: "Reveal",
};

function ExecutionTimeline({ steps }: { steps: ExecutionStep[] }) {
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  return (
    <div className="space-y-0">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const isExpanded = expandedStep === step.id;
        const phaseColor = PHASE_COLORS[step.phase] ?? PHASE_COLORS.prep;

        return (
          <div key={step.id} className="flex gap-4">
            {/* Timeline line + icon */}
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-lg flex-shrink-0 ${phaseColor}`}>
                {step.icon}
              </div>
              {!isLast && <div className="w-0.5 flex-1 bg-border my-1 min-h-[20px]" />}
            </div>

            {/* Content */}
            <div className={`pb-5 flex-1 ${isLast ? "" : ""}`}>
              <button
                className="w-full text-left"
                onClick={() => setExpandedStep(isExpanded ? null : step.id)}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${phaseColor}`}>
                      {PHASE_LABELS[step.phase]}
                    </span>
                    <span className="text-xs text-muted-foreground">{step.timing}</span>
                  </div>
                  <span className="text-xs text-muted-foreground mt-0.5">{isExpanded ? "▲" : "▼"}</span>
                </div>
                <p className="text-sm font-medium text-foreground leading-snug">{step.action}</p>
              </button>

              {isExpanded && (
                <div className="mt-3 space-y-3">
                  {step.dialogue && (
                    <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="text-xs text-primary font-semibold mb-1 uppercase tracking-wider">Say this</p>
                      <p className="text-sm text-foreground italic">"{step.dialogue}"</p>
                    </div>
                  )}
                  <div className="p-3 rounded-lg bg-muted border border-border">
                    <p className="text-xs text-muted-foreground font-semibold mb-1 uppercase tracking-wider">Checkpoint</p>
                    <p className="text-sm text-foreground">{step.checkpoint}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Results() {
  const { shareId } = useParams<{ shareId: string }>();
  const [, navigate] = useLocation();
  const [outcomeOpen, setOutcomeOpen] = useState(false);
  const [submitterName, setSubmitterName] = useState("");
  const [successRating, setSuccessRating] = useState(5);
  const [outcomeStory, setOutcomeStory] = useState("");
  const [reactionEmoji, setReactionEmoji] = useState("🎉");
  const [activeTab, setActiveTab] = useState<"timeline" | "cover" | "reveal">("timeline");

  const utils = trpc.useUtils();

  const { data: plan, isLoading } = trpc.plan.getByShareId.useQuery(
    { shareId: shareId ?? "" },
    { enabled: !!shareId }
  );

  const regenerateMutation = trpc.plan.regenerate.useMutation({
    onSuccess: () => {
      toast.success("New plan generated!");
      utils.plan.getByShareId.invalidate({ shareId: shareId ?? "" });
    },
    onError: (err) => {
      toast.error("Failed to regenerate: " + err.message);
    },
  });

  const submitOutcomeMutation = trpc.plan.submitOutcome.useMutation({
    onSuccess: () => {
      toast.success("Outcome submitted! 🎉");
      setOutcomeOpen(false);
      navigate("/gallery");
    },
    onError: (err) => {
      toast.error("Failed to submit: " + err.message);
    },
  });

  const handleSubmitOutcome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return;
    submitOutcomeMutation.mutate({ planId: plan.id, submitterName, successRating, outcomeStory, reactionEmoji });
  };

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/share/${shareId}` : "";

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `Surprise plan for ${plan?.friendName}`, url: shareUrl });
      } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied!");
    }
  };

  const executionSteps: ExecutionStep[] = plan?.executionSteps
    ? (JSON.parse(plan.executionSteps) as ExecutionStep[])
    : [];

  const personalityTypes: string[] = plan?.personalityTypes
    ? (JSON.parse(plan.personalityTypes) as string[])
    : plan?.personalityType ? [plan.personalityType] : [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your plan...</p>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Plan not found.</p>
          <Link href="/generate"><Button>Generate a new plan</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="border-b border-border/50 px-4 py-4">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/generate">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1.5">
                <ArrowLeft className="w-4 h-4" />
                New Plan
              </Button>
            </Link>
            <span className="font-bold text-lg" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              <span className="text-primary">Roommate</span><span className="text-secondary"> Maxxing</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => regenerateMutation.mutate({ shareId: shareId ?? "" })}
              disabled={regenerateMutation.isPending}
              className="gap-1.5 border-border hover:border-primary/50 text-xs"
            >
              {regenerateMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
              Re-roll
            </Button>
            <Button variant="outline" size="sm" onClick={handleShare} className="gap-1.5 border-border hover:border-primary/50 text-xs">
              <Share2 className="w-3 h-3" />
              Share
            </Button>
            <Dialog open={outcomeOpen} onOpenChange={setOutcomeOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 gap-1.5 text-xs">
                  <Trophy className="w-3 h-3" />
                  Submit Outcome
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border text-foreground max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold">How did it go? 🎉</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmitOutcome} className="space-y-5 mt-2">
                  <div className="space-y-2">
                    <Label>Your name</Label>
                    <Input placeholder="e.g., Alex" value={submitterName} onChange={(e) => setSubmitterName(e.target.value)}
                      className="bg-muted border-border text-foreground" required />
                  </div>
                  <div className="space-y-2">
                    <Label>Success rating</Label>
                    <StarRating value={successRating} onChange={setSuccessRating} />
                  </div>
                  <div className="space-y-2">
                    <Label>Their reaction</Label>
                    <div className="flex gap-2 flex-wrap">
                      {REACTION_EMOJIS.map((emoji) => (
                        <button key={emoji} type="button" onClick={() => setReactionEmoji(emoji)}
                          className={`text-2xl p-1.5 rounded-lg border transition-all ${reactionEmoji === emoji ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Tell the story</Label>
                    <Textarea placeholder="What happened? How did they react?" value={outcomeStory}
                      onChange={(e) => setOutcomeStory(e.target.value)}
                      className="bg-muted border-border text-foreground min-h-[100px]" required minLength={10} />
                  </div>
                  <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    disabled={submitOutcomeMutation.isPending}>
                    {submitOutcomeMutation.isPending ? <><Loader2 className="mr-2 w-4 h-4 animate-spin" />Submitting...</> : "Submit to Gallery"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </nav>

      <div className="container py-8 max-w-3xl mx-auto">
        {/* Plan header card */}
        <div className="mb-6 p-5 rounded-xl border border-border bg-card">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
            <div>
              <h1 className="text-xl font-bold">
                Surprise plan for <span className="text-primary">{plan.friendName}</span>
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mt-1">
                <span>Fake: <span className="text-foreground font-medium">{plan.fakeDestination}</span></span>
                <span>→</span>
                <span>Real: <span className="text-secondary font-medium">{plan.realDestination}</span></span>
              </div>
            </div>
            <CopyButton text={shareUrl} label="Copy link" />
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            {personalityTypes.map((id) => {
              const p = PERSONALITY_TYPES.find((t) => t.id === id);
              return p ? (
                <span key={id} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                  {p.emoji} {p.label}
                </span>
              ) : null;
            })}
            {plan.varkStyle && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border capitalize">
                {plan.varkStyle === "visual" ? "👁️" : plan.varkStyle === "auditory" ? "🎧" : plan.varkStyle === "reading" ? "📖" : "🤸"} {plan.varkStyle}
              </span>
            )}
            {plan.difficultyRating && (
              <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${
                plan.difficultyRating === "easy" ? "bg-green-500/10 text-green-400 border-green-500/30" :
                plan.difficultyRating === "medium" ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/30" :
                "bg-red-500/10 text-red-400 border-red-500/30"
              }`}>
                {plan.difficultyRating === "easy" ? "😊" : plan.difficultyRating === "medium" ? "🤔" : "🕵️"} {plan.difficultyRating}
              </span>
            )}
          </div>
        </div>

        {/* Quick invite text */}
        {plan.executionPlan && plan.executionPlan.length < 300 && (
          <div className="mb-5 p-4 rounded-xl border border-secondary/30 bg-secondary/5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-secondary font-semibold uppercase tracking-wider mb-1">Quick invite text</p>
              <p className="text-sm text-foreground italic">"{plan.executionPlan}"</p>
            </div>
            <CopyButton text={plan.executionPlan} />
          </div>
        )}

        {/* Tab navigation */}
        <div className="flex gap-1 p-1 bg-card border border-border rounded-xl mb-5">
          {[
            { id: "timeline", label: "📋 Execution Timeline" },
            { id: "cover", label: "🎭 Cover Story" },
            { id: "reveal", label: "🎉 Reveal Script" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Timeline tab */}
        {activeTab === "timeline" && (
          <div className="p-5 rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-base">Step-by-step execution</h2>
              <p className="text-xs text-muted-foreground">Tap any step to expand</p>
            </div>

            {executionSteps.length > 0 ? (
              <ExecutionTimeline steps={executionSteps} />
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Timeline not available for this plan.</p>
                <p className="text-xs mt-1">Try re-rolling to get a new version with the timeline.</p>
              </div>
            )}

            {/* Phase legend */}
            <div className="mt-5 pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2 font-medium">Phase legend</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(PHASE_LABELS).map(([key, label]) => (
                  <span key={key} className={`text-xs px-2 py-0.5 rounded-full border ${PHASE_COLORS[key]}`}>
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Cover story tab */}
        {activeTab === "cover" && (
          <div className="p-5 rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base">The Cover Story</h2>
              <CopyButton text={plan.coverStory} />
            </div>
            <div className="prose prose-invert prose-sm max-w-none text-foreground [&>p]:mb-3 [&>p]:leading-relaxed [&>ul]:space-y-1 [&>ol]:space-y-1">
              <Streamdown>{plan.coverStory}</Streamdown>
            </div>
          </div>
        )}

        {/* Reveal script tab */}
        {activeTab === "reveal" && (
          <div className="p-5 rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base">The Reveal Script</h2>
              <CopyButton text={plan.revealScript} />
            </div>
            <div className="prose prose-invert prose-sm max-w-none text-foreground [&>p]:mb-3 [&>p]:leading-relaxed [&>ul]:space-y-1 [&>ol]:space-y-1">
              <Streamdown>{plan.revealScript}</Streamdown>
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-6 p-5 rounded-xl border border-secondary/30 bg-secondary/5 text-center">
          <p className="font-semibold mb-1">Did you run this plan?</p>
          <p className="text-muted-foreground text-sm mb-4">Submit your outcome and inspire others.</p>
          <Button onClick={() => setOutcomeOpen(true)}
            className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold">
            <Trophy className="mr-2 w-4 h-4" />
            Submit My Outcome
          </Button>
        </div>
      </div>
    </div>
  );
}
