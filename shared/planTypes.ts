export const PERSONALITY_TYPES = [
  { id: "introverted-gamer", label: "Introverted Gamer", emoji: "🎮", description: "Prefers staying in, avoids crowds" },
  { id: "homebody", label: "Homebody", emoji: "🛋️", description: "Comfort-first, anxious about spontaneous plans" },
  { id: "workaholic", label: "Workaholic", emoji: "💼", description: "Always stressed, rarely takes time off" },
  { id: "gym-bro", label: "Gym Bro", emoji: "💪", description: "Obsessed with fitness, early bedtimes" },
  { id: "bookworm", label: "Bookworm", emoji: "📚", description: "Loves quiet environments and intellectual convos" },
  { id: "social-butterfly", label: "Social Butterfly", emoji: "🦋", description: "Loves people but needs mental prep for big events" },
  { id: "skeptic", label: "The Skeptic", emoji: "🤨", description: "Questions everything, hard to surprise" },
  { id: "adventurer", label: "Adventurer", emoji: "🌍", description: "Loves new experiences but suspects simple plans" },
] as const;

export const EVENT_TYPES = [
  { id: "rave", label: "Rave / EDM Festival", emoji: "🎛️" },
  { id: "concert", label: "Concert / Live Music", emoji: "🎸" },
  { id: "sports-game", label: "Sports Game", emoji: "🏟️" },
  { id: "comedy-show", label: "Comedy Show", emoji: "😂" },
  { id: "escape-room", label: "Escape Room", emoji: "🔐" },
  { id: "rooftop-party", label: "Rooftop Party", emoji: "🌆" },
  { id: "food-tour", label: "Food Tour / Restaurant Crawl", emoji: "🍜" },
  { id: "karaoke", label: "Karaoke Night", emoji: "🎤" },
  { id: "bowling", label: "Bowling / Arcade", emoji: "🎳" },
  { id: "arcade", label: "Arcade / Gaming Bar", emoji: "🕹️" },
] as const;

export const FAKE_DESTINATION_SUGGESTIONS = [
  "McDonald's", "Trader Joe's", "Target", "Walmart", "CVS",
  "The grocery store", "A quick errand", "My friend's place",
  "Taco Bell", "Chipotle", "The gas station", "Home Depot",
];

export const REAL_DESTINATION_SUGGESTIONS = [
  "Subtronics concert", "EDM festival", "NBA game", "NFL game",
  "Comedy club", "Rooftop bar", "Escape room", "Karaoke bar",
  "Bowling alley", "Arcade bar", "Food tour", "Secret restaurant",
];

export type PersonalityTypeId = typeof PERSONALITY_TYPES[number]["id"];
export type EventTypeId = typeof EVENT_TYPES[number]["id"];
