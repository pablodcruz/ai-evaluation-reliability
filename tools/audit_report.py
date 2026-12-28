#!/usr/bin/env python3
"""Recount an exported report with the Python standard library, without trusting its totals."""

import argparse
import json
import sys
from pathlib import Path

MAX_BYTES = 2_000_000


def require(condition, message):
    if not condition:
        raise ValueError(message)


def distinct_pairs(pairs):
    record = {}
    for key, value in pairs:
        require(key not in record, "Duplicate JSON property")
        record[key] = value
    return record


def reject_constant(_):
    raise ValueError("Invalid JSON constant")


def audit(raw):
    """Audit binary aggregation only. The browser independently replays the original evaluator."""
    require(len(raw) <= MAX_BYTES, "Report is larger than 2 MB")
    data = json.loads(raw, object_pairs_hook=distinct_pairs, parse_constant=reject_constant)
    require(data["format"] == "training-partner/report-1", "Unsupported export")
    report = data["run"]["report"]
    cases = report["cases"]
    require(report["version"] == "1.0", "Unsupported report version")
    require(type(cases) is list and 1 <= len(cases) <= 250, "Invalid case count")
    seen, failed, blocked = set(), [], []
    count = possible = 0
    for case in cases:
        key = case["id"]
        require(type(key) is str and key.strip() and key not in seen, "Invalid or duplicate case")
        seen.add(key)
        criteria = set()
        missed = veto = False
        require(type(case["checks"]) is list and 1 <= len(case["checks"]) <= 64, "No checks for case")
        for check in case["checks"]:
            name, status = check["name"], check["status"]
            require(type(name) is str and name.strip() and name not in criteria,
                    "Invalid or duplicate check")
            criteria.add(name)
            require(status in ("pass", "fail", "blocked"), "Unknown check status")
            require(type(check["critical"]) is bool, "Invalid critical flag")
            possible += 1
            if status == "pass":
                count += 1
            else:
                missed = True
                veto = veto or check["critical"]
        require(case["pass"] is (not missed), "Incorrect case verdict")
        require(case["critical"] is veto, "Incorrect case severity")
        if missed:
            failed.append(key)
        if veto:
            blocked.append(key)
    totals = dict(checks=count, possible=possible, passed=len(seen) - len(failed),
                  total=len(seen), critical=len(blocked))
    require(report["totals"] == totals and all(type(n) is int for n in report["totals"].values()),
            "Stored totals differ from the checks")
    require(type(report["verdict"]) is str and report["verdict"].strip(), "Missing verdict")
    require(not blocked or report["verdict"] == "Block", "Critical veto ignored")
    return {"totals": totals, "failed": failed, "critical": blocked}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("report", type=Path, help="JSON report from Export JSON")
    args = parser.parse_args()
    try:
        with args.report.open("rb") as handle:
            result = audit(handle.read(MAX_BYTES + 1))
    except (OSError, ValueError, TypeError, KeyError, RecursionError) as exc:
        print(f"Cannot audit report — {exc}", file=sys.stderr)
        return 1
    print(json.dumps(result, indent=2))
    print("Aggregation reconciles. This cannot verify observations, policy or authorship.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
