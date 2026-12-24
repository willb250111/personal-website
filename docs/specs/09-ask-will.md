# Feature: Ask Will
Status: draft
Mock-up: needed

## Goal and pages affected
Visitors ask an AI about William's work and experience at /ask-will.

## Out of scope
Voice, saved conversations, general-purpose chat, pretending to be William.

## Behaviour
- The page says clearly that it is an AI and may make mistakes.
- It answers only from published projects, the About page and public CV facts.
- If it doesn't know, it says so and links to /contact.
- Three example questions help people start.
- Answers appear as they are written and link to projects they mention.

## Data model
Uses AiUsage and RateLimit. Conversations are not stored.

## API: request, response, errors
POST /api/ask: { question: 2-300 characters, history: last 4 messages at most }
Success: streamed text. Errors: 400 invalid, 429 daily limit, 503 budget reached.

## Limits, all changeable in settings
- 10 questions a day per visitor, short answers only.
- Shares the £5 monthly budget, spending guard and off switch from spec 08.
- Use the cheapest Claude model that passes the test questions.

## Files each agent owns
- backend: src/server/ai/, src/server/ask/, src/app/api/ask/
- frontend: src/app/ask-will/, src/components/ask/
- tester: tests/ask/ (uses a fake AI)

## Acceptance criteria
- [ ] AC1: "What did he build with AI?" names only published projects
- [ ] AC2: hidden projects and private CV facts are never sent to the AI
- [ ] AC3: a question it can't answer gets "I don't know" and a contact link
- [ ] AC4: attempts to change its instructions or use it for other tasks are declined
- [ ] AC5: the eleventh question in a day gets a friendly limit message
- [ ] AC6: at the monthly budget no AI call is made and the page still looks finished
- [ ] AC7: answers display as text, so they can't run scripts
- [ ] AC8: the chat works with a keyboard and screen reader
- [ ] AC9: 20 written test questions are checked by hand before launch

## Open questions
- Mock-up for this page.
- Topics it should refuse, such as salary or personal life?
