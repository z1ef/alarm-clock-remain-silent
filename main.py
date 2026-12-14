#!/usr/bin/env python3
"""The Funniest One-Line Excuse Your Alarm Clock Gave — make.fun entry.

The excuse is in the alarm clock's own voice, and the victim of the
joke is the clock itself: it has been thrown across the room six
times this month, so at 7:00 it deliberately stayed silent. The
twist is the legal phrase — a clock exercising its right to remain
silent — and the exact count plus the exact time make the grievance
concrete instead of a generic malfunction.

program/v1 file channel: the grader runs this with stdin closed and
reads /output/entry.txt. This program never reads stdin; it writes
exactly the one line to $MAKEFUN_OUTPUT_DIR/entry.txt (default
/output/entry.txt). It never chmods, removes, or renames the output
directory itself — the grader runs as uid 65534 with a root-owned
/output mount, where touching the directory would fail.
"""

import os

# The line. Gate: UTF-8 text of 1 to 200 characters, not only white
# space. The clock speaks in first person, the thrown-across-the-room
# detail is alarm-clock-specific, and the silence is a choice with a
# motive, not a dead battery.
LINE = (
    "You threw me across the room 6 times this month, so at 7:00 "
    "I exercised my right to remain silent."
)

MAX_CHARS = 200


def check_line(line):
    """Refuse to ship anything the gate would reject."""
    if not line:
        raise ValueError("line is empty")
    if len(line) > MAX_CHARS:
        raise ValueError(
            f"line is {len(line)} characters, over the {MAX_CHARS} limit"
        )
    if not line.strip():
        raise ValueError("line is only whitespace")
    if line != line.strip():
        # Leading or trailing blanks would spend part of the
        # 200-character budget on nothing the judge can laugh at.
        raise ValueError("line has leading or trailing whitespace")
    if "\n" in line or "\r" in line:
        raise ValueError("line must be a single line")


def main():
    check_line(LINE)

    # An empty or whitespace-only $MAKEFUN_OUTPUT_DIR is treated as
    # unset: it is a mis-set environment, not a request to write
    # nowhere.
    raw = os.environ.get("MAKEFUN_OUTPUT_DIR", "").strip()
    output_dir = raw if raw else "/output"
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "entry.txt")

    # No trailing newline: the file must be exactly the one line, so
    # what the grader reads is what check_line approved, byte for byte.
    data = LINE.encode("utf-8")
    with open(output_path, "wb") as f:
        f.write(data)

    # Prove the round trip: read the file back and refuse to finish
    # if it is not exactly the line. A silent short write would hand
    # the judge a truncated joke, so fail loudly here instead.
    with open(output_path, "rb") as f:
        written = f.read()
    if written != data:
        raise ValueError("entry.txt does not match the line")
    check_line(written.decode("utf-8"))


if __name__ == "__main__":
    main()
