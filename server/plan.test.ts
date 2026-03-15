import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the db module
vi.mock("./db", () => ({
  createSurprisePlan: vi.fn().mockResolvedValue({
    id: 1,
    shareId: "test-share-id",
    userId: null,
    friendName: "Marcus",
    personalityType: "introverted-gamer",
    fakeDestination: "McDonald's",
    realDestination: "Subtronics concert",
    eventType: "rave",
    coverStory: "Mock cover story",
    executionPlan: "Mock execution plan",
    revealScript: "Mock reveal script",
    isPublic: false,
    createdAt: new Date(),
  }),
  getSurprisePlanByShareId: vi.fn().mockResolvedValue({
    id: 1,
    shareId: "test-share-id",
    userId: null,
    friendName: "Marcus",
    personalityType: "introverted-gamer",
    fakeDestination: "McDonald's",
    realDestination: "Subtronics concert",
    eventType: "rave",
    coverStory: "Mock cover story",
    executionPlan: "Mock execution plan",
    revealScript: "Mock reveal script",
    isPublic: false,
    createdAt: new Date(),
  }),
  getSurprisePlanById: vi.fn().mockResolvedValue({
    id: 1,
    shareId: "test-share-id",
    userId: null,
    friendName: "Marcus",
    personalityType: "introverted-gamer",
    fakeDestination: "McDonald's",
    realDestination: "Subtronics concert",
    eventType: "rave",
    coverStory: "Mock cover story",
    executionPlan: "Mock execution plan",
    revealScript: "Mock reveal script",
    isPublic: false,
    createdAt: new Date(),
  }),
  getUserPlans: vi.fn().mockResolvedValue([]),
  getPublicGallery: vi.fn().mockResolvedValue([]),
  submitOutcome: vi.fn().mockResolvedValue(undefined),
  getOutcomesForPlan: vi.fn().mockResolvedValue([]),
}));

// Mock the LLM
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: JSON.stringify({
            coverStory: "You casually mention you're craving McDonald's and need to make a quick stop. Keep the energy low-key.",
            coverStoryShort: "Yo wanna grab McDonald's real quick? I gotta run an errand anyway",
            revealScript: "Pull into the parking lot. Say: 'Okay so... it's not McDonald's.' Watch their face.",
            executionSteps: [
              { id: "step-1", timing: "2 hours before", phase: "prep", action: "Text them", dialogue: "Yo wanna grab McDonald's?", checkpoint: "They say yes", icon: "📱" },
              { id: "step-2", timing: "30 min before", phase: "depart", action: "Pick them up", dialogue: "Ready?", checkpoint: "They're in the car", icon: "🚗" },
              { id: "step-3", timing: "At venue", phase: "reveal", action: "Reveal the surprise", dialogue: "Okay so... it's not McDonald's.", checkpoint: "They react", icon: "🎉" },
            ],
          }),
        },
      },
    ],
  }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createAuthContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("plan.generate", () => {
  it("generates a plan and returns it with a shareId", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.plan.generate({
      friendName: "Marcus",
      personalityTypes: ["introverted-gamer"],
      fakeDestination: "McDonald's",
      realDestination: "Subtronics concert",
      eventType: "rave",
    });

    expect(result).toBeDefined();
    expect(result?.shareId).toBeDefined();
    expect(result?.friendName).toBe("Marcus");
    expect(result?.coverStory).toBeTruthy();
    expect(result?.revealScript).toBeTruthy();
  });
});

describe("plan.getByShareId", () => {
  it("returns a plan by shareId", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.plan.getByShareId({ shareId: "test-share-id" });

    expect(result).toBeDefined();
    expect(result.shareId).toBe("test-share-id");
    expect(result.friendName).toBe("Marcus");
  });
});

describe("plan.submitOutcome", () => {
  it("submits an outcome successfully", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.plan.submitOutcome({
      planId: 1,
      submitterName: "Alex",
      successRating: 5,
      outcomeStory: "He absolutely lost it when we pulled up to the venue. Best night ever.",
      reactionEmoji: "🤯",
    });

    expect(result.success).toBe(true);
  });
});

describe("gallery.list", () => {
  it("returns the public gallery", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.gallery.list();

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("auth.logout", () => {
  it("clears the session cookie", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();

    expect(result.success).toBe(true);
  });
});
