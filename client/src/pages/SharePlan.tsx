import { useState } from "react";
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Copy, Check, Share2, Loader2, Twitter, ExternalLink } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Streamdown } from "streamdown";
import { PERSONALITY_TYPES, EVENT_TYPES } from "../../../shared/planTypes";

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied!");
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5 border-border hover:border-primary/50">
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
      {label ?? "Copy"}
    </Button>
  );
}

export default function SharePlan() {
  const { shareId } = useParams<{ shareId: string }>();

  const { data: plan, isLoading } = trpc.plan.getByShareId.useQuery(
    { shareId: shareId ?? "" },
    { enabled: !!shareId }
  );

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const personality = PERSONALITY_TYPES.find((p) => p.id === plan?.personalityType);
  const eventType = EVENT_TYPES.find((e) => e.id === plan?.eventType);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Surprise plan for ${plan?.friendName}`,
          text: `Check out this surprise plan I made on Roommate Maxxing! Told them it was ${plan?.fakeDestination} but it's actually ${plan?.realDestination} 🎉`,
          url: shareUrl,
        });
      } catch {
        // cancelled
      }
    } else {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied!");
    }
  };

  const tweetText = plan
    ? `Just generated the most airtight surprise plan on Roommate Maxxing 🎛️\n\nTold ${plan.friendName} we're going to ${plan.fakeDestination}...\n\nActually taking them to ${plan.realDestination} 👀\n\n${shareUrl}`
    : "";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading plan...</p>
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
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1.5">
                <ArrowLeft className="w-4 h-4" />
                Home
              </Button>
            </Link>
            <span className="font-bold text-lg" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              <span className="text-primary">Roommate</span>
              <span className="text-secondary"> Maxxing</span>
            </span>
          </div>
          <Link href="/generate">
            <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
              Make My Own
            </Button>
          </Link>
        </div>
      </nav>

      <div className="container py-10 max-w-3xl mx-auto">
        {/* Share card */}
        <div className="mb-8 p-6 rounded-xl border border-primary/30 bg-card"
          style={{ boxShadow: "0 0 30px oklch(0.65 0.28 290 / 0.1)" }}>
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Surprise Plan</div>
              <h1 className="text-2xl font-bold">
                For <span className="text-primary">{plan.friendName}</span>
              </h1>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleShare} className="gap-1.5 border-border hover:border-primary/50">
                <Share2 className="w-3.5 h-3.5" />
                Share
              </Button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" size="sm" className="gap-1.5 border-border hover:border-primary/50">
                  <Twitter className="w-3.5 h-3.5" />
                  Tweet
                </Button>
              </a>
            </div>
          </div>

          {/* Plan summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3 rounded-lg bg-muted">
              <div className="text-xs text-muted-foreground mb-1">They think it's</div>
              <div className="font-semibold text-foreground">{plan.fakeDestination}</div>
            </div>
            <div className="p-3 rounded-lg bg-secondary/10 border border-secondary/20">
              <div className="text-xs text-secondary mb-1">Actually going to</div>
              <div className="font-semibold text-secondary">{plan.realDestination}</div>
            </div>
            <div className="p-3 rounded-lg bg-muted">
              <div className="text-xs text-muted-foreground mb-1">Personality</div>
              <div className="font-semibold text-foreground">
                {personality ? `${personality.emoji} ${personality.label}` : plan.personalityType}
              </div>
            </div>
          </div>

          {eventType && (
            <div className="mt-3">
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-secondary/10 text-secondary border border-secondary/20">
                {eventType.emoji} {eventType.label}
              </span>
            </div>
          )}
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

        {/* CTA */}
        <div className="mt-8 p-6 rounded-xl border border-primary/20 bg-primary/5 text-center">
          <p className="font-semibold text-lg mb-2">Want to surprise someone too?</p>
          <p className="text-muted-foreground text-sm mb-4">
            Generate your own AI-powered surprise plan in 2 minutes — free.
          </p>
          <Link href="/generate">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
              style={{ boxShadow: "0 0 20px oklch(0.65 0.28 290 / 0.4)" }}>
              Generate My Plan
              <ExternalLink className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
