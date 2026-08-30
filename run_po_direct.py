import os
import json
import re
import sys
from dotenv import load_dotenv
from google import genai
from google.genai import types

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

load_dotenv()

api_key = os.environ.get("GEMINI_API_KEY")
if not api_key:
    print("Error: GEMINI_API_KEY not found in environment.")
    sys.exit(1)

client = genai.Client(api_key=api_key)

APP_ROOT = "gymlog-app"
NOTES_FILE = "notes.txt"
TRANSCRIPT_FILE = "po_roadmap_output.md"

def build_repo_summary(root_dir):
    summary = []
    target_dirs = ["src/app", "src/components", "src/lib", "src/hooks", "src/store", "prisma"]
    
    for td in target_dirs:
        full_path = os.path.join(root_dir, td)
        if os.path.exists(full_path):
            summary.append(f"\n--- Directory: {td} ---")
            for root, dirs, files in os.walk(full_path):
                rel_path = os.path.relpath(root, root_dir)
                for f in files:
                    if not f.endswith(".test.ts") and not f.endswith(".test.js"):
                        summary.append(os.path.join(rel_path, f))
    return "\n".join(summary)

def clean_markdown_fences(text: str) -> str:
    cleaned = text.strip()
    cleaned = re.sub(r"^```[a-zA-Z]*\n", "", cleaned)
    cleaned = re.sub(r"\n```$", "", cleaned)
    return cleaned.strip()

# 1. List available models on your account
print("Checking available models for your API Key...")
try:
    available_models = [m.name for m in client.models.list()]
    print(f"Available models found: {available_models[:5]}...")
except Exception as e:
    print(f"Could not list models: {e}")
    available_models = []

repo_tree = build_repo_summary(APP_ROOT)

prompt = f"""
You are the Senior Technical Product Owner for the gymlog application.
Your goal is to audit the application state based on the provided codebase structure and known facts, then generate a prioritized roadmap in '{NOTES_FILE}'.

Codebase structure summary ({APP_ROOT}):
{repo_tree}

Already shipped (do NOT propose rebuilding these — verify/harden only if necessary):
- Rest timer: 90s default, controls, completion alert.
- Branding: Yam logo, PWA installability.
- Smart auto-generated sessions (src/lib/planner.ts) + weight/rep memory (src/lib/history.ts).
- Exercise knowledge base with form cues (src/lib/exerciseKnowledge.ts) and details modal.
- Progress analytics (src/lib/progressAnalytics.ts): estimated 1RM, baseline progression, PPL segmentation; /progress page.
- Progressive overload (src/lib/overload.ts), RPE/RIR logging, plate calculator.

Known weak points & measured state:
- Unit tests exist ONLY for src/lib/__tests__/ (173 tests, passing). NO component/hook/store/API tests.
- Jest coverage is 51.4% (below 70% threshold).
- Legacy Express/Mongoose tests under server/ fail due to missing dependencies.
- `npm run lint` fails repo-wide due to unused-vars rule error in eslint config.
- docs/api-spec.yaml is stale.
- Playwright e2e setup fails (missing ./tests/e2e directory).
- Missing features: dark mode, unit preferences (kg/lbs), post-completion workout editing, data export.

INSTRUCTIONS FOR OUTPUT:
Write the complete '{NOTES_FILE}' file text. It MUST match this structure exactly:

# notes.txt - Product Owner Roadmap Brief

# ---- GENERAL AGENT GUIDELINES ----
# 1. Execute tasks sequentially feature by feature.
# 2. Commit locally after each feature; do NOT push to remote.
# 3. Run type-check (`npm run type-check` or `npx tsc`) and build (`npm run build`) after each feature.
# 4. Log any blocking issues clearly rather than retrying indefinitely.

Then carry 5 to 7 sequenced feature sections, structured exactly like:

[TODO] FEATURE 1: <SHORT TITLE>
- Problem Statement: <one or two sentences describing the user/dev issue>
- Rationale: <why this ranks here>
- Steps:
  1. <concrete step naming specific files>
  2. <concrete step>
- Acceptance Criteria:
  - <observable criteria>
- Out of Scope: <what is explicitly excluded>

Provide ONLY the final content of notes.txt without markdown formatting blocks (like ```txt or ```) so it can be saved directly.
"""

# Try formats supported by the SDK
candidate_models = [
    "models/gemini-2.5-flash",
    "gemini-2.5-flash",
    "models/gemini-1.5-flash",
    "gemini-1.5-flash-latest",
    "models/gemini-1.5-pro"
]

# Prioritize models dynamically returned by list() if present
if available_models:
    candidate_models = available_models + candidate_models

roadmap_text = None

for model_name in candidate_models:
    try:
        print(f"Attempting API request with model: {model_name}...")
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.2,
                max_output_tokens=8192,
            )
        )
        if response and response.text:
            roadmap_text = clean_markdown_fences(response.text)
            print(f"\n Successfully generated roadmap using {model_name}!")
            break
    except Exception as err:
        print(f"Failed with {model_name}: {err}")

if not roadmap_text:
    print("\nAPI Error: All candidate models failed.")
    sys.exit(1)

try:
    with open(NOTES_FILE, "w", encoding="utf-8") as f:
        f.write(roadmap_text)

    with open(TRANSCRIPT_FILE, "w", encoding="utf-8") as f:
        f.write(roadmap_text)

    print(f"\n SUCCESS! Roadmap written to {NOTES_FILE} and saved to {TRANSCRIPT_FILE}.")
    print("\n--- Output Preview ---")
    print(roadmap_text[:600] + "\n...")

except Exception as e:
    print(f"\n File writing error: {e}")