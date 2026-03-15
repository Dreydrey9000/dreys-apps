# Roommate Maxxing — TODO

## Backend
- [x] Database schema: surprise_plans, gallery_entries tables
- [x] tRPC router: generatePlan (AI), savePlan, listGallery, submitOutcome
- [x] AI prompt engineering for cover story + execution plan + reveal script

## Frontend
- [x] Global theme: dark, high-energy, neon accents (purple/yellow)
- [x] Landing page with hero, how-it-works, CTA
- [x] Interactive form: personality selector, fake destination, real destination, friend name
- [x] AI results page: cover story, execution plan, reveal script (tabbed)
- [x] Copy-to-clipboard on all generated sections
- [x] Gallery page: past plans with outcomes, success ratings
- [x] Submit outcome modal (after running a plan)
- [x] Share functionality: copy link + social share buttons
- [x] Mobile-first responsive design

## Tests
- [x] Unit test: generatePlan router
- [x] Unit test: savePlan router

## v2 Upgrades
- [x] Schema: add varkStyle, difficultyRating, eventUrl, situationContext columns to surprise_plans
- [x] Backend: update AI prompt to use VARK, difficulty, event URL/context, situation elaboration
- [x] Backend: event URL passed directly to AI prompt for context
- [x] Form: VARK selector (Visual/Auditory/Reading/Kinesthetic)
- [x] Form: multi-select personality types (not single select)
- [x] Form: difficulty rating (Easy/Medium/Hard)
- [x] Form: free-form event input — paste URL or describe in plain text (no preset lock-in)
- [x] Form: "situation context" free text — elaborate on what's already been said
- [x] Results: visual diagram/timeline view instead of markdown text walls
- [x] Results: regenerate button
- [ ] Push to GitHub: Dreydrey9000/dreys-apps
