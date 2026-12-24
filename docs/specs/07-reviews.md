# Feature: Reviews
Status: draft
Mock-up: needed

## Goal and pages affected
People describe William in one word and a short review at /review.
Approved reviews form a wall, with a word cloud made from the single words.
Also adds review approval to /admin, and /privacy.

## Out of scope
Star ratings, replies, photos, reviewer accounts.

## Behaviour
- A large featured word sits in front of a wall of review cards.
- In the word cloud, words used more often are bigger.
- Choosing a word shows the reviews that used it.
- New reviews wait for approval. The form says so after sending.

## Data model
Review: id, word, body, name, roleOrCompany (optional), relationship,
status (pending | approved | rejected), createdAt, reviewedAt
RateLimit: key (hashed), action, count, windowStart

## API: request, response, errors
submitReview: word (one word, 2-20 letters), body (20-600 characters), name (2-60),
roleOrCompany (0-80), relationship (colleague | classmate | teammate | friend | other)
Success: "Thanks, your review is waiting for approval."
Errors: invalid field, too many attempts (3 a day per visitor), try again later.

## Files each agent owns
- backend: src/server/reviews/, src/server/rate-limit/, src/db/
- frontend: src/app/review/, src/app/privacy/, src/components/reviews/, src/app/admin/reviews/
- tester: tests/reviews/

## Acceptance criteria
- [ ] AC1: a new review is saved as pending and appears nowhere in public, including page source
- [ ] AC2: approving shows it within a minute, and rejecting never shows it
- [ ] AC3: only the admin can approve, reject or delete, tested by direct calls
- [ ] AC4: "Creative" and "creative" count as the same word
- [ ] AC5: the word cloud also works as a normal list for screen readers
- [ ] AC6: HTML or scripts typed into a review show as plain text
- [ ] AC7: the fourth review in a day from one visitor is refused
- [ ] AC8: a filled-in hidden "honeypot" field is discarded without an error
- [ ] AC9: the page looks finished with 0, 1 and 50 reviews
- [ ] AC10: the form links to /privacy, which explains storage and how to ask for removal

## Open questions
- Mock-up for this page.
- Which word is featured: the most common, or one you choose?
