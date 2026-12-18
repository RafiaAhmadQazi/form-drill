# WORKFLOW.md: vague vs precise prompting (settings form)

**Feature:** profile settings form (display name, email, username, bio, theme, notifications, optional password change).

**Round 1** (`round-1-vague`): prompt was `make a settings form`. Output accepted unedited.
**Round 2** (`round-2-precise`): spec naming `src/schema.ts` and `src/SettingsForm.tsx`, constraints (react-hook-form + zod, labels, no `alert()`), examples (`" ALI@Example.com "` saves as `ali@example.com`; blank password is omitted), and a verification step: write it, then write tests and run them.

## Diff: correctness and edge cases
I ran probes on round 1 with bad input. It saved `name: "   "`, `email: "a@b"`, `username: "Has Space!"` and a 500-character bio, then showed "Settings saved!".
- Name check is `!name`, so whitespace passes. Round 2: `z.string().trim().min(2)`.
- Email check is `includes("@")`. Round 2: `z.email()` after trim and lowercase.
- Username unrestricted. Round 2: `/^[a-z0-9_]+$/`, 3 to 20 characters.
- Bio unlimited. Round 2: max 160 with a live counter.
- Password min 6, no confirm field, and `""` is sent as `password`. Round 2: min 8, confirm via `.refine`, blank becomes `undefined`.
- Theme has no `system` option; round 2 adds it.

## Diff: accessibility
Round 1 has 0 `<label>` elements (placeholders only), 0 `aria-invalid`, and all errors go through blocking `alert()`. Round 2 uses `label htmlFor` on every control, `aria-invalid` + `aria-describedby` + `role="alert"` for errors, a `fieldset/legend` for the password group, focus on the first invalid field, and `role="status"` on success. Round 1 also allows double submit; round 2 disables the button while saving.

## Review effort
The same 18-test spec fails 18/18 on round 1. Most of that cascades from the missing labels, so the real signal is that it needs a rewrite, not a patch. Round 2 had 1 failure out of 18 on first run, fixed in about 4 lines. Diff size: round 1 +50 lines; round 2 +242 (98 form, 26 schema, 121 tests). Round 2 costs more upfront but the defects in round 1 would have to be found by reading; in round 2 a test found the one that existed. I did not clock hours.

## AI mistake caught
In round 2 I called `reset()` after saving and also read `isSubmitSuccessful` for the "Settings saved." message. `reset()` clears that flag, so the message never appeared. TypeScript and the build passed; only the test `saves normalized values` failed. Fix: a local `saved` state (see CLAUDE.md rule 7).

## Limitation
Both rounds ran in one chat session, not isolated sessions, and not in Claude Code plan mode. I kept code independent (both branch from `main`), but some context carried over. I did not do the optional v0 comparison.
