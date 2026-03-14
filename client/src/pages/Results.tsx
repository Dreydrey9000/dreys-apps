import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Copy, Check, Share2, Star, Trophy, Loader2, ExternalLink } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5 border-border hover:border-primary/50">
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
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

export default function Results() {
  const { shareId } = useParams<{ shareId: string }>();
  const [, navigate] = useLocation();
  const [outcomeOpen, setOutcomeOpen] = useState(false);
  const [submitterName, setSubmitterName] = useState("");
  const [successRating, setSuccessRating] = useState(5);
  const [outcomeStory, setOutcomeStory] = useState("");
  const [reactionEmoji, setReactionEmoji] = useState("🎉");

  const { data: plan, isLoading } = trpc.plan.getByShareId.useQuery(
    { shareId: shareId ?? "" },
    { enabled: !!shareId }
  );

  const submitOutcomeMutation = trpc.plan.submitOutcome.useMutation({
    onSuccess: () => {
      toast.success("Outcome submitted! It's now in the gallery 🎉");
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
    submitOutcomeMutation.mutate({
      planId: plan.id,
      submitterName,
      successRating,
      outcomeStory,
      reactionEmoji,
    });
  };

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/share/${shareId}` : "";

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Surprise plan for ${plan?.friendName}`,
          text: `Check out this surprise plan I made on Roommate Maxxing!`,
          url: shareUrl,
        });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied!");
    }
  };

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
          <Link href="/generate">
            <Button>Generate a new plan</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="border-b border-border/50 px-4 py-4">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/generate">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1.5">
                <ArrowLeft className="w-4 h-4" />
                New Plan
              </Button>
            </Link>
            <span className="font-bold text-lg" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              <span className="text-primary">Roommate</span>
              <span className="text-secondary"> Maxxing</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleShare} className="gap-1.5 border-border hover:border-primary/50">
              <Share2 className="w-3.5 h-3.5" />
              Share
            </Button>
            <Dialog open={outcomeOpen} onOpenChange={setOutcomeOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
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
                    <Input
                      placeholder="e.g., Alex"
                      value={submitterName}
                      onChange={(e) => setSubmitterName(e.target.value)}
                      className="bg-muted border-border text-foreground"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Success rating</Label>
                    <StarRating value={successRating} onChange={setSuccessRating} />
                  </div>
                  <div className="space-y-2">
                    <Label>Their reaction emoji</Label>
                    <div className="flex gap-2 flex-wrap">
                      {REACTION_EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setReactionEmoji(emoji)}
                          className={`text-2xl p-1.5 rounded-lg border transition-all ${
                            reactionEmoji === emoji ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Tell the story</Label>
                    <Textarea
                      placeholder="What happened? How did they react? Did they cry? Scream? Say 'I love you'?"
                      value={outcomeStory}
                      onChange={(e) => setOutcomeStory(e.target.value)}
                      className="bg-muted border-border text-foreground min-h-[100px]"
                      required
                      minLength={10}
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    disabled={submitOutcomeMutation.isPending}
                  >
                    {submitOutcomeMutation.isPending ? (
                      <><Loader2 className="mr-2 w-4 h-4 animate-spin" />Submitting...</>
                    ) : (
                      "Submit to Gallery"
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </nav>

      <div className="container py-10 max-w-3xl mx-auto">
        {/* Plan header */}
        <div className="mb-8 p-6 rounded-xl border border-border bg-card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold mb-1">
                Surprise plan for <span className="text-primary">{plan.friendName}</span>
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span>They think: <span className="text-foreground font-medium">{plan.fakeDestination}</span></span>
                <span>→</span>
                <span>Actually: <span className="text-secondary font-medium">{plan.realDestination}</span></span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <CopyButton text={shareUrl} label="Copy link" />
              <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-1.5 border-border hover:border-primary/50">
                  <ExternalLink className="w-3.5 h-3.5" />
                  Preview
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="cover-story">
          <TabsList className="w-full bg-card border border-border mb-6 h-auto p-1 grid grid-cols-3">
            <TabsTrigger value="cover-story" className="py-2.5 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              🎭 Cover Story
            </TabsTrigger>
            <TabsTrigger value="execution-plan" className="py-2.5 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              📋 Execution Plan
            </TabsTrigger>
            <TabsTrigger value="reveal-script" className="py-2.5 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              🎉 Reveal Script
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cover-story">
            <div className="p-6 rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg">The Cover Story</h2>
                <CopyButton text={plan.coverStory} />
              </div>
              <div className="prose prose-invert prose-sm max-w-none text-foreground">
                <Streamdown>{plan.coverStory}</Streamdown>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="execution-plan">
            <div className="p-6 rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg">Execution Plan</h2>
                <CopyButton text={plan.executionPlan} />
              </div>
              <div className="prose prose-invert prose-sm max-w-none text-foreground">
                <Streamdown>{plan.executionPlan}</Streamdown>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="reveal-script">
            <div className="p-6 rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg">The Reveal Script</h2>
                <CopyButton text={plan.revealScript} />
              </div>
              <div className="prose prose-invert prose-sm max-w-none text-foreground">
                <Streamdown>{plan.revealScript}</Streamdown>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Bottom CTA */}
        <div className="mt-8 p-6 rounded-xl border border-secondary/30 bg-secondary/5 text-center">
          <p className="text-lg font-semibold mb-2">Did you run this plan? 🎛️</p>
          <p className="text-muted-foreground text-sm mb-4">
            Submit your outcome to the gallery and inspire others to pull off the same move.
          </p>
          <Button
            onClick={() => setOutcomeOpen(true)}
            className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold"
          >
            <Trophy className="mr-2 w-4 h-4" />
            Submit My Outcome
          </Button>
        </div>
      </div>
    </div>
  );
}
