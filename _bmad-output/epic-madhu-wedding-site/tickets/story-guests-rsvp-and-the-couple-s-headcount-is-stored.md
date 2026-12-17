---
id: 1
type: story
title: "Guests RSVP and the couple's headcount is stored"
parent: epic-madhu-wedding-site
covers: [REQ-20, REQ-21, REQ-22, REQ-23, REQ-24, REQ-25, REQ-26, REQ-27, REQ-37, REQ-43, REQ-44]
okrs: [OKR-1, OKR-2]
invariants: [INV-1, INV-4, INV-5, INV-6]
context: [docs/project-brief.md, docs/DESIGN.md, docs/design/intro-mock.html, docs/guides/deploy-github-project-to-vercel.md]
after: []
refined: true
hitl: false
risk: high
---

# Guests RSVP and the couple's headcount is stored

## Description

A guest fills the RSVP card on the deployed site and the answer is saved in Neon, with a resubmission from the same phone updating it. Lays the shared base the later stories fill: page shell with fixed section slots, design tokens, fonts, Tailwind, Motion, the placeholder content file, the /api Neon connection, and db/schema.sql applied by npm run db:migrate.

## Requirements

**Form**

- **REQ-21 — Fields:** The RSVP form shall show full name, phone, attending, side and wish fields.
- **REQ-21 — Chips are radios:** The RSVP form shall expose attending and side as radio groups operable by keyboard and screen reader.
- **REQ-21 — Count shown:** WHEN the guest selects attending "Yes", the RSVP form shall show the guest-count stepper starting at 1.
- **REQ-21 — Count hidden:** WHEN the guest selects attending "No", the RSVP form shall hide the guest-count stepper.
- **REQ-43 — Stepper range:** The guest-count stepper shall allow values from 1 to 8 only.
- **REQ-21 — Wish counter:** The wish field shall show the number of characters remaining out of 500.
- **REQ-21 — Wish cap:** The wish field shall accept at most 500 characters.
- **REQ-22 — Deadline:** The RSVP section shall show the RSVP deadline from the content file.
- **REQ-20 — Deadline placeholder:** WHILE the content file holds no RSVP deadline, the RSVP section shall show "Deadline to be announced".

**Submitting and success**

- **REQ-23 — Sending state:** WHILE an RSVP is sending, the submit button shall show three pulsing honey drops at its unchanged width.
- **REQ-23 — No double send:** WHILE an RSVP is sending, the RSVP form shall ignore further presses of the submit button.
- **REQ-23 — New RSVP stored:** WHEN the API receives a valid RSVP for a new phone number, the API shall store one row.
- **REQ-23 — Created response:** WHEN the API stores a new RSVP, the API shall respond 201 Created.
- **REQ-23 — New wish hidden:** WHEN the API stores a new RSVP with a wish, the API shall store that wish as not approved.
- **REQ-23 — Not attending:** WHEN the API stores an RSVP with attending "No", the API shall store a guest count of 0.
- **REQ-23 (OKR-1) — Thank-you:** WHEN the API accepts an RSVP, the RSVP card shall show "Thank you, {first name}!".
- **REQ-23 — Attending message:** WHEN the API accepts an RSVP with attending "Yes", the RSVP card shall show "We can't wait to celebrate with you".
- **REQ-23 — Not attending message:** WHEN the API accepts an RSVP with attending "No", the RSVP card shall show "You'll be missed — thank you for letting us know".

**Updating by phone**

- **REQ-24 — Phone match:** The API shall normalise phone numbers so that "077 123 4567" and "+94 77 123 4567" match the same RSVP.
- **REQ-24 — Update by phone:** WHEN the API receives a valid RSVP for a stored phone number, the API shall overwrite that row's answers.
- **REQ-24 — Updated response:** WHEN the API overwrites an RSVP, the API shall respond 200 OK.
- **REQ-24 — Created time kept:** WHEN the API overwrites an RSVP, the API shall keep that row's original creation time.
- **REQ-44 — Changed wish:** WHEN an update changes the wish text, the API shall set that wish to not approved.
- **REQ-44 — Same wish:** WHEN an update keeps the wish text unchanged, the API shall keep that wish's approval state.

**Invalid input**

- **REQ-25 — Valid phone:** The API shall accept a phone only as 9 digits after "0" or "+94", or "+" then 8 to 15 digits.
- **REQ-25 — Empty field:** IF full name, phone, attending or side is empty at submit, THEN the RSVP form shall show a message beside that field.
- **REQ-25 — Nothing sent:** IF any required field is empty at submit, THEN the RSVP form shall send nothing.
- **REQ-25 — Field shake:** WHEN the RSVP form shows a field message, the RSVP form shall shake that field.
- **REQ-25 — Server rejects:** IF the API receives a missing, invalid or over-500-character field, THEN the API shall respond 400 naming that field.
- **REQ-25 — Server error shown:** WHEN the API responds 400 naming a field, the RSVP form shall show the message beside that field.
- **REQ-43 — Server range:** IF the API receives attending "Yes" with a guest count outside 1 to 8, THEN the API shall respond 400.
- **REQ-25 — Rejected unstored:** WHEN the API responds 400, the API shall leave the stored RSVPs unchanged.

**Failures and spam**

- **REQ-26 — Network failure:** IF the request fails or the API responds 5xx, THEN the RSVP form shall show "Couldn't send — please try again" above the button.
- **REQ-26 — Values kept:** IF the request fails or the API responds 5xx, THEN the RSVP form shall keep every entered value.
- **REQ-27 — Honeypot unstored:** IF a submission fills the hidden honeypot field, THEN the API shall store nothing.
- **REQ-27 — Honeypot reply:** IF a submission fills the hidden honeypot field, THEN the API shall respond 201 Created.
- **REQ-27 — Rate limit:** IF one IP sends more than 5 RSVPs within 10 minutes, THEN the API shall respond 429.
- **REQ-27 — Rate-limited unstored:** WHEN the API responds 429, the API shall leave the stored RSVPs unchanged.
- **REQ-27 — Rate-limit message:** WHEN the API responds 429, the RSVP form shall show "Too many attempts — please try again in a few minutes."

**Delivery**

- **REQ-37 — Production:** WHEN a commit reaches `main`, Vercel shall deploy the site and the RSVP API to the production `*.vercel.app` address.
- **REQ-37 (OKR-2) — Free plans:** The Vercel and Neon projects shall stay on their free plans.

## Invariants & Boundaries

- Binding invariants: `INV-1` (secrets stay on the server), `INV-4` (one design system), `INV-5` (tap targets), `INV-6` (free to run)
- Must not change: the brand assets in `public/brand/`; regenerate them only with `npm run brand`.
- Out of this story: the wishes wall and `/admin` (story 2), hero and countdown (story 3), intro and music (story 4), the other sections, nav and footer (story 5). Their section slots exist, empty.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-23 | New phone, attending Yes, 3 guests, side bride, a wish | 201; one row, guest_count 3, wish_approved false; "Thank you, {first name}!" and "We can't wait to celebrate with you" | API test + Neon query + browser |
| REQ-23 | New phone, attending No | 201; guest_count 0; "You'll be missed — thank you for letting us know" | API test + browser |
| REQ-23 | Press submit three times quickly on a slow network | Honey drops at the same button width; one request sent | Browser DevTools, network throttled |
| REQ-24 | Resubmit as "+94 77 123 4567" after "077 123 4567" | 200; still one row; created_at unchanged; updated_at changed | API test + Neon query |
| REQ-44 | Approved wish, resubmit with new wish text | wish_approved false | API test (set approval in SQL first) |
| REQ-44 | Approved wish, resubmit with same wish text | wish_approved stays true | API test |
| REQ-25 | Submit with name and side empty | Messages beside both fields; fields shake; no request sent | Browser |
| REQ-25 | API calls: side missing; 501-character wish; phone "0771234"; phone "+1234567" | 400 naming the field; no row | Negative API tests |
| REQ-25 | Server 400 for phone reached from the form | Message beside the phone field | Browser (stub the response) |
| REQ-43 | Attending Yes with guest count 0 and with 9 | 400; no row | Negative API tests |
| REQ-26 | Network offline at submit; API stubbed to 500 | Error text above button; every value still filled | Browser DevTools |
| REQ-27 | Honeypot filled | 201; no row | API test + Neon query |
| REQ-27 | Sixth submission from one IP within 10 minutes | 429; no row; rate-limit message in the form | API test + browser |
| REQ-21 | Toggle attending Yes → No → Yes; tab through the chips | Stepper shows, hides, shows; stops at 1 and 8; arrow keys move within each chip group | Browser, keyboard only |
| REQ-20 / REQ-22 | Content file with and without a deadline | Deadline shown / "Deadline to be announced" | Browser |
| REQ-37 | Push this story's merge commit to `main` | Production `*.vercel.app` serves the RSVP section and `POST /api/rsvp` | Vercel deployments page + live submit |
| OKR-2 / INV-6 | Vercel and Neon billing pages after deploy | Hobby and Free plans; $0 due | Manual check |
| INV-1 | Production build output | Neither secret value appears in `dist/` | Search the built files |
| INV-4 / INV-5 | RSVP card at 360 px and desktop | Colours, fonts and components match `docs/DESIGN.md`; every control at least 48 px tall | Browser, side by side with `docs/design/intro-mock.html` |
| OKR-1 | 360 px phone, from RSVP section to thank-you | 60 seconds or less | Timed manual run |

Verify: On the deployed site on a 360px phone, submit an RSVP in under 60 seconds, see the thank-you, resubmit with the same phone and a new guest count, and find one updated row in Neon.

## References

- parent — _bmad-output/epic-madhu-wedding-site/epic-madhu-wedding-site.md, sections Requirements and Notes
- brief — docs/project-brief.md#4-data-and-rsvp
- brief — docs/project-brief.md#5-technical-approach-all-free-tier
- design — docs/DESIGN.md#colors
- design — docs/DESIGN.md#typography
- design — docs/DESIGN.md#layout--spacing
- design — docs/DESIGN.md#interaction-states
- design — docs/DESIGN.md#components
- design — docs/design/intro-mock.html, RSVP section
- guide — docs/guides/deploy-github-project-to-vercel.md

## Notes

- Decision (2026-12-17): A phone number without a country code is read as Sri Lankan (+94); numbers from other countries must start with "+".
- Decision (2026-12-17): A valid phone is 9 digits after "0" or "+94", or "+" then 8 to 15 digits.
- Decision (2026-12-17): A honeypot submission gets a fake 201 so bots do not learn they were caught.
- Decision (2026-12-17): Presses of the submit button are ignored while an RSVP is sending.
- Decision (2026-12-17): A rate-limited guest sees "Too many attempts — please try again in a few minutes."
- Decision (2026-12-17): GitHub is connected to the Vercel project; pushing to `main` deploys production.
- Check beyond criteria (high risk): send two submissions for the same phone at the same moment and confirm exactly one row remains.
