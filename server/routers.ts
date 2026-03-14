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

const PERSONALITY_TYPES = [
  "introverted-gamer",
  "homebody",
  "workaholic",
  "gym-bro",
  "bookworm",
  "social-butterfly",
  "skeptic",
  "adventurer",
] as const;

const EVENT_TYPES = [
  "rave",
  "concert",
  "sports-game",
  "comedy-show",
  "escape-room",
  "rooftop-party",
  "food-tour",
  "karaoke",
  "bowling",
  "arcade",
] as const;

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

async function generateSurprisePlan(input: {
  friendName: string;
  personalityType: string;
  fakeDestination: string;
  realDestination: string;
  eventType: string;
}) {
  const personalityDesc = personalityDescriptions[input.personalityType] ?? input.personalityType;

  const systemPrompt = `You are the world's best surprise party strategist. You specialize in helping people pull off elaborate, convincing surprise outings for their friends. You write in a fun, conversational tone with a mix of humor and practicality. You understand human psychology and know how to craft believable cover stories tailored to specific personality types.`;

  const userPrompt = `Create a complete surprise plan for the following scenario:

- Friend's name: ${input.friendName}
- Friend's personality: ${personalityDesc}
- Fake destination (what they think): ${input.fakeDestination}
- Real destination (the actual surprise): ${input.realDestination}
- Event type: ${input.eventType}

Return a JSON object with exactly these three fields:

{
  "coverStory": "A detailed, convincing cover story narrative (3-5 paragraphs). Include specific talking points, how to handle skeptical questions, and what details to mention casually to make it believable. Write it as instructions to the person executing the plan, not as a script to read aloud.",
  
  "executionPlan": "A step-by-step execution plan formatted as numbered steps. Each step should include: the timing (e.g., '2 hours before', '30 minutes before', 'In the car'), what to say or do, and a checkpoint to verify the surprise is still intact. Include at least 6-8 steps covering from initial invite to arrival at real destination.",
  
  "revealScript": "The reveal moment script. Include: the exact moment to reveal (timing and location), suggested words to say, how to handle different reactions based on the friend's personality, and 2-3 follow-up lines to keep the energy high. End with a 'success indicators' section listing signs the surprise landed perfectly."
}

Make it specific, funny where appropriate, and psychologically tailored to ${input.friendName}'s personality type. The cover story should be airtight.`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "surprise_plan",
        strict: true,
        schema: {
          type: "object",
          properties: {
            coverStory: { type: "string", description: "The cover story narrative" },
            executionPlan: { type: "string", description: "Step-by-step execution plan" },
            revealScript: { type: "string", description: "The reveal moment script" },
          },
          required: ["coverStory", "executionPlan", "revealScript"],
          additionalProperties: false,
        },
      },
    },
  });

  const rawContent = response.choices[0]?.message?.content;
  if (!rawContent) throw new Error("No response from AI");
  const content = typeof rawContent === 'string' ? rawContent : JSON.stringify(rawContent);

  const parsed = JSON.parse(content) as {
    coverStory: string;
    executionPlan: string;
    revealScript: string;
  };

  return parsed;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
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
          personalityType: z.string().min(1).max(64),
          fakeDestination: z.string().min(1).max(256),
          realDestination: z.string().min(1).max(256),
          eventType: z.string().min(1).max(64),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const generated = await generateSurprisePlan(input);
        const shareId = nanoid(12);

        const plan = await createSurprisePlan({
          userId: ctx.user?.id ?? null,
          shareId,
          friendName: input.friendName,
          personalityType: input.personalityType,
          fakeDestination: input.fakeDestination,
          realDestination: input.realDestination,
          eventType: input.eventType,
          coverStory: generated.coverStory,
          executionPlan: generated.executionPlan,
          revealScript: generated.revealScript,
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
        // Verify plan exists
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

  meta: router({
    personalityTypes: publicProcedure.query(() => PERSONALITY_TYPES),
    eventTypes: publicProcedure.query(() => EVENT_TYPES),
  }),
});

export type AppRouter = typeof appRouter;
