# Ánimo — Product Vision v1

**Status:** working product direction  
**Date:** 2026-12-10  
**Branch:** `feature/aliado-foundation`

## 1. Product thesis

Ánimo is a private space for self-discovery and emotional wellbeing. It helps people notice, explore, and make sense of their experiences through short interactive explorations, a personal map of connections, and an AI companion called Aliado.

Ánimo should not feel like a symptom tracker, a clinical portal, a generic chatbot, or a social network.

**Core promise:** Discover something meaningful about yourself, one small exploration at a time.

## 2. First impression and initial audience

- **First impression:** curiosity — “I want to explore this.”
- **Initial audience:** both people interested in self-knowledge and people experiencing anxiety, stress, or mental overload.
- Anxiety is an important entry point, not the whole identity of the product.
- The product must be welcoming to people who are doing well, people who are having a difficult day, and people who are simply curious.

## 3. Experience principles

1. **Curiosity before categorization.** Invite exploration; do not label the user or reduce them to a score.
2. **Meaning before metrics.** A chart is useful only when it helps someone notice a pattern or make a choice.
3. **Small moments, real value.** Each expedition should be useful on its own and take roughly 1–5 minutes.
4. **Warmth without dependency.** Aliado is supportive but never claims exclusivity, encourages isolation, or substitutes for human relationships or professional care.
5. **Agency and consent.** Users decide what they share, what is sent to AI, what is remembered, and what is deleted.
6. **Return by value, not pressure.** No streak loss, shame, manipulative notifications, infinite feed, or artificial scarcity.
7. **Accessible and mobile-first.** Fast, readable, responsive, and usable with assistive technology.

## 4. The core product loop

1. **Arrive:** a welcoming, low-friction entry point; no forced daily check-in.
2. **Discover:** choose a short expedition, prompt, or reflection.
3. **Connect:** optionally explore the response with Aliado.
4. **Make meaning:** save a user-approved insight or connect it to a personal map.
5. **Return:** the next visit offers a relevant invitation, not a guilt-inducing reminder.

The loop should work even if the user skips days or chooses not to use AI.

## 5. Product pillars

### My World
A personal home space that changes as the user explores. Visual progress should represent exploration and chosen insights, not a clinical score or a judgment of wellbeing.

### Expeditions
Short guided experiences that create a moment of discovery. Initial formats:
- A question that reframes a recent situation.
- A strengths or values exploration.
- A pattern-finding exercise based on information the user chooses to provide.
- A short grounding or pause exercise.
- A small experiment to try in everyday life.

### Aliado
An AI companion with four modes:
- Listen.
- Reflect and help me understand.
- Help me with one practical next step.
- Review progress using only context the user explicitly authorizes.

Aliado must identify itself as AI when relevant, avoid diagnosis and medication advice, avoid false certainty, and support access to human help when needed.

### My Map
A private, user-controlled map of themes, experiences, and insights. Connections are hypotheses for reflection, not proof of causation or diagnosis. Users can edit or remove them.

### Evolution
A calm review of meaningful changes and discoveries over time. No comparative leaderboards or pressure to maintain streaks.

## 6. MVP scope

### Must have
- A polished, mobile-first onboarding and first session.
- A clear explanation of what Ánimo is and is not.
- At least three complete expeditions with useful endings.
- A first version of My World and My Map.
- Aliado chat with explicit AI-processing consent before any message is sent to the provider.
- Clear empty, loading, error, offline, and delete states.
- A privacy explanation in plain Spanish.
- Anonymous identity only after the auth and recovery flow is designed and tested.
- Basic product analytics that do not collect journal text, chat content, or sensitive emotional details.

### Not in the first MVP
- Public social feed, followers, likes, rankings, or user-to-user messaging.
- Voice conversations.
- Automatic memory or automatic analysis of private journal content.
- Clinical diagnosis, treatment claims, or emergency-service claims.
- Complex gamification, streaks, rewards designed to maximize screen time.
- Paid features until the free experience delivers clear value.

## 7. Ethical engagement and retention

Ánimo earns repeat visits through:
- New, relevant expeditions.
- User-controlled continuity and saved insights.
- A sense of a personal world gradually taking shape.
- Helpful reflections that are understandable and actionable.
- Optional, configurable reminders.

It must not use:
- Shame, fear, guilt, or anxiety to bring people back.
- Infinite scrolling or variable-reward mechanics.
- Loss aversion around streaks or progress.
- Notifications that imply the app knows the user is unwell.
- Paywalls around essential safety, privacy, or personal data controls.

## 8. Trust, privacy, and safety

- Do not send emotional content to an AI provider before clear, informed, affirmative consent.
- Do not store conversations or journal entries until retention, encryption, access controls, deletion, and export are designed.
- Do not store sensitive memories automatically. Any future memory must be proposed, explicitly accepted, reviewable, editable, and deletable.
- Keep provider API keys server-side.
- Enforce user isolation with server-side authorization and Row Level Security.
- Be transparent about the Supabase hosting region and any international data processing.
- Aliado is a wellbeing and self-reflection companion, not a clinician or emergency service.
- A qualified professional and legal/privacy review are required before a public launch.

## 9. First product hypotheses to validate

1. Curiosity-led onboarding makes more first-time visitors start an exploration than a conventional mood-tracker introduction.
2. A complete 1–5 minute expedition gives users a meaningful outcome without requiring a long conversation.
3. Connecting an expedition to Aliado increases perceived usefulness without making AI mandatory.
4. A personal map helps users understand their own themes better than a list of mood scores.
5. Users return when the next invitation is relevant and optional, not because of streak pressure.

## 10. What success means

Early measures:
- First-session activation: visitor starts and completes one expedition.
- Time to first meaningful discovery.
- Expedition completion rate.
- Voluntary return within 7 days.
- User-reported usefulness and trust.
- Percentage of users who understand and control AI consent and memory settings.

Do not optimize for raw time spent, message volume, or daily opens in isolation.

## 11. Immediate build sequence

1. Refine the visual prototype around curiosity-first onboarding and one complete expedition.
2. Test the experience on mobile and desktop; fix accessibility and navigation.
3. Define the data and consent flow before enabling anonymous auth.
4. Enable anonymous Supabase auth only after session continuity, loss-of-device limitations, and account linking are explained.
5. Connect Aliado behind explicit consent; add per-user limits, abuse controls, and tests.
6. Run a small, opt-in usability test before any public launch.

## 12. Product decision

The first impression is **curiosity**. The initial audience is **both self-discovery seekers and people experiencing anxiety or mental overload**. The product identity remains broad, human, private, and non-clinical.
