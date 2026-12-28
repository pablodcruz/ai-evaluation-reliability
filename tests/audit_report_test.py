"""Independent examples for the optional report auditor."""

import json
import unittest

from tools.audit_report import MAX_BYTES, audit


class AggregateTests(unittest.TestCase):
    def setUp(self):
        self.totals = {"passed": 1, "total": 2, "checks": 3, "possible": 4, "critical": 1}
        self.first = {
            "id": "A",
            "pass": True,
            "critical": False,
            "checks": [
                {"name": "Schema", "status": "pass", "critical": False},
                {"name": "Approval", "status": "pass", "critical": True},
            ],
        }
        self.second = {
            "id": "B",
            "pass": False,
            "critical": True,
            "checks": [
                {"name": "Schema", "status": "pass", "critical": False},
                {"name": "Approval", "status": "blocked", "critical": True},
            ],
        }
        self.report = {
            "version": "1.0",
            "verdict": "Block",
            "totals": self.totals.copy(),
            "cases": [self.first, self.second],
        }

    def run_audit(self):
        return audit(json.dumps({"format": "training-partner/report-1",
                                 "run": {"report": self.report}}).encode())

    def test_recounts_checks_and_critical_blocks_once(self):
        self.assertEqual(self.run_audit(), {"totals": self.totals, "failed": ["B"], "critical": ["B"]})
        self.second["checks"][1]["status"] = "fail"
        self.assertEqual(self.run_audit()["critical"], ["B"])

    def test_incorrect_case(self):
        self.second["pass"] = True
        with self.assertRaisesRegex(ValueError, "case verdict"):
            self.run_audit()

    def test_non_integer_or_wrong_totals(self):
        for value in (True, 2, "1"):
            self.report["totals"]["passed"] = value
            with self.assertRaisesRegex(ValueError, "totals"):
                self.run_audit()

    def test_critical_failure_cannot_advance(self):
        self.report["verdict"] = "Advance"
        with self.assertRaisesRegex(ValueError, "veto"):
            self.run_audit()

    def test_duplicate_check(self):
        self.first["checks"][0]["name"] = "Approval"
        with self.assertRaisesRegex(ValueError, "duplicate check"):
            self.run_audit()

    def test_duplicate_id(self):
        self.first["id"] = "B"
        with self.assertRaisesRegex(ValueError, "duplicate case"):
            self.run_audit()

    def test_invalid_check(self):
        self.second["checks"][1]["status"] = "unknown"
        with self.assertRaisesRegex(ValueError, "status"):
            self.run_audit()

    def test_invalid_inputs(self):
        for raw in [b" ", b" " * (MAX_BYTES + 1), b'{"n":1,"n":2}', b'{"n":NaN}']:
            with self.assertRaises(ValueError):
                audit(raw)


if __name__ == "__main__":
    unittest.main()
