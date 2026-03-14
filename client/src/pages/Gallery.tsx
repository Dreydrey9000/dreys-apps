import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Star, ArrowRight, Trophy } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PERSONALITY_TYPES, EVENT_TYPES } from "../../../shared/planTypes";

function PersonalityBadge({ id }: { id: string }) {
  const p = PERSONALITY_TYPES.find((t) => t.id === id);
  if (!p) return <span className="text-xs text-muted-foreground">{id}</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
      {p.emoji} {p.label}
    </span>
  );
}

function EventBadge({ id }: { id: string }) {
  const e = EVENT_TYPES.find((t) => t.id === id);
  if (!e) return <span className="text-xs text-muted-foreground">{id}</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-secondary/10 text-secondary border border-secondary/20">
      {e.emoji} {e.label}
    </span>
  );
}

export default function Gallery() {
  const { data: gallery, isLoading } = trpc.gallery.list.useQuery();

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
              Create Plan
              <ArrowRight className="ml-1.5 w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </nav>

      <div className="container py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-secondary/30 bg-secondary/10 text-secondary text-sm font-medium mb-4">
            <Trophy className="w-3.5 h-3.5" />
            Community Gallery
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Success Stories</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Real people, real surprises, real reactions. Browse plans that actually worked.
          </p>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 rounded-xl border border-border bg-card animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && (!gallery || gallery.length === 0) && (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🎛️</div>
            <h2 className="text-xl font-semibold mb-2">No stories yet</h2>
            <p className="text-muted-foreground mb-6">
              Be the first to run a plan and submit your outcome.
            </p>
            <Link href="/generate">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                Generate Your Plan
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        )}

        {gallery && gallery.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {gallery.map((entry) => (
              <div
                key={entry.outcome.id}
                className="p-5 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors flex flex-col"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <span className="text-3xl">{entry.outcome.reactionEmoji}</span>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < entry.outcome.successRating ? "text-secondary fill-secondary" : "text-muted-foreground"}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Story */}
                <p className="text-sm text-muted-foreground leading-relaxed flex-1 mb-4 line-clamp-4">
                  "{entry.outcome.outcomeStory}"
                </p>

                {/* Plan details */}
                <div className="space-y-2 pt-3 border-t border-border">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Fake:</span>
                    <span className="text-foreground font-medium">{entry.plan.fakeDestination}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Real:</span>
                    <span className="text-secondary font-medium">{entry.plan.realDestination}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <PersonalityBadge id={entry.plan.personalityType} />
                    <EventBadge id={entry.plan.eventType} />
                  </div>
                </div>

                {/* Submitter */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                  <span className="text-xs text-muted-foreground">— {entry.outcome.submitterName}</span>
                  <Link href={`/share/${entry.plan.shareId}`}>
                    <Button variant="ghost" size="sm" className="text-xs text-primary hover:text-primary h-auto py-1 px-2">
                      View plan →
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-16 text-center p-8 rounded-xl border border-primary/20 bg-primary/5">
          <h2 className="text-2xl font-bold mb-2">Ready to create your own?</h2>
          <p className="text-muted-foreground mb-6">
            Takes 2 minutes. The memory lasts forever.
          </p>
          <Link href="/generate">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
              style={{ boxShadow: "0 0 20px oklch(0.65 0.28 290 / 0.4)" }}>
              Generate My Surprise Plan
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
