"""Strip machine specific details out of a captured log before it is committed.

Usage: python scripts/normalize_log.py <log file> [repo dir]

Replaces the absolute repository path with <repo>, any remaining drive letter
path token with <path>, and shortens 40 character commit hashes to 7 characters.
"""

import os
import re
import sys
from pathlib import Path

HEX40 = re.compile(r"\b[0-9a-f]{40}\b")


def looks_like_windows_path(token: str) -> bool:
    if len(token) < 3:
        return False
    if not token[0].isalpha() or token[1] != ":":
        return False
    return token[2] == os.sep or token[2] == "/"


def main() -> int:
    if len(sys.argv) < 2:
        print("usage: normalize_log.py <log file> [repo dir]")
        return 2

    log_path = Path(sys.argv[1])
    repo_dir = Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else Path.cwd().resolve()
    text = log_path.read_text(encoding="utf-8", errors="replace")

    variants = {
        str(repo_dir),
        repo_dir.as_posix(),
        str(repo_dir).replace(os.sep, "/"),
    }
    for variant in variants:
        text = text.replace(variant, "<repo>")

    tokens = text.split(" ")
    tokens = ["<path>" if looks_like_windows_path(token) else token for token in tokens]
    text = " ".join(tokens)

    text = HEX40.sub(lambda match: match.group(0)[:7], text)

    log_path.write_text(text, encoding="utf-8")
    print("normalized", log_path.name, len(text), "chars")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
