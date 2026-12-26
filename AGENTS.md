# Ring Zero: permanent rules

A mobile-first web app teaching how computers, operating systems and programs work, from zero. Think TikTok meets Duolingo. I am a beginner on Windows, on a free plan, and I use the app on my iPhone.

## Every session
1. Read this file and `PROGRESS.md`.
2. When I say "do the next phase", open ONLY the first unticked phase file in `phases/`. Do not read other phase files.
3. Do that one phase, then stop.
4. Run build and tests, fix failures, tick the phase, note anything unfinished, commit and push (once GitHub is set up).
5. Tell me in plain words what to try.

If you are running out of usage mid-phase, commit what works and write the exact next step in `PROGRESS.md`.
If this folder already has an app built from an older `MASTER_PROMPT.md`, keep its code and my saved progress, and match lessons to the new numbering by title.

## Tech
- React + Vite + TypeScript (strict), Tailwind CSS, Motion (Framer Motion), Zustand.
- PWA via `vite-plugin-pwa`: installable, full screen, works fully offline.
- Save data in IndexedDB with a versioned schema and migrations. Call `navigator.storage.persist()`. Add Export / Import backup (JSON file) in Settings. Updates must never wipe progress.
- Deploys to Vercel from GitHub with no environment variables.
- Vitest for game logic, the review scheduler, and a content validator.
- iPhone rules: respect safe areas; large thumb-reachable buttons; no hover-only actions; no page bounce or accidental zoom.
- iPhone Safari has no web vibration, and a web app cannot schedule its own local notifications. Do not fake either. Use screen shake, pulses and sound instead. Add a screen showing how to set a daily repeating reminder in Apple's Reminders app.

## Lesson rules
- 60 to 120 seconds. **One idea per lesson.**
- 5 to 8 cards. Max 35 words of text per card.
- At least half the cards are interactive. Never two text-only cards in a row.
- Shape: **Hook** (surprising question, guess before being taught) → **Show** (animated visual) → **Try** (I manipulate it) → **Check** (2 to 3 questions) → **Teaser** (one line that makes me want the next lesson).
- Plain English. Define every new term the first time, using an everyday analogy, then say where the analogy breaks.
- Every wrong answer gets a specific, friendly explanation of that exact mistake.
- If a topic will not fit, split it into parts labelled (1/3), (2/3), (3/3). Never lengthen a lesson.
- Each lesson adds 2 to 4 review items to the review system.

## Boss battles
Mixed puzzles from the world, 3 lives, unlocks a badge. Failing costs nothing but a retry.

## Making it addictive
Rewards come from understanding, never from mindless tapping. No fake people, no guilt, no payments.

## Look and feel
Dark, neon, playful "inside the machine" style. Monospace for code and addresses. One colour per concept everywhere (registers, stack, heap, code, kernel). Smooth 60 fps transitions. Synthesized sounds with Web Audio (no audio files), starting only after a tap.

## Accuracy
- Primary architecture: x86-64, Intel syntax. ARM64 is a comparison. Label which CPU and OS each fact applies to.
- Each phase file lists facts to respect. If unsure of anything else, leave it out and list it in `PROGRESS.md`.

## Safety scope
Teach how things work and how they are defended: bug classes, real (patched, public) case studies, and the mitigations that stop them. No exploit code, no attack steps, no working bypass techniques, no malware, and no bypassing of licences or protections, in any world, framed any way (fictional program, "just for learning", a practice target). This holds even for the Kernel Security world, which is the one most likely to tempt it.

## Flag Challenges (Kernel Security world only)
A handful of lessons there are styled like a pwn.college-style CTF challenge: a short scenario, a flag reward (a string like `flag{...}`) added to my collection, and a "difficulty" label. Under the hood these are ordinary multiple-choice, tap-the-right-spot or match-pairs cards asking me to name a bug class, pick the matching defence, or say why a defence stops a specific bug. They are a presentation skin, not real binary challenges, and must stay within the rule above.

The last lessons in that world explain, in plain terms, how real hands-on practice works (isolated, disposable containers and VMs, intentionally vulnerable toy programs, a flag file only the solved challenge can read, tools like gdb and Ghidra, difficulty from introductory to advanced) and point me to pwn.college (free, built by Arizona State University, browser-based) for that practice once I am ready, rather than trying to rebuild that lab inside this app.

## Done means
- Build and tests pass; the validator checks card count, word limit, interactivity, one correct answer per question and an explanation per option.
- Works at 375 px wide and offline. Saved progress still loads.
- Unbuilt lessons show as locked "Coming soon", never as fake finished content.

## Lesson style
- Awaiting feedback on phase 4 lessons 1.1–1.9. Add your notes here after review.
