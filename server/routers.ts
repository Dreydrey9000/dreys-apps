import { z } from "zod";
import { nanoid } from "nanoid";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import {
  createSurprisePlan,
  getSurprisePlanByShareId,
  getUserPlans,
  getPublicGallery,
  submitOutcome,
  getOutcomesForPlan,
  getSurprisePlanById,
} from "./db";

const personalityDescriptions: Record<string, string> = {
  "introverted-gamer": "an introverted gamer who prefers staying in, playing games, and avoids large crowds",
  "homebody": "a homebody who loves comfort, cozy nights in, and gets anxious about spontaneous plans",
  "workaholic": "a workaholic who is always stressed about deadlines and rarely takes time off",
  "gym-bro": "a gym bro who is obsessed with fitness, protein shakes, and early bedtimes",
  "bookworm": "a bookworm who loves quiet environments, reading, and intellectual conversations",
  "social-butterfly": "a social butterfly who loves people but needs to mentally prepare for big events",
  "skeptic": "a skeptic who questions everything, is hard to surprise, and always suspects ulterior motives",
  "adventurer": "an adventurer who loves new experiences but gets suspicious when plans seem too simple",
};

const varkDescriptions: Record<string, string> = {
  "visual": "VISUAL learner — responds best to maps, diagrams, visual cues, and seeing things laid out. Use spatial references, describe what they'll SEE.",
  "auditory": "AUDITORY learner — responds to sound, music, conversation, and verbal explanations. Reference what they'll HEAR and talk through things out loud.",
  "reading": "READING/WRITING learner — detail-oriented, likes written plans, lists, and text. They read everything carefully and notice inconsistencies.",
  "kinesthetic": "KINESTHETIC learner — learns by doing, responds to physical sensations and movement. They trust their gut feeling and physical experience.",
};

const difficultyContext: Record<string, string> = {
  "easy": "EASY difficulty — this person is generally trusting and doesn't overthink things. A simple, casual cover story will work. Keep it low-effort and natural.",
  "medium": "MEDIUM difficulty — this person is moderately skeptical. The cover story needs to be plausible with a couple of supporting details. Anticipate 1-2 probing questions.",
  "hard": "HARD difficulty — this person is highly suspicious and analytical. The cover story needs multiple layers, pre-planted details, and contingency responses for tough questions. This requires careful orchestration.",
};

export type ExecutionStep = {
  id: string;
  timing: string;
  phase: "prep" | "depart" | "transit" | "arrival" | "reveal";
  action: string;
  dialogue: string;
  checkpoint: string;
  icon: string;
};

async function generateSurprisePlan(input: {
  friendName: string;
  personalityTypes: string[];
  fakeDestination: string;
  realDestination: string;
  eventType: string;
  eventUrl?: string;
  eventDescription?: string;
  varkStyle?: string;
  difficultyRating?: string;
  situationContext?: string;
}) {
  const personalityDescs = input.personalityTypes
    .map((p) => personalityDescriptions[p] ?? p)
    .join("; and also ");

  const varkDesc = input.varkStyle ? varkDescriptions[input.varkStyle] ?? "" : "";
  const diffDesc = input.difficultyRating ? difficultyContext[input.difficultyRating] ?? "" : "";

  const eventInfo = input.eventUrl
    ? `Real destination URL/link: ${input.eventUrl}${input.eventDescription ? `. Additional context: ${input.eventDescription}` : ""}`
    : input.eventDescription
    ? `Real destination description: ${input.eventDescription}`
    : `Real destination: ${input.realDestination} (${input.eventType})`;

  const situationNote = input.situationContext
    ? `\nIMPORTANT SITUATION CONTEXT (must be incorporated into the plan): ${input.situationContext}`
    : "";

  // ============================================================
  // FULL AI PROMPT — transparent and tweakable
  // ============================================================
  const systemPrompt = `You are the world's best surprise outing strategist. You specialize in helping people pull off elaborate, convincing surprise outings for their friends. You write in a fun, direct, conversational tone with humor and psychological precision. You understand human behavior deeply and craft plans that account for the specific personality, learning style, and skepticism level of the target.

Your output is always structured, scannable, and immediately actionable. No fluff. No vague advice. Specific words, specific timing, specific contingency responses.`;

  const userPrompt = `Create a complete surprise plan for this scenario:

FRIEND INFO:
- Name: ${input.friendName}
- Personality: ${personalityDescs}
${varkDesc ? `- Learning/Processing Style: ${varkDesc}` : ""}
${diffDesc ? `- Difficulty Level: ${diffDesc}` : ""}

PLAN DETAILS:
- Fake destination (what they think): ${input.fakeDestination}
- ${eventInfo}${situationNote}

Return a JSON object with exactly these four fields:

{
  "coverStory": "3-4 paragraphs. Written as direct instructions to the person running the plan. Include: (1) The core narrative to use, (2) Specific casual details to drop in conversation beforehand to make it believable, (3) Exact responses to the 2-3 most likely skeptical questions ${input.friendName} will ask based on their personality, (4) What NOT to say or do that would blow the cover. Tailor language and details to their ${input.varkStyle ?? 'general'} processing style.",

  "revealScript": "The reveal moment. Include: (1) Exact timing and location for the reveal (be specific — in the parking lot? at the door? when they see the sign?), (2) The exact words to say — write it as actual dialogue, (3) How to handle their specific personality's likely reaction (excitement vs shock vs skepticism), (4) 2-3 follow-up lines to keep the energy high, (5) Success indicators — what a perfect reaction looks like for this person.",

  "executionSteps": [
    {
      "id": "step-1",
      "timing": "2 days before",
      "phase": "prep",
      "action": "What to do in this step",
      "dialogue": "Exact words to say (or empty string if no dialogue needed)",
      "checkpoint": "How to verify this step succeeded / what to watch for",
      "icon": "single emoji representing this step"
    }
  ],

  "coverStoryShort": "One sentence. The exact casual text message or verbal invite to send. Example: 'Yo wanna grab Chipotle tonight? I gotta run an errand anyway'"
}

For executionSteps: create 6-9 steps covering the full arc from initial invite to the reveal moment. Use these phases in order: prep → depart → transit → arrival → reveal. Each step must have specific, actionable dialogue and a concrete checkpoint. Make the steps scannable and punchy — no paragraph-length descriptions.

Tailor everything to ${input.friendName}'s personality (${personalityDescs}) and difficulty level. The cover story must be airtight.`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "surprise_plan_v2",
        strict: true,
        schema: {
          type: "object",
          properties: {
            coverStory: { type: "string" },
            revealScript: { type: "string" },
            coverStoryShort: { type: "string" },
            executionSteps: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  timing: { type: "string" },
                  phase: { type: "string", enum: ["prep", "depart", "transit", "arrival", "reveal"] },
                  action: { type: "string" },
                  dialogue: { type: "string" },
                  checkpoint: { type: "string" },
                  icon: { type: "string" },
                },
                required: ["id", "timing", "phase", "action", "dialogue", "checkpoint", "icon"],
                additionalProperties: false,
              },
            },
          },
          required: ["coverStory", "revealScript", "coverStoryShort", "executionSteps"],
          additionalProperties: false,
        },
      },
    },
  });

  const rawContent = response.choices[0]?.message?.content;
  if (!rawContent) throw new Error("No response from AI");
  const content = typeof rawContent === "string" ? rawContent : JSON.stringify(rawContent);

  const parsed = JSON.parse(content) as {
    coverStory: string;
    revealScript: string;
    coverStoryShort: string;
    executionSteps: ExecutionStep[];
  };

  return parsed;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  plan: router({
    generate: publicProcedure
      .input(
        z.object({
          friendName: z.string().min(1).max(128),
          personalityTypes: z.array(z.string()).min(1),
          fakeDestination: z.string().min(1).max(256),
          realDestination: z.string().min(1).max(256),
          eventType: z.string().min(1).max(128),
          eventUrl: z.string().optional(),
          eventDescription: z.string().optional(),
          varkStyle: z.enum(["visual", "auditory", "reading", "kinesthetic"]).optional(),
          difficultyRating: z.enum(["easy", "medium", "hard"]).optional(),
          situationContext: z.string().max(2000).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const generated = await generateSurprisePlan(input);
        const shareId = nanoid(12);

        const plan = await createSurprisePlan({
          userId: ctx.user?.id ?? null,
          shareId,
          friendName: input.friendName,
          personalityType: input.personalityTypes[0] ?? "custom",
          personalityTypes: JSON.stringify(input.personalityTypes),
          fakeDestination: input.fakeDestination,
          realDestination: input.realDestination,
          eventType: input.eventType,
          eventUrl: input.eventUrl ?? null,
          eventDescription: input.eventDescription ?? null,
          varkStyle: input.varkStyle ?? null,
          difficultyRating: input.difficultyRating ?? null,
          situationContext: input.situationContext ?? null,
          coverStory: generated.coverStory,
          executionPlan: generated.coverStoryShort, // short version in executionPlan field for backward compat
          revealScript: generated.revealScript,
          executionSteps: JSON.stringify(generated.executionSteps),
          isPublic: false,
        });

        return plan;
      }),

    getByShareId: publicProcedure
      .input(z.object({ shareId: z.string() }))
      .query(async ({ input }) => {
        const plan = await getSurprisePlanByShareId(input.shareId);
        if (!plan) throw new Error("Plan not found");
        return plan;
      }),

    regenerate: publicProcedure
      .input(z.object({ shareId: z.string() }))
      .mutation(async ({ input }) => {
        const existing = await getSurprisePlanByShareId(input.shareId);
        if (!existing) throw new Error("Plan not found");

        const personalityTypes = existing.personalityTypes
          ? (JSON.parse(existing.personalityTypes) as string[])
          : [existing.personalityType];

        const generated = await generateSurprisePlan({
          friendName: existing.friendName,
          personalityTypes,
          fakeDestination: existing.fakeDestination,
          realDestination: existing.realDestination,
          eventType: existing.eventType,
          eventUrl: existing.eventUrl ?? undefined,
          eventDescription: existing.eventDescription ?? undefined,
          varkStyle: (existing.varkStyle as "visual" | "auditory" | "reading" | "kinesthetic") ?? undefined,
          difficultyRating: (existing.difficultyRating as "easy" | "medium" | "hard") ?? undefined,
          situationContext: existing.situationContext ?? undefined,
        });

        // Update the plan in DB
        const { getDb } = await import("./db");
        const db = await getDb();
        if (db) {
          const { surprisePlans } = await import("../drizzle/schema");
          const { eq } = await import("drizzle-orm");
          await db
            .update(surprisePlans)
            .set({
              coverStory: generated.coverStory,
              executionPlan: generated.coverStoryShort,
              revealScript: generated.revealScript,
              executionSteps: JSON.stringify(generated.executionSteps),
            })
            .where(eq(surprisePlans.shareId, input.shareId));
        }

        return { success: true };
      }),

    myPlans: protectedProcedure.query(async ({ ctx }) => {
      return getUserPlans(ctx.user.id);
    }),

    submitOutcome: publicProcedure
      .input(
        z.object({
          planId: z.number(),
          submitterName: z.string().min(1).max(128),
          successRating: z.number().min(1).max(5),
          outcomeStory: z.string().min(10).max(2000),
          reactionEmoji: z.string().max(8).default("🎉"),
        })
      )
      .mutation(async ({ input }) => {
        const plan = await getSurprisePlanById(input.planId);
        if (!plan) throw new Error("Plan not found");

        await submitOutcome({
          planId: input.planId,
          submitterName: input.submitterName,
          successRating: input.successRating,
          outcomeStory: input.outcomeStory,
          reactionEmoji: input.reactionEmoji,
        });

        return { success: true };
      }),

    getOutcomes: publicProcedure
      .input(z.object({ planId: z.number() }))
      .query(async ({ input }) => {
        return getOutcomesForPlan(input.planId);
      }),
  }),

  gallery: router({
    list: publicProcedure.query(async () => {
      return getPublicGallery(24);
    }),
  }),
});

export type AppRouter = typeof appRouter;
