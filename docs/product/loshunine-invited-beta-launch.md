# LoshuNine invited beta launch

The deterministic preview passed the live signed-in reading, deferred 422, and anonymous 401 smoke checks. The 72-case suite passed in CI and has not been repeated live. [Approved beta plan](Beta.md).

## Before sending invitations

- Confirm the invitees and sending channel. The 50–100 figure is a cohort target. Verify with a separate intended tester's own Netlify identity that the protected preview admits them. The current project has team sign-in enabled across deploy contexts, and its previously documented Free-plan access does not admit independent private-project members. Keep the preview private while choosing a supported access path.
- Choose an existing monitored reply channel for feedback. The current UI exports locally. Netlify lists no collector for this site. A structured reply can be used for the first cohort without activating analytics or collecting reading data. Confirm a complete test reply reaches the organizer before invitations go out.
- Keep an access roster and count one initial attempt per consenting tester. Record only the structured responses below for analysis. Exclude staff smoke checks. Keep email or account identifiers separate from the aggregate metrics. Do not request dates of birth, names, reading text, or free-text personal details. Share aggregate results only.
- Monitor the fallback rate at the cohort level. The 3/48 synthetic CI baseline is a comparison point, with different profile and date distributions. Report nonresponse, sample size and concern mix alongside any difference.

## Draft invitation

**Subject: You're invited to test the private LoshuNine beta**

Hi,

I'd like you to try LoshuNine, a free reading experience for symbolic reflection. Open the [private beta preview](https://deploy-preview-4--loshutalk-staging.netlify.app/) and sign in to Netlify using the account your invitation was approved for.

Choose one concern: Relationships, Career and business, Life direction, or Personal growth. Family and harmony and Money and resources are still in development. Your reading uses approved prompts and shows the calculations and sources behind them. If no prompt matches, it shows symbolic themes and explains the fallback. Generated narration is outside this beta. The readings are for reflection and entertainment and make no predictions or diagnoses.

After one try, please reply with the five short answers below. Feedback is optional. Please leave out your birth date and the contents of your reading.

1. Concern selected and reading completed? Yes / No
2. What did the result show? Contextual prompt / No-match notice / No reading / Unsure
3. How relevant was the reading? 1–5 or N/A
4. After opening the evidence disclosure, could you explain where a displayed prompt or theme came from? Yes / No / Did not open
5. Would you try a deeper reading? Yes / No / Unsure

Thanks,  
Navvin

## Metrics

Report completion among testers reporting an onboarding attempt, relevance as scores 4–5 among completed-reading respondents with a rating, and transparency as Yes among respondents who opened the evidence disclosure. Also report disclosure-open rate and response coverage. Report deeper-reading interest as Yes among respondents to that question. Report fallback cases among completed readings with known reading type and show overall results alongside contextual-only results. The manual reply measures self-reported outcomes, with denominators and missingness disclosed.

The approved targets are 80% completion, 75% relevance, 80% transparency comprehension and 25% interest in deeper readings, with zero critical defects or unsupported claims. Escalate any confirmed unsupported claim or unauthorized access before expanding the cohort.

Freeform classifier work remains separate on the frozen development corpus. Do not change the public TEST_ONLY manifest or deploy a public endpoint. No invitations have been sent.

## Founder decisions — 6 December 2026 (Dubai)

Keep the current Netlify Free plan. The current team-protected preview is for owner testing while independent tester access is unavailable. No tester account has been nominated. The founder designated `navin.bhalla@outlook.com` as the feedback inbox for structured tester replies. Mail delivery and monitoring have not been verified. Hold invitations until the founder approves a tester-access path and selects the intended recipients.
