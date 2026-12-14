# QWEN.md — Hifz Typer (working name)

Windows desktop app that helps people memorize the Quran by **typing from memory**.
The app compares what the user typed with the Quran text (Hafs 'an Asim), classifies the mistakes,
and measures typing speed. UI is **Arabic only (RTL)**. The app is **fully offline**.

Full requirements and the task list: `docs/REQUIREMENTS.md`. Read the task you are asked to do there.
Do not read or implement other tasks unless asked.

## Stack
- Electron + React + Vite (electron-vite), TypeScript (strict)
- Tailwind CSS, Zustand, Recharts
- SQLite via `better-sqlite3` for user data (JSON fallback only if `docs/DECISIONS.md` says so)
- Vitest for tests, ESLint + Prettier
- electron-builder (NSIS installer + portable exe)

## Folder layout
```
src/core/        pure TypeScript logic (no React, no Electron, no Node-only APIs) + tests next to the code
  quran/ normalize/ compare/ metrics/ mutashabihat/ review/
src/main/        Electron main process: windows, IPC handlers, SQLite, export
src/preload/     contextBridge API (window.api), typed
src/renderer/    React UI: pages/, components/, store/, i18n/, workers/, styles/
scripts/         data build scripts (build-quran-data.ts, build-mutashabihat.ts)
resources/raw/   downloaded Tanzil files (READ ONLY, never edit)
resources/data/  generated quran.json, mutashabihat.json, shingles.json
resources/fonts/ bundled OFL fonts
docs/            REQUIREMENTS.md, DECISIONS.md
```

## Commands
- `npm run dev` — run the app in development
- `npm run test` — Vitest (run once)
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — ESLint
- `npm run data:build` — regenerate files in `resources/data/`
- `npm run dist` — build installer + portable exe

## Hard rules
1. **Never type, paste, or edit Quran text by hand.** Quran text comes only from `resources/raw/*` through
   `scripts/build-quran-data.ts`. Test expectations that contain Quran words must be produced by running the
   normalizer on the generated data and then reviewed by a human.
2. All comparison, metrics, review and statistics logic lives in `src/core/`. React components only call it.
3. `src/core/` must be pure and deterministic: no `window`, no `fs`, no Electron, no network.
4. No network requests anywhere in the app. No CDN links. Fonts and data are bundled.
5. All user-facing strings go through `t('key')` and are defined in `src/renderer/i18n/ar.ts`. Never hardcode Arabic in components.
6. UI is RTL: `<html lang="ar" dir="rtl">`. Use logical Tailwind classes (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`).
7. Electron security: `contextIsolation: true`, `nodeIntegration: false`, expose only a narrow typed API from preload.
8. Write the unit tests **first** for everything in `src/core/` (test-first), then the implementation.
9. TypeScript strict. No `any` unless commented with the reason.
10. Do not add dependencies that are not listed in the task or in the Stack section without asking.

## Workflow for every task
1. Read only the task you were given in `docs/REQUIREMENTS.md` (section 9) and the sections it references.
2. Implement it with the smallest set of changes. Touch only the files listed in the task when possible.
3. Run `npm run typecheck`, `npm run lint`, `npm run test`. Fix failures.
4. Check the task's **Accept** line. If it cannot be met, say exactly why instead of faking it.
5. Tick the task checkbox in `docs/REQUIREMENTS.md` (`- [ ]` → `- [x]`).
6. Stop and report what changed. Do not start the next task by yourself.

If something is ambiguous, ask a short question instead of guessing.
If a decision is needed (library problem, fallback chosen), append a line to `docs/DECISIONS.md`.

## Domain glossary (Arabic UI term → code name)
- آية → `ayah`, سورة → `surah`, صفحة → `page` (Madinah Mushaf, 1–604), جزء → `juz` (1–30), حزب → `hizb` (1–60), ربع → `rub` (1–240)
- كلمة → `word`, مقطع → `passage`, جلسة → `session`, تلميح → `hint`
- خطأ كامل → `full` error, خطأ خفيف → `light` error
- بدون تشكيل / بتشكيل / مرن → tashkeel mode `none` / `strict` / `flexible`
- لحظي / بعد الانتهاء → correction mode `live` / `after`
- من الذاكرة / نسخ → session mode `memory` / `copy`
- المتشابهات → `mutashabihat`
