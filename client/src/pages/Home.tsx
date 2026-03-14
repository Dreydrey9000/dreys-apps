import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Shield, Zap, Users, Star } from "lucide-react";
import { trpc } from "@/lib/trpc";

const steps = [
  {
    number: "01",
    title: "Pick their personality",
    description: "Choose from 8 personality presets — from the Introverted Gamer to the Skeptic. The AI tailors everything to who they are.",
    icon: "🎭",
  },
  {
    number: "02",
    title: "Set the fake & real destination",
    description: "Tell us where they think they're going (McDonald's) and where they're actually going (Subtronics show).",
    icon: "📍",
  },
  {
    number: "03",
    title: "Get your AI-powered plan",
    description: "Receive a bulletproof cover story, step-by-step execution guide, and a dramatic reveal script.",
    icon: "🤖",
  },
  {
    number: "04",
    title: "Execute & share the outcome",
    description: "Run the plan, watch their reaction, then submit your success story to the gallery.",
    icon: "🎉",
  },
];

const features = [
  {
    icon: <Shield className="w-5 h-5" />,
    title: "Airtight Cover Stories",
    description: "AI-crafted narratives with talking points for every skeptical question they might throw at you.",
  },
  {
    icon: <Zap className="w-5 h-5" />,
    title: "Step-by-Step Execution",
    description: "Timed checkpoints, dialogue suggestions, and contingency plans so nothing goes sideways.",
  },
  {
    icon: <Sparkles className="w-5 h-5" />,
    title: "Dramatic Reveal Scripts",
    description: "The perfect words for the perfect moment, calibrated to their personality type.",
  },
  {
    icon: <Users className="w-5 h-5" />,
    title: "Community Gallery",
    description: "Browse real surprise stories, success ratings, and reactions from people who pulled it off.",
  },
];

export default function Home() {
  const { data: gallery } = trpc.gallery.list.useQuery();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="border-b border-border/50 px-4 py-4">
        <div className="container flex items-center justify-between">
          <Link href="/">
            <span className="font-bold text-xl tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              <span className="text-primary">Roommate</span>
              <span className="text-secondary"> Maxxing</span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/gallery">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                Gallery
              </Button>
            </Link>
            <Link href="/generate">
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                Start Planning
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 py-24 md:py-36">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10"
            style={{ background: "radial-gradient(circle, oklch(0.65 0.28 290), transparent)" }} />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-10"
            style={{ background: "radial-gradient(circle, oklch(0.85 0.18 90), transparent)" }} />
        </div>

        <div className="container relative text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Inspired by the viral Roommate Maxxing series
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
            Tell them it's{" "}
            <span style={{
              background: "linear-gradient(135deg, oklch(0.65 0.28 290), oklch(0.85 0.18 90))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
              McDonald's.
            </span>
            <br />
            Take them to a{" "}
            <span style={{
              background: "linear-gradient(135deg, oklch(0.85 0.18 90), oklch(0.65 0.28 290))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
              rave.
            </span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            AI-powered surprise plan generator. Get a bulletproof cover story, step-by-step execution guide,
            and a perfect reveal script — all tailored to your friend's personality.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/generate">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 h-12 font-semibold"
                style={{ boxShadow: "0 0 20px oklch(0.65 0.28 290 / 0.4)" }}>
                Generate My Plan
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link href="/gallery">
              <Button size="lg" variant="outline" className="text-base px-8 h-12 border-border hover:border-primary/50">
                See Success Stories
              </Button>
            </Link>
          </div>

          {/* Social proof */}
          <div className="flex items-center justify-center gap-6 mt-12 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-secondary fill-secondary" />
              <span>4.9/5 success rate</span>
            </div>
            <div className="w-px h-4 bg-border" />
            <div>{gallery?.length ?? 0}+ plans generated</div>
            <div className="w-px h-4 bg-border" />
            <div>100% free</div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 py-20 border-t border-border/50">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How it works</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Four steps from "wanna grab McDonald's?" to the most memorable night of their life.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div key={step.number} className="relative p-6 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors">
                <div className="text-4xl mb-4">{step.icon}</div>
                <div className="text-xs font-mono text-primary font-semibold mb-2">{step.number}</div>
                <h3 className="font-semibold text-lg mb-2 text-card-foreground">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-20 border-t border-border/50">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Every detail,{" "}
                <span style={{
                  background: "linear-gradient(135deg, oklch(0.65 0.28 290), oklch(0.85 0.18 90))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}>
                  handled.
                </span>
              </h2>
              <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
                The AI doesn't just give you a vague idea. It writes the actual words to say,
                the timing for every step, and how to handle their specific personality when they get suspicious.
              </p>
              <Link href="/generate">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Try it free
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {features.map((feature) => (
                <div key={feature.title} className="p-5 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-3">
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold mb-1.5 text-card-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Gallery preview */}
      {gallery && gallery.length > 0 && (
        <section className="px-4 py-20 border-t border-border/50">
          <div className="container">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-bold mb-2">Recent wins</h2>
                <p className="text-muted-foreground">Real stories from people who pulled it off.</p>
              </div>
              <Link href="/gallery">
                <Button variant="outline" className="border-border hover:border-primary/50">
                  View all
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {gallery.slice(0, 3).map((entry) => (
                <div key={entry.outcome.id} className="p-5 rounded-xl border border-border bg-card">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">{entry.outcome.reactionEmoji}</span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: entry.outcome.successRating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 text-secondary fill-secondary" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-3 leading-relaxed">
                    "{entry.outcome.outcomeStory}"
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>— {entry.outcome.submitterName}</span>
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {entry.plan.realDestination}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="px-4 py-24 border-t border-border/50">
        <div className="container text-center max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Your roommate deserves better than Netflix tonight.
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Takes 2 minutes to generate. Takes 0 minutes for them to forget it.
          </p>
          <Link href="/generate">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-10 h-12 font-semibold"
              style={{ boxShadow: "0 0 20px oklch(0.65 0.28 290 / 0.4)" }}>
              Generate My Surprise Plan
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 px-4 py-8">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <span>
            <span className="text-primary font-semibold">Roommate Maxxing</span> — inspired by{" "}
            <a href="https://www.tiktok.com/@alyxrlee" target="_blank" rel="noopener noreferrer"
              className="text-primary hover:underline">@alyxrlee</a>
          </span>
          <span>Built for the culture 🎛️</span>
        </div>
      </footer>
    </div>
  );
}
