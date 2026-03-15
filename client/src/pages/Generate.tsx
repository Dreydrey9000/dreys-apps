import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, ArrowRight, Sparkles, Loader2, X, Search, Link2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { PERSONALITY_TYPES } from "../../../shared/planTypes";

const VARK_OPTIONS = [
  {
    id: "visual",
    label: "Visual",
    emoji: "👁️",
    description: "Responds to maps, diagrams, seeing things laid out",
  },
  {
    id: "auditory",
    label: "Auditory",
    emoji: "🎧",
    description: "Responds to sound, music, verbal explanations",
  },
  {
    id: "reading",
    label: "Reading",
    emoji: "📖",
    description: "Detail-oriented, notices inconsistencies, reads everything",
  },
  {
    id: "kinesthetic",
    label: "Kinesthetic",
    emoji: "🤸",
    description: "Trusts gut feeling, learns by doing, physical experience",
  },
];

const DIFFICULTY_OPTIONS = [
  {
    id: "easy",
    label: "Easy",
    emoji: "😊",
    description: "Trusting, doesn't overthink. A casual story works.",
    color: "border-green-500/40 bg-green-500/10 text-green-400",
    selectedColor: "border-green-500 bg-green-500/20",
  },
  {
    id: "medium",
    label: "Medium",
    emoji: "🤔",
    description: "Moderately skeptical. Needs a plausible story with details.",
    color: "border-yellow-500/40 bg-yellow-500/10 text-yellow-400",
    selectedColor: "border-yellow-500 bg-yellow-500/20",
  },
  {
    id: "hard",
    label: "Hard",
    emoji: "🕵️",
    description: "Highly suspicious. Needs multiple layers and contingencies.",
    color: "border-red-500/40 bg-red-500/10 text-red-400",
    selectedColor: "border-red-500 bg-red-500/20",
  },
];

export default function Generate() {
  const [, navigate] = useLocation();

  // Step state
  const [step, setStep] = useState(1);
  const TOTAL_STEPS = 4;

  // Form state
  const [friendName, setFriendName] = useState("");
  const [personalityTypes, setPersonalityTypes] = useState<string[]>([]);
  const [personalitySearch, setPersonalitySearch] = useState("");
  const [varkStyle, setVarkStyle] = useState("");
  const [difficultyRating, setDifficultyRating] = useState("");

  const [fakeDestination, setFakeDestination] = useState("");
  const [realDestination, setRealDestination] = useState("");
  const [eventType, setEventType] = useState("");
  const [eventUrl, setEventUrl] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [situationContext, setSituationContext] = useState("");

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

  const isLoading = generateMutation.isPending;

  const togglePersonality = (id: string) => {
    setPersonalityTypes((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const filteredPersonalities = PERSONALITY_TYPES.filter(
    (p) =>
      p.label.toLowerCase().includes(personalitySearch.toLowerCase()) ||
      p.description.toLowerCase().includes(personalitySearch.toLowerCase())
  );

  const canProceedStep1 = friendName.trim().length > 0 && personalityTypes.length > 0;
  const canProceedStep2 = varkStyle && difficultyRating;
  const canProceedStep3 = fakeDestination.trim().length > 0 && (realDestination.trim().length > 0 || eventUrl.trim().length > 0 || eventDescription.trim().length > 0);
  const canSubmit = canProceedStep1 && canProceedStep2 && canProceedStep3;

  const handleSubmit = () => {
    if (!canSubmit) {
      toast.error("Fill in all required fields first.");
      return;
    }
    generateMutation.mutate({
      friendName,
      personalityTypes,
      fakeDestination,
      realDestination: realDestination || eventDescription || eventUrl,
      eventType: eventType || "custom",
      eventUrl: eventUrl || undefined,
      eventDescription: eventDescription || undefined,
      varkStyle: varkStyle as "visual" | "auditory" | "reading" | "kinesthetic",
      difficultyRating: difficultyRating as "easy" | "medium" | "hard",
      situationContext: situationContext || undefined,
    });
  };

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

      <div className="container py-10 max-w-2xl mx-auto">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>Step {step} of {TOTAL_STEPS}</span>
            <span>{Math.round((step / TOTAL_STEPS) * 100)}% complete</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            {["Who", "How they think", "The plan", "Context"].map((label, i) => (
              <button
                key={label}
                onClick={() => { if (i + 1 <= step) setStep(i + 1); }}
                className={`text-xs font-medium transition-colors ${
                  i + 1 === step ? "text-primary" : i + 1 < step ? "text-muted-foreground hover:text-foreground" : "text-muted-foreground/40"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ============ STEP 1: WHO ============ */}
        {step === 1 && (
          <div className="space-y-7">
            <div>
              <h1 className="text-2xl font-bold mb-1">Who are you surprising?</h1>
              <p className="text-muted-foreground text-sm">Pick their name and personality type(s). You can select multiple.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="friendName" className="text-sm font-semibold">Friend's name</Label>
              <Input
                id="friendName"
                placeholder="e.g., Marcus, Jake, Priya..."
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                className="h-11 bg-card border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">
                  Their vibe
                  <span className="text-muted-foreground font-normal ml-1.5">— pick all that apply</span>
                </Label>
                {personalityTypes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {personalityTypes.map((id) => {
                      const p = PERSONALITY_TYPES.find((t) => t.id === id);
                      return (
                        <span key={id} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30">
                          {p?.emoji} {p?.label}
                          <button onClick={() => togglePersonality(id)} className="ml-0.5 hover:text-white">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search personality types..."
                  value={personalitySearch}
                  onChange={(e) => setPersonalitySearch(e.target.value)}
                  className="pl-8 h-9 bg-muted border-border text-sm text-foreground placeholder:text-muted-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                {filteredPersonalities.map((p) => {
                  const selected = personalityTypes.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePersonality(p.id)}
                      className={`p-3 rounded-xl border text-left transition-all relative ${
                        selected
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      }`}
                    >
                      {selected && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                      <div className="text-xl mb-1">{p.emoji}</div>
                      <div className="text-xs font-semibold text-foreground leading-tight">{p.label}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 leading-tight">{p.description}</div>
                    </button>
                  );
                })}
              </div>

              {filteredPersonalities.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No match — just describe them in the situation context field later.
                </p>
              )}
            </div>

            <Button
              onClick={() => setStep(2)}
              disabled={!canProceedStep1}
              className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold disabled:opacity-40"
            >
              Next: How they think
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        )}

        {/* ============ STEP 2: VARK + DIFFICULTY ============ */}
        {step === 2 && (
          <div className="space-y-7">
            <div>
              <h1 className="text-2xl font-bold mb-1">How does {friendName || "they"} process things?</h1>
              <p className="text-muted-foreground text-sm">This shapes how the AI writes the cover story and execution plan.</p>
            </div>

            {/* VARK */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">
                VARK learning style
                <span className="text-muted-foreground font-normal ml-1.5">— how do they absorb info?</span>
              </Label>
              <div className="grid grid-cols-2 gap-3">
                {VARK_OPTIONS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVarkStyle(v.id)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      varkStyle === v.id
                        ? "border-primary bg-primary/15 text-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    <div className="text-2xl mb-2">{v.emoji}</div>
                    <div className="font-semibold text-sm text-foreground">{v.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5 leading-tight">{v.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold">
                Difficulty rating
                <span className="text-muted-foreground font-normal ml-1.5">— how hard to fool are they?</span>
              </Label>
              <div className="grid grid-cols-3 gap-3">
                {DIFFICULTY_OPTIONS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDifficultyRating(d.id)}
                    className={`p-4 rounded-xl border text-center transition-all ${
                      difficultyRating === d.id
                        ? d.selectedColor + " text-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    <div className="text-2xl mb-1.5">{d.emoji}</div>
                    <div className="font-semibold text-sm text-foreground">{d.label}</div>
                    <div className="text-xs text-muted-foreground mt-1 leading-tight">{d.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1 border-border">
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back
              </Button>
              <Button
                onClick={() => setStep(3)}
                disabled={!canProceedStep2}
                className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold disabled:opacity-40"
              >
                Next: The plan
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ============ STEP 3: THE PLAN ============ */}
        {step === 3 && (
          <div className="space-y-7">
            <div>
              <h1 className="text-2xl font-bold mb-1">The plan itself</h1>
              <p className="text-muted-foreground text-sm">Where they think they're going vs. where they're actually going.</p>
            </div>

            {/* Fake destination */}
            <div className="space-y-2">
              <Label htmlFor="fakeDestination" className="text-sm font-semibold">
                Where do they <span className="text-primary">think</span> they're going?
              </Label>
              <Input
                id="fakeDestination"
                placeholder="e.g., McDonald's, Trader Joe's, a quick errand, your friend's place..."
                value={fakeDestination}
                onChange={(e) => setFakeDestination(e.target.value)}
                className="h-11 bg-card border-border text-foreground placeholder:text-muted-foreground focus:border-primary"
              />
              <div className="flex flex-wrap gap-1.5 mt-1">
                {["McDonald's", "Trader Joe's", "Target", "A quick errand", "Taco Bell", "CVS"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setFakeDestination(s)}
                    className="text-xs px-2.5 py-1 rounded-full border border-border bg-muted text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Real destination — fully open */}
            <div className="space-y-3 p-4 rounded-xl border border-secondary/30 bg-secondary/5">
              <Label className="text-sm font-semibold">
                Where are they <span className="text-secondary">actually</span> going?
                <span className="text-muted-foreground font-normal ml-1.5">— describe it, paste a link, or both</span>
              </Label>

              <div className="space-y-2">
                <Input
                  placeholder="Describe it: e.g., Subtronics concert, rooftop bar, escape room, my cousin's wedding..."
                  value={realDestination}
                  onChange={(e) => setRealDestination(e.target.value)}
                  className="h-11 bg-card border-border text-foreground placeholder:text-muted-foreground focus:border-secondary"
                />
              </div>

              <div className="space-y-2">
                <div className="relative">
                  <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Paste a link: Yelp, Google Maps, Ticketmaster, Instagram, anything..."
                    value={eventUrl}
                    onChange={(e) => setEventUrl(e.target.value)}
                    className="pl-8 h-11 bg-card border-border text-foreground placeholder:text-muted-foreground focus:border-secondary"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Textarea
                  placeholder="Extra context about the event (optional): vibe, dress code, who else is coming, what makes it special..."
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  className="bg-card border-border text-foreground placeholder:text-muted-foreground focus:border-secondary min-h-[80px] text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(2)} className="flex-1 border-border">
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back
              </Button>
              <Button
                onClick={() => setStep(4)}
                disabled={!canProceedStep3}
                className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold disabled:opacity-40"
              >
                Next: Context
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ============ STEP 4: CONTEXT + GENERATE ============ */}
        {step === 4 && (
          <div className="space-y-7">
            <div>
              <h1 className="text-2xl font-bold mb-1">Any extra context?</h1>
              <p className="text-muted-foreground text-sm">
                Already told them something? Constraints? Weird dynamics? Dump it all here — the AI will work around it.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="situationContext" className="text-sm font-semibold">
                Situation context
                <span className="text-muted-foreground font-normal ml-1.5">— optional but makes the plan way better</span>
              </Label>
              <Textarea
                id="situationContext"
                placeholder={`Examples:\n• "I already told him we're going to Target to grab something for my mom"\n• "He's been stressed about work all week so I need a low-key opening"\n• "His girlfriend is in on it and will be at the venue already"\n• "We're driving 45 min so I need to fill that time"\n• "He's on a diet so don't reference food too much"`}
                value={situationContext}
                onChange={(e) => setSituationContext(e.target.value)}
                className="bg-card border-border text-foreground placeholder:text-muted-foreground focus:border-primary min-h-[160px] text-sm"
                maxLength={2000}
              />
              <p className="text-xs text-muted-foreground text-right">{situationContext.length}/2000</p>
            </div>

            {/* Summary */}
            <div className="p-4 rounded-xl border border-border bg-card space-y-2 text-sm">
              <p className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-2">Plan summary</p>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Friend</span>
                <span className="font-medium">{friendName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Personalities</span>
                <span className="font-medium text-right max-w-[60%]">
                  {personalityTypes.map((id) => PERSONALITY_TYPES.find((p) => p.id === id)?.label).join(", ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">VARK</span>
                <span className="font-medium capitalize">{varkStyle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Difficulty</span>
                <span className="font-medium capitalize">{difficultyRating}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fake destination</span>
                <span className="font-medium">{fakeDestination}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Real destination</span>
                <span className="font-medium text-secondary text-right max-w-[60%] truncate">
                  {realDestination || eventDescription || eventUrl}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(3)} className="border-border" disabled={isLoading}>
                <ArrowLeft className="mr-2 w-4 h-4" />
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isLoading || !canSubmit}
                className="flex-1 h-14 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
                style={!isLoading ? { boxShadow: "0 0 20px oklch(0.65 0.28 290 / 0.4)" } : {}}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 w-5 h-5" />
                    Generate Surprise Plan
                  </>
                )}
              </Button>
            </div>
            {isLoading && (
              <p className="text-center text-sm text-muted-foreground -mt-4">
                AI is crafting your airtight plan... ~15 seconds
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
