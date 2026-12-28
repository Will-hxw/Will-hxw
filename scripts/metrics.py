"""Pure calculations for the profile cards."""

from datetime import date, timedelta

DAY = timedelta(days=1)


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
        0 <= d["external"] <= d["merged"] <= d["closed"]
        and 0 < d["originals"] <= d["repos"]
        and sum(d["counts"].values()) == d["originals"]
        and d["commits"] > 0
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
