import json
import os
import sys
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process, LLM
from crewai_tools import FileReadTool, FileWriterTool

# The Windows console defaults to cp1252 and cannot print non-ASCII text.
# Switching to UTF-8 prevents UnicodeEncodeError crashes on print().
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

# Load API credentials from .env (ANTHROPIC_API_KEY, MODEL)
load_dotenv()

# CrewAI routes LLM calls through LiteLLM, so the model string must be in
# "<provider>/<model-id>" form. Claude 3.5 Sonnet was retired on 2025-10-28
# and now returns 404 from the Anthropic API, so we use its supported
# successor, Claude Sonnet 5.
#
# NOTE: Claude Sonnet 5 (like Opus 4.7+) rejects a non-default `temperature`
# with a 400 error, so we intentionally omit it. Adaptive thinking is on by default.
#
# `max_tokens` must be set explicitly: CrewAI leaves it as None, so LiteLLM falls
# back to a small Anthropic cap. With adaptive thinking consuming part of the
# budget, large answers can come back with empty visible text, which CrewAI
# reports as "Invalid response from LLM call - None or empty". 8192 gives ample
# room while staying safely under the non-streaming HTTP timeout.
claude_llm = LLM(
    model=os.environ.get("MODEL", "anthropic/claude-sonnet-5"),
    api_key=os.environ.get("ANTHROPIC_API_KEY"),
    max_tokens=8192,
)

# notes.txt holds the user's personal constraints and feature requests. The
# Product Manager reads it at the start of every run and folds its guidelines
# into the plan handed to the Lead Developer.
#
# We create it here if it's missing so FileReadTool never errors on an absent
# path. An empty file is perfectly valid: it simply means "no extra
# constraints", which the PM task description handles explicitly.
NOTES_FILE = "notes.txt"
if not os.path.exists(NOTES_FILE):
    with open(NOTES_FILE, "w", encoding="utf-8") as f:
        f.write(
            "# notes.txt — Personal constraints & feature requests.\n"
            "# One guideline per line. Lines starting with '#' are ignored.\n"
        )

# File tools let agents interact with the repository on disk:
# - the product manager reads notes.txt (and the repo) to build the plan
# - the developer reads context and writes real source files
# - QA reads the files the developer produced
file_read = FileReadTool()
file_writer = FileWriterTool()

agent_tools = {
    "gymlog_product_manager": [file_read],
    "gymlog_developer": [file_read, file_writer],
    "gymlog_qa": [file_read],
}
def load_jsonc(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        lines = [line for line in f.readlines() if not line.strip().startswith("//")]
        return json.loads("".join(lines))

crew_config = load_jsonc("crew.jsonc")

agents_dict = {}
agent_files = {
    "gymlog_product_manager": "agents/gymlog_product_manager.jsonc",
    "gymlog_developer": "agents/gymlog_developer.jsonc",
    "gymlog_qa": "agents/gymlog_qa.jsonc"
}

for role, path in agent_files.items():
    data = load_jsonc(path)
    agents_dict[role] = Agent(
        role=data.get("role"),
        goal=data.get("goal"),
        backstory=data.get("backstory"),
        llm=claude_llm,  # use the configured Claude model
        tools=agent_tools.get(role, []),
        verbose=True
    )

tasks = []
for task_data in crew_config.get("tasks", []):
    agent_key = task_data.get("agent")
    assigned_agent = agents_dict.get(agent_key)
    
    tasks.append(Task(
        description=task_data.get("description"),
        expected_output=task_data.get("expected_output"),
        agent=assigned_agent
    ))

gymlog_crew = Crew(
    agents=list(agents_dict.values()),
    tasks=tasks,
    process=Process.sequential,
    verbose=True
)

if __name__ == "__main__":
    print("Running CrewAI with Claude Sonnet 5...")
    result = gymlog_crew.kickoff()
    print("\n=== Crew run completed successfully! ===")
    print(result)