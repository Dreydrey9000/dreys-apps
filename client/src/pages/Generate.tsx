import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { PERSONALITY_TYPES, EVENT_TYPES, FAKE_DESTINATION_SUGGESTIONS, REAL_DESTINATION_SUGGESTIONS } from "../../../shared/planTypes";

export default function Generate() {
  const [, navigate] = useLocation();
  const [friendName, setFriendName] = useState("");
  const [personalityType, setPersonalityType] = useState("");
  const [fakeDestination, setFakeDestination] = useState("");
  const [realDestination, setRealDestination] = useState("");
  const [eventType, setEventType] = useState("");

  const generateMutation = trpc.plan.generate.useMutation({
    onSuccess: (plan) => {
      if (plan?.shareId) {
        navigate(`/results/${plan.shareId}`);
      }
    },
    onError: (err) => {
      toast.error("Failed to generate plan: " + err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendName || !personalityType || !fakeDestination || !realDestination || !eventType) {
      toast.error("Fill in all fields to generate your plan.");
      return;
    }
    generateMutation.mutate({ friendName, personalityType, fakeDestination, realDestination, eventType });
  };

  const isLoading = generateMutation.isPending;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="border-b border-border/50 px-4 py-4">
        <div className="container flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1.5">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </Link>
          <span className="font-bold text-lg" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            <span className="text-primary">Roommate</span>
            <span className="text-secondary"> Maxxing</span>
          </span>
        </div>
      </nav>

      <div className="container py-12 max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            AI Plan Generator
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Build your surprise plan</h1>
          <p className="text-muted-foreground">
            Tell us about your friend and where you're actually taking them. We'll handle the rest.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Friend's name */}
          <div className="space-y-2">
            <Label htmlFor="friendName" className="text-base font-semibold">
              What's your friend's name?
            </Label>
            <Input
              id="friendName"
              placeholder="e.g., Marcus, Jake, Priya..."
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
              className="h-12 bg-card border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
              disabled={isLoading}
            />
          </div>

          {/* Personality type */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              What's their vibe? <span className="text-muted-foreground font-normal text-sm">(pick the closest one)</span>
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PERSONALITY_TYPES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPersonalityType(p.id)}
                  disabled={isLoading}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    personalityType === p.id
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  <div className="text-2xl mb-1.5">{p.emoji}</div>
                  <div className="text-xs font-semibold leading-tight text-foreground">{p.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 leading-tight">{p.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Fake destination */}
          <div className="space-y-2">
            <Label htmlFor="fakeDestination" className="text-base font-semibold">
              Where do they <span className="text-primary">think</span> they're going?
            </Label>
            <Input
              id="fakeDestination"
              placeholder="e.g., McDonald's, Trader Joe's, a quick errand..."
              value={fakeDestination}
              onChange={(e) => setFakeDestination(e.target.value)}
              className="h-12 bg-card border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
              disabled={isLoading}
            />
            <div className="flex flex-wrap gap-2 mt-2">
              {FAKE_DESTINATION_SUGGESTIONS.slice(0, 6).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFakeDestination(s)}
                  disabled={isLoading}
                  className="text-xs px-2.5 py-1 rounded-full border border-border bg-muted text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Real destination */}
          <div className="space-y-2">
            <Label htmlFor="realDestination" className="text-base font-semibold">
              Where are they <span className="text-secondary">actually</span> going?
            </Label>
            <Input
              id="realDestination"
              placeholder="e.g., Subtronics concert, NBA game, rooftop bar..."
              value={realDestination}
              onChange={(e) => setRealDestination(e.target.value)}
              className="h-12 bg-card border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
              disabled={isLoading}
            />
            <div className="flex flex-wrap gap-2 mt-2">
              {REAL_DESTINATION_SUGGESTIONS.slice(0, 6).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRealDestination(s)}
                  disabled={isLoading}
                  className="text-xs px-2.5 py-1 rounded-full border border-border bg-muted text-muted-foreground hover:border-secondary/50 hover:text-foreground transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Event type */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              What type of event is it?
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {EVENT_TYPES.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setEventType(e.id)}
                  disabled={isLoading}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    eventType === e.id
                      ? "border-secondary bg-secondary/10 text-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-secondary/40 hover:text-foreground"
                  }`}
                >
                  <div className="text-xl mb-1">{e.emoji}</div>
                  <div className="text-xs font-medium leading-tight text-foreground">{e.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <Button
              type="submit"
              size="lg"
              disabled={isLoading || !friendName || !personalityType || !fakeDestination || !realDestination || !eventType}
              className="w-full h-14 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
              style={!isLoading ? { boxShadow: "0 0 20px oklch(0.65 0.28 290 / 0.4)" } : {}}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                  Generating your plan...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 w-5 h-5" />
                  Generate Surprise Plan
                  <ArrowRight className="ml-2 w-5 h-5" />
                </>
              )}
            </Button>
            {isLoading && (
              <p className="text-center text-sm text-muted-foreground mt-3">
                AI is crafting your airtight cover story... this takes ~10 seconds
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
