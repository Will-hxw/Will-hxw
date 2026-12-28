import sys
import tempfile
import unittest
from datetime import date
from subprocess import CompletedProcess
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import github_data as source
from generate import build, chart_data, project_text
from metrics import DAY, groups, merge_rate, validate


class RequestTests(unittest.TestCase):
    @patch.object(source.time, "sleep")
    @patch.object(source.subprocess, "run")
    def test_secondary_limit_then_success(self, run, sleep):
        limited = CompletedProcess(
            [],
            1,
            b"HTTP/2 403 Forbidden\r\n\r\n{}",
            b"gh: You have exceeded a secondary rate limit.",
        )
        success = CompletedProcess(
            [],
            0,
            b'HTTP/2 200 OK\r\nContent-Type: application/json\r\n\r\n{"total_count":3}',
            b"",
        )
        run.side_effect = [limited, limited, success]
        self.assertEqual(source.search("issues", "is:pr")["total_count"], 3)
        self.assertEqual([c.args[0] for c in sleep.call_args_list], [7, 60, 120])

    @patch.object(source.time, "sleep")
    @patch.object(source.subprocess, "run")
    def test_retry_after_and_reset(self, run, sleep):
        run.side_effect = [
            CompletedProcess(
                [], 1, b"HTTP/2 429 Too Many Requests\nRetry-After: 95\n\n{}", b""
            ),
            CompletedProcess(
                [],
                1,
                b"HTTP/2 403 Forbidden\nx-ratelimit-remaining: 0\nx-ratelimit-reset: 1180\n\n{}",
                b"",
            ),
            CompletedProcess([], 0, b"HTTP/2 200 OK\n\n[]", b""),
        ]
        with patch.object(source.time, "time", return_value=1000):
            self.assertEqual(source.api("repos/test/test/pulls"), [])
        self.assertEqual([c.args[0] for c in sleep.call_args_list], [95, 181])


class ProfileTests(unittest.TestCase):
    def setUp(self):
        today = date(2026, 1, 1)
        self.today = today
        self.data = dict(
            today=str(today),
            joined="2025-01-01",
            repos=2,
            originals=1,
            merged=2,
            closed=2,
            external=1,
            followers=2,
            ranking=dict(commits=0, stars=0, prs=0, issues=0, reviews=0, contributed=0),
            reviews=0,
            hours=[1] * 24,
            counts={"C++": 1},
            days={str(today - DAY * i): 1 for i in range(366)},
            projects={n: ["C++", 5, 0] for n in source.PROJECTS},
        )

    def test_merge_rate(self):
        self.assertEqual(merge_rate(0, 0), "—")
        self.assertEqual(merge_rate(26, 105), "24.8%")

    def test_languages(self):
        self.assertEqual(groups({}), [])
        items = groups({str(i): i for i in range(1, 9)})
        self.assertEqual(items[-1][0], "Others")
        self.assertAlmostEqual(sum(v for _, v in items), 1)

    def test_inconsistent_totals(self):
        for change in [dict(hours=[]), dict(merged=4), dict(days={}), dict(external=5)]:
            with self.assertRaises(ValueError):
                validate({**self.data, **change})

    def test_gap_in_calendar(self):
        del self.data["days"]["2025-03-01"]
        with self.assertRaises(ValueError):
            validate(self.data)

    def test_unique_commit_with_offset(self):
        row = dict(
            sha="123",
            commit={"author": {"date": "2025-12-31T17:01:00Z"}},
            repository=dict(private=False, full_name="a/b", id=1),
        )
        mirror = {
            **row,
            "repository": dict(private=False, full_name="Will-hxw/x", id=2),
        }
        hours = source.activity([row, mirror], self.today, self.today)
        self.assertEqual(sum(hours), 1)
        self.assertEqual(hours[1], 1)

    def test_reject_private(self):
        with self.assertRaises(ValueError):
            source.activity([{"repository": {"private": True}}], self.today, self.today)

    def test_pagination_failure(self):
        with patch.object(
            source, "search", return_value={"total_count": 3, "items": []}
        ):
            with self.assertRaises(ValueError):
                list(source.commits(self.today, self.today))

    def test_daily_limit(self):
        with patch.object(source, "search", return_value={"total_count": 1001}):
            with self.assertRaises(ValueError):
                list(source.commits(self.today, self.today))

    def test_no_partial_write(self):
        with tempfile.TemporaryDirectory() as temp:
            target = Path(temp) / "cards"
            with self.assertRaises(ValueError):
                build({**self.data, "projects": {}}, target)
            self.assertFalse(target.exists())
            build(self.data, target)
            self.assertEqual(len(list(target.rglob("*.svg"))), 10)
            for svg in target.rglob("*.svg"):
                content = svg.read_text(encoding="utf8")
                self.assertNotIn("gradient", content.lower())
                if svg.parent == target:
                    for style in (
                        "Segoe UI",
                        "#fffefe",
                        "#2f80ed",
                        "#e4e2e2",
                        "gpsc-root",
                    ):
                        self.assertIn(style, content)
            stats = (target / "stats.svg").read_text(encoding="utf8")
            self.assertIn(">C</text>", stats)
            self.assertIn("Total Commits:", stats)
            combined = (target / "collaboration.svg").read_text(encoding="utf8")
            for field in (
                "Followers",
                "Merged PRs",
                "Merge rate (closed PRs)",
                "Reviews (365 days)",
                "External merges",
                "Updated",
            ):
                self.assertIn(field, combined)
            self.assertNotIn("Public commits", combined)
            activity = (target / "repo-time.svg").read_text(encoding="utf8")
            self.assertIn("Commits (UTC +8.00)", activity)
            self.assertIn("Top Languages by Repo", activity)
            for file in target.glob("*.svg"):
                content = file.read_text(encoding="utf8")
                for retired in (
                    "Top Languages by Commit",
                    "Contribution Streak",
                    "Overall rank",
                    "#20232a",
                ):
                    self.assertNotIn(retired, content)
            with self.assertRaises(FileExistsError):
                build(self.data, target)

    def test_profile_cards_in_both_languages(self):
        root = Path(__file__).resolve().parents[1]
        for filename in ("README.md", "README.zh-CN.md"):
            page = (root / filename).read_text(encoding="utf8")
            self.assertIn("assets/account-2026-12-29.svg", page)
            self.assertEqual(page.count('width="640"'), 5)
            self.assertEqual(page.count('width="651"'), 1)
            for name in ("profile-details", "repo-time", "collaboration"):
                self.assertIn(f"/generated/{name}.svg", page)

    def test_language_card(self):
        with tempfile.TemporaryDirectory() as temp:
            target = Path(temp) / "cards"
            build({**self.data, "languages": [("Python", 60), ("TypeScript", 40)]}, target)
            svg = (target / "languages.svg").read_text(encoding="utf8")
            self.assertEqual(svg.count("#E07924"), 2)
            self.assertEqual(svg.count("#3178c6"), 2)
            self.assertIn("Python (60.00%)", svg)

    def test_temporal_coverage(self):
        charts = chart_data(self.data)
        self.assertEqual(charts["total"], 366)
        self.assertEqual(len(charts["year"]), 365)
        self.assertEqual(charts["year"][-1][0], self.data["today"])
        self.assertFalse({"weekly", "streak", "by_language"}.intersection(charts))

    def test_date_window(self):
        def commit(sha, when):
            return dict(
                sha=sha,
                repository={"private": False},
                commit={"author": {"date": when}},
            )

        rows = [
            commit("a", "2025-12-31T15:59:59Z"),
            commit("b", "2025-12-31T16:00:00Z"),
            commit("c", "2026-01-01T15:59:59Z"),
            commit("d", "2026-01-01T16:00:00Z"),
        ]
        hours = source.activity(rows, self.today, self.today)
        self.assertEqual(hours, [1] + [0] * 22 + [1])

    def test_project_counts_are_text(self):
        text = project_text(["C++", 1234, 1], "#57606a")
        self.assertIn("C++ · 1,234 stars · 1 fork", text)
        self.assertNotIn("<rect", text)

    def test_component_error_leaves_target_untouched(self):
        with tempfile.TemporaryDirectory() as temp:
            target = Path(temp) / "cards"
            with patch("generate.render_charts", return_value={}):
                with self.assertRaises(ValueError):
                    build(self.data, target)
            self.assertFalse(target.exists())
