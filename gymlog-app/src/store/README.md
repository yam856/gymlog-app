# Global State Management — Zustand (Phase 0.2)

## Decision

GymLog uses **Zustand** as the single, canonical global state management
solution for all client-side state that needs to persist across component
unmounts (e.g. navigating between pages) or across a full page refresh.

This decision was made to resolve the "inconsistent global state" gap
identified in the Phase 0 audit — component-local `useState`/`useEffect`
ad-hoc patterns for cross-page state (specifically the in-progress workout
draft) are **no longer permitted**. All new global state must be added as a
Zustand store slice in this directory.

## Why Zustand

- Minimal boilerplate compared to Redux.
- No Context Provider wrapping required (avoids re-render cascades).
- First-class support for persisting state to `localStorage` via the
  `persist` middleware — a direct requirement for draft workout survival
  across refresh (R4 / Task 2.4).
- Fully typed with TypeScript generics, matching the project's strict
  `tsconfig.json` settings.

## Store Inventory

| Store | File | Purpose |
|---|---|---|
| `useWorkoutStore` | `workoutStore.ts` | Tracks the single active in-progress workout (exercises, sets, timer state). Persisted to `localStorage` under key `gymlog-active-workout` so a refresh or accidental navigation never loses logged data. |

## Rules for Adding New Global State

1. **One store per bounded domain concern.** Do not add unrelated state to
   an existing store; create a new slice file instead.
2. **Server as source of truth.** Any state that is also persisted server-side
   (e.g. a `Workout` record) must treat the store as an optimistic client
   cache — always reconcile with server responses, never assume the client
   store alone is authoritative.
3. **No competing patterns.** Do not introduce React Context, Redux, Recoil,
   Jotai, or raw module-level singletons for state that outlives a single
   component tree. If Zustand is insufficient for a use case, that must be
   raised with the Product Manager before implementation (per the Definition
   of Done, rule 3).
4. **Persistence is explicit.** Only persist to `localStorage` what is
   necessary for draft-recovery UX. Do not persist derived/computed values —
   recompute them from persisted primitives on hydration.
5. **Selectors over full-store subscriptions.** Components should select the
   minimal slice of state they need (`useWorkoutStore((s) => s.activeWorkout)`)
   to avoid unnecessary re-renders.

## Testing

Store logic (reducers/actions) is unit tested under `tests/unit/store/`.
Because Zustand stores are plain functions returning state + actions, they
can be tested without any React rendering — see
`tests/unit/store/workoutStore.test.ts` for the pattern.
