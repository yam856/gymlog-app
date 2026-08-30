"""
Product Owner (PO) runner — the audit-and-plan stage, in isolation.

Why this exists alongside run.py
--------------------------------
`run.py` kicks off the full sequential crew: product manager -> developer -> QA.
The developer stage is handed a FileWriterTool and told to "implement the
required features ... directly into the repository files". That is the right
shape for a build run, but it is the wrong tool for "audit the product and give
me a roadmap": it would let an autonomous agent rewrite gymlog-app/src.

So this runner loads *only* agents/gymlog_product_manager.jsonc and scopes its
write access to the single artifact it is supposed to produce — notes.txt.
Nothing here can touch application source.

notes.txt is not just a report: run.py's first task reads it back as the user's
constraints and feature requests, so the roadmap written here becomes the
Lead Developer's brief on the next crew run. That is why the output format is
pinned to the structure the crew already knows how to consume.
"""

import json
import os
import sys

from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process, LLM
from crewai_tools import FileWriterTool

from tools.repo_inspect import RepoFileReadTool, RepoTreeTool

# The Windows console defaults to cp1252 and cannot print non-ASCII text.
# Switching to UTF-8 prevents UnicodeEncodeError crashes on print().
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

load_dotenv()

# Extract model from env, defaulting to the stable gemini-2.0-flash model
raw_model = os.environ.get("MODEL", "gemini-2.0-flash")

# Ensure proper formatting for CrewAI / Google GenAI SDK
if raw_model.startswith("gemini/"):
    formatted_model = raw_model
else:
    formatted_model = f"gemini/{raw_model}"

gemini_llm = LLM(
    model=formatted_model,
    api_key=os.environ.get("GEMINI_API_KEY"),
    max_tokens=8192,
    stream=True,
    timeout=600,
)

APP_ROOT = "gymlog-app"
NOTES_FILE = "notes.txt"
TRANSCRIPT_FILE = "po_roadmap_output.md"


def load_jsonc(file_path):
    """Strip whole-line // comments so the annotated .jsonc parses as JSON."""
    with open(file_path, "r", encoding="utf-8") as f:
        lines = [line for line in f.readlines() if not line.strip().startswith("//")]
        return json.loads("".join(lines))


po_config = load_jsonc("agents/gymlog_product_manager.jsonc")
po_settings = po_config.get("settings", {})

product_owner = Agent(
    role=po_config.get("role"),
    goal=po_config.get("goal"),
    backstory=po_config.get("backstory"),
    llm=gemini_llm,
    tools=[RepoTreeTool(), RepoFileReadTool(), FileWriterTool()],
    allow_delegation=False,
    max_iter=40,
    respect_context_window=True,
    verbose=po_settings.get("verbose", True),
)

# Everything already shipped, from the git history.
SHIPPED = """
Already shipped (do NOT propose rebuilding these — verify them instead):
  - Rest timer: 90s default, +/-30s controls, completion alert.
  - Branding: Yam logo, PWA installability (manifest, generated icons).
  - Smart auto-generated sessions (src/lib/planner.ts) + weight/rep memory
    (src/lib/history.ts); GET /api/workouts/suggestion,
    GET /api/exercises/:id/last-performance.
  - Exercise knowledge base with form cues (src/lib/exerciseKnowledge.ts) and
    an details modal on every exercise surface.
  - Progress analytics (src/lib/progressAnalytics.ts): estimated 1RM per lift,
    baseline-relative progression per muscle group, push/pull/legs
    segmentation; GET /api/analytics/progress; /progress page.
  - Progressive overload (src/lib/overload.ts), RPE/RIR logging
    (src/lib/rpe.ts + EffortPicker), plate calculator (src/lib/plates.ts).
"""

# Known weak points, measured rather than guessed.
KNOWN_GAPS = """
Test inventory (so you do not need to open any test file):
  - Unit tests exist ONLY for src/lib, in src/lib/__tests__/: planner.test.ts,
    history.test.ts, exerciseKnowledge.test.ts, progressAnalytics.test.ts,
    overload.test.ts, plates.test.ts, rpe.test.ts. 173 tests, all passing.
  - There are NO component tests, NO hook tests, NO store tests, and NO API
    route handler tests anywhere in the project.

Measured facts about the current state (verified, use these):
  - Jest global coverage threshold is 70% and the suite does not meet it:
    51.4% overall, 67.3% for src/lib. Untested modules: src/store/workoutStore.ts,
    all of src/hooks/, and src/lib/{api,auth,db,pr,serializers,analytics}.ts,
    plus most of src/lib/utils.ts.
  - server/tests/*.test.js (a legacy Express/Mongoose prototype under server/)
    cannot run: "Cannot find module 'mongoose'". Mongoose is not a dependency
    of gymlog-app. Two suites fail on every run.
  - `npm run lint` fails repo-wide with "Definition for rule
    '@typescript-eslint/no-unused-vars' was not found" — the eslint config
    references a rule the installed plugin set does not provide.
  - docs/api-spec.yaml is stale: it documents none of the endpoints added after
    the initial phase.
  - There is zero e2e coverage: playwright.config.ts sets testDir './tests/e2e'
    and that directory does not exist, so `npm run test:e2e` fails immediately.
    No .spec.ts files exist anywhere in the project.
  - The app has no dark mode, no unit preference setting, no workout editing
    after completion, and no data export. Verify each of these before relying
    on it — they are observations to check, not established facts.
"""

audit_task = Task(
    description=f"""
Audit the gymlog application as its Product Owner, then write a roadmap.

STEP 1 — AUDIT THE REAL CODEBASE. Use the 'Repo Tree' tool to list directories
and 'Read Repo File' to open files. Both take paths relative to the repository
root, so 'gymlog-app/src/lib' and 'gymlog-app/package.json' are valid inputs.
Start with '{APP_ROOT}/src' and work through
the areas that matter: '{APP_ROOT}/src/app' (routes and API handlers),
'{APP_ROOT}/src/components', '{APP_ROOT}/src/lib', '{APP_ROOT}/src/hooks',
'{APP_ROOT}/src/store', and '{APP_ROOT}/prisma/schema.prisma' for the data
model. Also read '{APP_ROOT}/package.json'. Do not speculate about files you
have not opened — every claim in your audit must come from something you read.

Read efficiently. Use 'Repo Tree' to see what exists, then open only the files
you actually need to judge the product — the tree listing alone already tells
you a great deal about coverage and structure. Do not open files under
'__tests__' (the test inventory is summarised for you below), and never re-read
a file you have already read. Budget roughly 12-18 file reads for the whole
audit, then move to STEP 2. Breadth of understanding matters more here than
exhaustively reading any one module.

{SHIPPED}
{KNOWN_GAPS}

STEP 2 — EVALUATE THE PRODUCT. Judge it as a product, not just as code. Where
is the user journey incomplete? What would a lifter hit on day one that would
stop them coming back on day thirty? Weigh user value against effort, and be
willing to rank a boring reliability fix above a shiny feature when that is
the honest call.

STEP 3 — WRITE THE ROADMAP TO '{NOTES_FILE}'. Use FileWriterTool with
filename='{NOTES_FILE}', directory='.', overwrite=True.

'{NOTES_FILE}' is consumed by the crew on its next run as the Lead Developer's
brief, so match the format it already uses exactly:

  - Open with a '# notes.txt' comment header. Lines starting with '#' are
    treated as comments by the crew.
  - Then a '# ---- GENERAL AGENT GUIDELINES ----' block of working rules
    (sequential execution, commit locally but never push, run build and
    type-check after each feature, log blockers rather than retrying forever).
  - Then one section per feature, in execution order, each shaped like:

      [TODO] FEATURE <n>: <SHORT TITLE>
      - Problem Statement: <the user-facing problem, one or two sentences>
      - Rationale: <why this ranks here>
      - Steps:
        1. <concrete, single-purpose task naming the real file or module>
        2. ...
      - Acceptance Criteria:
        - <observable, checkable outcome>
      - Out of Scope: <what this feature deliberately does not include>

Rules for the roadmap itself:
  - Sequence it so earlier features unblock later ones.
  - Reference real paths you confirmed during the audit.
  - Every step must be small enough to be unambiguous to implement.
  - State what is out of scope for each feature — this is the main defence
    against scope creep.
  - Do not re-propose shipped work. If something shipped needs hardening, say
    so explicitly and frame it as hardening.

Aim for 5 to 7 features. Quality and specificity matter more than volume.
""",
    expected_output=(
        "Confirmation that notes.txt was written, plus the full roadmap text: a "
        "commented header, a general agent guidelines block, and 5-7 sequenced "
        "[TODO] FEATURE sections each carrying Problem Statement, Rationale, "
        "numbered Steps, Acceptance Criteria, and Out of Scope."
    ),
    agent=product_owner,
)

po_crew = Crew(
    agents=[product_owner],
    tasks=[audit_task],
    process=Process.sequential,
    verbose=True,
)

if __name__ == "__main__":
    print(f"Running Product Owner audit with {formatted_model} (PO stage only)...")
    result = po_crew.kickoff()

    with open(TRANSCRIPT_FILE, "w", encoding="utf-8") as f:
        f.write(str(result))

    print("\n=== PO audit complete ===")
    print(f"(raw output also saved to {TRANSCRIPT_FILE})")
    print(result)