import os
import sys
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

load_dotenv()

api_key = os.environ.get("GEMINI_API_KEY")
if not api_key:
    print("Error: GEMINI_API_KEY not found.")
    sys.exit(1)

client = genai.Client(api_key=api_key)
MODEL_NAME = "models/gemma-4-26b-a4b-it"
NOTES_FILE = "notes.txt"
LOG_FILE = "full_execution_log.md"

def load_notes():
    if not os.path.exists(NOTES_FILE):
        print(f"Error: {NOTES_FILE} not found!")
        sys.exit(1)
    with open(NOTES_FILE, "r", encoding="utf-8") as f:
        return f.read()

def parse_features(notes_text):
    raw_features = notes_text.split("[TODO]")
    features = []
    for rf in raw_features[1:]:
        features.append("[TODO]" + rf.strip())
    return features

def execute_feature(feature_text, log_file_handle):
    header = f"\n==========================================\nExecuting Feature:\n{feature_text.splitlines()[0]}\n==========================================\n"
    print(header)
    log_file_handle.write(header + "\n")
    
    prompt = f"""
You are the Lead Full-Stack Software Engineer working on the `gymlog-app` codebase.
Execute the following feature specified in the roadmap brief:

{feature_text}

Instructions:
1. Provide precise file modifications or step-by-step code snippets required to complete this feature.
2. Ensure no linting or type-check issues are introduced.
3. Keep implementation clean, robust, and completely functional.
"""

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.1,
                max_output_tokens=8192,
            )
        )
        output = response.text if response and response.text else "No output generated."
        print(" Proposed Implementation generated and logged.\n")
        log_file_handle.write(output + "\n\n")
            
    except Exception as e:
        err_msg = f" Error executing feature API call: {e}"
        print(err_msg)
        log_file_handle.write(err_msg + "\n\n")

def main():
    notes = load_notes()
    features = parse_features(notes)
    print(f"Found {len(features)} features in {NOTES_FILE}. Running overnight execution mode...\n")
    
    with open(LOG_FILE, "w", encoding="utf-8") as log_f:
        log_f.write("# GymLog Automated Development Execution Log\n\n")
        
        for idx, feat in enumerate(features, 1):
            print(f"[Progress: Feature {idx}/{len(features)}]")
            execute_feature(feat, log_f)
            # השהייה קלה בין בקשות למניעת עומס ערוצים
            time.sleep(2)
            
    print(f"\n ALL FEATURES COMPLETED! Full log saved to {LOG_FILE}.")

if __name__ == "__main__":
    main()