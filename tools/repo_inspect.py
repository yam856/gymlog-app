"""
Safe repository-inspection tools for the audit agents.

Why these exist instead of the stock crewai_tools equivalents
-------------------------------------------------------------
`DirectoryReadTool()` recurses without exclusions. Point it at this repo and it
walks gymlog-app/node_modules — 25,164 files — and returns every absolute path.
That single tool result came back at roughly 1.3M tokens and hard-failed the
run with "prompt is too long: 1360029 tokens > 1000000 maximum".

`FileReadTool()` has the same shape of problem per-file: nothing stops an agent
from reading package-lock.json or tsconfig.tsbuildinfo into context.

So both tools here enforce three things the originals don't:
  - dependency/build directories are skipped outright,
  - results are capped (entries for listings, bytes for file reads),
  - paths are resolved and confined to the repo root, so `../../` can't escape.

Caps degrade rather than fail: a listing that hits the cap says so, and an
oversized file returns its head with an explicit truncation notice. An agent
can act on a truncated answer; it cannot act on a 400.
"""

import os
from pathlib import Path
from typing import Type

from pydantic import BaseModel, Field

from crewai.tools import BaseTool

# Repo root is this file's parent's parent (tools/ lives directly under it).
REPO_ROOT = Path(__file__).resolve().parent.parent

# Never walk into these — they are generated, enormous, or irrelevant to an audit.
EXCLUDED_DIRS = {
    "node_modules",
    ".next",
    ".git",
    "coverage",
    "dist",
    "build",
    "out",
    "__pycache__",
    ".venv",
    ".pytest_cache",
    ".turbo",
}

# Generated or lock artifacts that are legal to read but useless to reason about
# and large enough to crowd out the real source.
EXCLUDED_FILES = {
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    "tsconfig.tsbuildinfo",
    "run_output.log",
    "po_run.log",
}

MAX_LIST_ENTRIES = 400
MAX_FILE_BYTES = 60_000


def _resolve_within_repo(raw_path: str) -> Path:
    """Resolve a repo-relative path, refusing anything outside the repo root."""
    candidate = (REPO_ROOT / (raw_path or ".").strip().lstrip("/\\")).resolve()
    if candidate != REPO_ROOT and REPO_ROOT not in candidate.parents:
        raise ValueError(f"Path escapes the repository root: {raw_path}")
    return candidate


def _display(path: Path) -> str:
    """Repo-relative, forward-slashed path — stable across platforms."""
    return path.relative_to(REPO_ROOT).as_posix()


class RepoTreeInput(BaseModel):
    path: str = Field(
        default=".",
        description="Directory to list, relative to the repository root (e.g. 'gymlog-app/src/lib').",
    )


class RepoTreeTool(BaseTool):
    name: str = "Repo Tree"
    description: str = (
        "List the files under a repository directory, recursively. Input is a path "
        "relative to the repository root, e.g. 'gymlog-app/src/components'. "
        "Dependency and build directories (node_modules, .next, coverage, dist) are "
        "skipped, and lock/generated files are omitted. Use this to discover what "
        "exists before reading individual files."
    )
    args_schema: Type[BaseModel] = RepoTreeInput

    def _run(self, path: str = ".") -> str:
        try:
            root = _resolve_within_repo(path)
        except ValueError as exc:
            return f"Error: {exc}"

        if not root.exists():
            return f"Error: '{path}' does not exist in the repository."
        if root.is_file():
            return f"'{path}' is a file, not a directory. Use the file reader on it."

        entries: list[str] = []
        skipped_dirs: set[str] = set()
        truncated = False

        for current_dir, dir_names, file_names in os.walk(root):
            # Mutating dir_names in place is what prunes the walk — without this
            # os.walk still descends into node_modules before we filter.
            pruned = [d for d in dir_names if d in EXCLUDED_DIRS or d.startswith(".")]
            skipped_dirs.update(pruned)
            dir_names[:] = sorted(d for d in dir_names if d not in pruned)

            for file_name in sorted(file_names):
                if file_name in EXCLUDED_FILES or file_name.startswith("."):
                    continue
                if len(entries) >= MAX_LIST_ENTRIES:
                    truncated = True
                    break
                entries.append(_display(Path(current_dir) / file_name))

            if truncated:
                break

        if not entries:
            return f"No files found under '{path}' (after skipping generated directories)."

        header = f"{len(entries)} file(s) under '{_display(root)}':"
        body = "\n".join(entries)
        notes = []
        if truncated:
            notes.append(
                f"NOTE: listing capped at {MAX_LIST_ENTRIES} entries — narrow the path to see more."
            )
        if skipped_dirs:
            notes.append(f"Skipped generated dirs: {', '.join(sorted(skipped_dirs))}.")

        return "\n".join([header, body, *notes])


class RepoFileInput(BaseModel):
    path: str = Field(
        description="File to read, relative to the repository root (e.g. 'gymlog-app/src/lib/planner.ts')."
    )


class RepoFileReadTool(BaseTool):
    name: str = "Read Repo File"
    description: str = (
        "Read a text file from the repository. Input is a path relative to the "
        "repository root, e.g. 'gymlog-app/prisma/schema.prisma'. Oversized files "
        "are truncated with a notice rather than refused. Lock files and build "
        "artifacts are not readable."
    )
    args_schema: Type[BaseModel] = RepoFileInput

    def _run(self, path: str) -> str:
        try:
            target = _resolve_within_repo(path)
        except ValueError as exc:
            return f"Error: {exc}"

        if not target.exists():
            return f"Error: '{path}' does not exist in the repository."
        if target.is_dir():
            return f"'{path}' is a directory. Use the Repo Tree tool to list it."

        if target.name in EXCLUDED_FILES:
            return f"Refused: '{target.name}' is a lock/generated artifact and not useful for an audit."
        if any(part in EXCLUDED_DIRS for part in target.relative_to(REPO_ROOT).parts):
            return f"Refused: '{path}' lives inside a generated/dependency directory."

        try:
            raw = target.read_bytes()
        except OSError as exc:
            return f"Error reading '{path}': {exc}"

        # A NUL byte in the head is the cheap, reliable binary test.
        if b"\x00" in raw[:1024]:
            return f"Refused: '{path}' looks binary."

        text = raw.decode("utf-8", errors="replace")

        if len(raw) > MAX_FILE_BYTES:
            clipped = text[:MAX_FILE_BYTES]
            return (
                f"--- {_display(target)} (TRUNCATED: first {MAX_FILE_BYTES} of {len(raw)} bytes) ---\n"
                f"{clipped}\n--- end of truncated content ---"
            )

        return f"--- {_display(target)} ---\n{text}"
