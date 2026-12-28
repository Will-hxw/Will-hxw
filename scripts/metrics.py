"""Pure calculations for the profile cards."""

from datetime import date, timedelta

DAY = timedelta(days=1)


def rank(d):
    # Port of github-readme-stats calculateRank, all_commits=True. See docs/statistics.md.
    score = sum(
        weight * (1 - 2 ** (-d[key] / median))
        for key, median, weight in (
            ("commits", 1000, 2),
            ("prs", 50, 3),
            ("issues", 25, 1),
            ("reviews", 2, 1),
        )
    )
    score += 4 * d["stars"] / (50 + d["stars"]) + d["followers"] / (10 + d["followers"])
    progress = score / 12
    for threshold, label in zip(
        (1, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100),
        ("S", "A+", "A", "A-", "B+", "B", "B-", "C+", "C"),
    ):
        if (1 - progress) * 100 <= threshold:
            return label, progress


def merge_rate(merged, closed):
    return f"{merged / closed:.1%}" if closed else "—"


def groups(counts):
    items = sorted(counts.items(), key=lambda item: (-item[1], item[0]))
    total = sum(counts.values())
    if len(items) > 6:
        items = items[:5] + [("Others", sum(v for _, v in items[5:]))]
    return [(name, v / total) for name, v in items if v]


def validate(d):
    today = date.fromisoformat(d["today"])
    first = date.fromisoformat(d["joined"])
    if not (
        0 <= d["external"] <= d["merged"] <= d["closed"] <= d["prs"]
        and 0 < d["originals"] <= d["repos"]
        and sum(d["counts"].values()) == d["originals"]
        and sum(d["sizes"].values()) > 0
        and d["commits"] > 0
        and d["stars"] > 0
        and len(d["hours"]) == 24
        and min(d["hours"]) >= 0
        and sum(d["days"].values()) > 0
        and min(d["days"].values()) >= 0
    ):
        raise ValueError("Inconsistent or empty profile data")
    if any(
        str(first + i * DAY) not in d["days"] for i in range((today - first).days + 1)
    ):
        raise ValueError("Gap in calendar")
