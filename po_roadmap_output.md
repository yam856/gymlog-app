# notes.txt - Product Owner Roadmap Brief

# ---- GENERAL AGENT GUIDELINES ----
# 1. Execute tasks sequentially feature by feature.
# 2. Commit locally after each feature; do NOT push to remote.
# 3. Run type-check (`npm run type-check` or `npx tsc`) and build (`npm run build`) after each feature.
# 4. Log any blocking issues clearly rather than retrying indefinitely.

[TODO] FEATURE 1: REPAIR BUILD PIPELINE & LINTING
- Problem Statement: The repository is currently unbuildable and unlintable due to `unused-vars` errors and configuration mismatches.
- Rationale: This is a hard blocker for CI/CD and prevents any reliable automated testing or deployment.
- Steps:
  1. Update ESLint configuration to resolve or properly handle `unused-vars` errors.
  2. Run `npm run lint --fix` and manually resolve remaining errors in `src/app/` and `src/components/`.
  3. Verify that `npm run build` completes without errors.
- Acceptance Criteria:
  - `npm run lint` returns zero errors.
  - `npm run build` completes successfully.
- Out of Scope: Refactoring the entire ESLint rule set or changing the linting engine.

[TODO] FEATURE 2: STABILIZE TESTING & COVERAGE
- Problem Statement: Test coverage is below the 70% threshold, and the E2E setup is broken/missing.
- Rationale: We cannot safely implement complex features like unit preferences or editing without a regression safety net.
- Steps:
  1. Clean up/remove broken legacy Express/Mongoose tests in `server/` to clear the test runner.
  2. Initialize Playwright and create the `./tests/e2e` directory.
  3. Implement component tests for critical forms in `src/components/forms/` (e.g., `SetInput.tsx`, `PlateCalculator.tsx`).
  4. Run coverage reports to ensure Jest coverage reaches > 70%.
- Acceptance Criteria:
  - Jest coverage report shows > 70% coverage.
  - Playwright smoke test passes for the main dashboard flow.
- Out of Scope: Writing tests for the legacy Express server.

[TODO] FEATURE 3: UNIT PREFERENCE SYSTEM (KG/LBS)
- Problem Statement: The application lacks the ability to toggle between metric and imperial units, limiting global usability.
- Rationale: Essential for user retention in different geographic markets.
- Steps:
  1. Update `prisma/schema.prisma` to include a `unitPreference` field in the User model.
  2. Update `src/store/workoutStore.ts` to manage and persist the current unit state.
  3. Refactor `src/components/forms/PlateCalculator.tsx` and `src/components/forms/SetInput.tsx` to consume the unit preference.
  4. Update `src/lib/plates.ts` to handle unit-aware calculations.
- Acceptance Criteria:
  - User can select KG or LBS in settings.
  - All weight inputs and plate calculations reflect the selected unit.
- Out of Scope: Adding complex conversions like "stones" or "ounces".

[TODO] FEATURE 4: POST-COMPLETION WORKOUT EDITING
- Problem Statement: Users cannot correct mistakes in weight or reps once a workout has been marked as completed.
- Rationale: Data integrity is paramount for accurate progress analytics.
- Steps:
  1. Implement a `PATCH` endpoint in `src/app/api/workouts/[workoutId]/route.ts` to allow partial updates.
  2. Update `src/app/workouts/[workoutId]/page.tsx` to enable an "Edit Mode" for completed sessions.
  3. Ensure `src/lib/history.ts` correctly recalculates progression data after an edit.
- Acceptance Criteria:
  - Users can modify sets, reps, or weight in a finished workout.
  - Analytics in `/progress` update to reflect the corrected data.
- Out of Scope: Real-time collaborative editing or multi-user workout sessions.

[TODO] FEATURE 5: DARK MODE SUPPORT
- Problem Statement: The UI lacks a dark mode, which is a standard requirement for gym environments (low light).
- Rationale: Improves user experience and accessibility.
- Steps:
  1. Integrate `next-themes` and wrap the application in `src/app/providers.tsx`.
  2. Add a theme toggle component to `src/components/layout/Navbar.tsx`.
  3. Audit and update `src/components/ui/` (Card, Input, Button) to use Tailwind `dark:` variants.
- Acceptance Criteria:
  - A visible toggle exists in the Navbar.
  - The UI is fully legible and aesthetically consistent in both light and dark modes.
- Out of Scope: Creating custom high-contrast themes or user-defined color palettes.

[TODO] FEATURE 6: DATA PORTABILITY (EXPORT)
- Problem Statement: Users have no way to export their workout history, creating "vendor lock-in" anxiety.
- Rationale: Increases user trust and provides value for power users.
- Steps:
  1. Create a new API route `src/app/api/analytics/export/route.ts` to aggregate user workout data.
  2. Implement a CSV/JSON serialization logic in `src/lib/serializers.ts`.
  3. Add an "Export Data" button to the `src/app/dashboard/page.tsx`.
- Acceptance Criteria:
  - Clicking "Export" triggers a download of a valid CSV/JSON file containing all historical workout data.
- Out of Scope: Direct integration with Apple Health or Google Fit.