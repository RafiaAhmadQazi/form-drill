# CLAUDE.md
Project: settings-form-drill (React + TypeScript + Vite + Vitest).
Commands: `npm run dev`, `npm test`, `npm run build`. Run `npm test` and `npm run build` before every commit.

## Rules (learned in the vague-vs-precise drill; each one can fail a review)
1. Forms use `react-hook-form` + `zodResolver`. The schema lives in `src/schema.ts`. No hand-rolled `useState` per field.
2. Normalisation and messages live in the zod schema (`.trim()`, `.toLowerCase()`, message strings), not in the component.
3. Every control has `<label htmlFor>`. Placeholders are never labels.
4. Errors render inline with `role="alert"`, and the input gets `aria-invalid` + `aria-describedby`. Never use `window.alert()`.
5. Optional fields: a blank string becomes `undefined` before `onSave`; never send `""`. `confirmPassword` is never sent.
6. Submit button is disabled while `isSubmitting`; success is shown with `role="status"`.
7. Do not read `formState.isSubmitSuccessful` after calling `reset()` (it is cleared). Keep a local `saved` flag instead.
8. Every form ships with a Vitest + Testing Library file that queries by label/role and covers: empty, boundary length, whitespace-only, normalisation, double-submit.

## Prompt preamble (reuse in later assignments)
Name the files to touch. State constraints (libraries, a11y, no alert()). Give one input -> output example. End with: "write it, then write tests and run them; report failures before fixing."
