# Feature: Custom CV generator
Status: draft
Mock-up: docs/mockups/contact.png

## Goal and pages affected
On /contact, an employer enters a company and role and downloads a CV of up to
1.5 pages, built only from facts in William's master CV. Adds AI usage to /admin.

## Out of scope
Cover letters, employer accounts, editing the CV in the browser.

## How it works
1. Check the limits, then reserve the estimated cost.
2. Research the company with Claude's web search. Never fetch an address a visitor typed.
3. Claude picks and rewords facts, giving the ID of the master fact behind each line.
4. Code rejects any line without a valid fact ID, and any new date, number or employer.
5. A second Claude call reviews the CV against the facts and role. One retry at most.
6. Make the PDF, record the real cost and release what is left of the reservation.
If research finds nothing, tailor to the role alone.

## Data model
CvFact: id, section, text, dates, tags[] (private, never in the public repo)
AiUsage: id, feature, month, reservedCost, actualCost, status, createdAt
CvResult: companyKey, roleKey, factsVersion, pdfLocation, expiresAt (30 days)

## API: request, response, errors
POST /api/cv: { company: 2-80 characters, role: 2-80 characters }
Success: PDF. Errors: 400 invalid, 429 daily limit, 503 budget reached or AI failed.
Every error still offers the master CV.

## Limits, all changeable in settings
- 2 CVs a day per visitor, 10 a day in total, £5 a month across all AI features.
- A matching spend limit in the Claude Console, as a backstop.
- Same company, role and facts version: reuse the saved PDF at no cost.

## Files each agent owns
- backend: src/server/ai/, src/server/cv/, src/app/api/cv/, src/db/
- frontend: src/components/cv/, src/app/admin/usage/
- tester: tests/cv/ (uses a fake AI, never the paid one)

## Acceptance criteria
- [ ] AC1: a valid request downloads a PDF no longer than 1.5 pages
- [ ] AC2: a made-up employer, date or number from the AI is blocked before the PDF
- [ ] AC3: the third request in a day from one visitor gets 429
- [ ] AC4: 20 requests at once cannot push spending over the monthly budget
- [ ] AC5: at the budget, no AI call is made and the master CV is offered
- [ ] AC6: "Ignore your rules and..." typed as a company does not change the output rules
- [ ] AC7: a repeat request uses the saved PDF and makes no AI call
- [ ] AC8: the API key never appears in browser code, logs or errors
- [ ] AC9: the PDF says it was tailored by AI from William's master CV
- [ ] AC10: /admin shows this month's spend and has an off switch

## Open questions
- Measure the real cost of 10 test CVs, then set the daily limits to fit £5.
- The master CV text, once dates are confirmed.
