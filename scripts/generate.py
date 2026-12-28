"""Build an atomic snapshot from the same public data for every component."""

import json
import os
import subprocess
import sys
from datetime import date
from html import escape
from pathlib import Path
from xml.etree import ElementTree as ET

from github_data import PROJECTS, collect
from metrics import DAY, groups, merge_rate, rank, validate

CHARTS = {
    "profile-details",
    "stats-repos",
    "collaboration-time",
    "code-size",
}


def chart_data(data):
    today = date.fromisoformat(data["today"])
    calendar = data["days"]
    year = [str(today - i * DAY) for i in reversed(range(365))]
    days = [calendar[key] for key in year]
    return {
        **{
            key: data[key]
            for key in (
                "joined",
                "repos",
                "originals",
                "followers",
                "stars",
                "commits",
                "prs",
                "issues",
                "merged",
                "reviews",
                "external",
                "contributed",
                "today",
                "hours",
            )
        },
        "total": sum(v for k, v in calendar.items() if k <= data["today"]),
        "year": list(zip(year, days)),
        "rank": rank(data),
        "rate": merge_rate(data["merged"], data["closed"]),
        **{key: groups(data[key]) for key in ("counts", "sizes")},
    }


def render_charts(data):
    # The renderer has no API client and does not need access to credentials.
    env = {k: v for k, v in os.environ.items() if k not in ("GH_TOKEN", "GITHUB_TOKEN")}
    result = subprocess.run(
        ["node", str(Path(__file__).with_name("render.cjs"))],
        env={**env, "TZ": "UTC"},
        check=True,
        input=json.dumps(chart_data(data)).encode(),
        stdout=subprocess.PIPE,
        timeout=60,
    )
    return json.loads(result.stdout)


def project_text(values, color):
    lang, stars, forks = values
    label = f"{lang} · {stars:,} star{'s' if stars != 1 else ''} · {forks:,} fork{'s' if forks != 1 else ''}"
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" width="196" height="21" viewBox="0 0 196 21">'
        f'<text x="195" y="15" text-anchor="end" fill="{color}" '
        f'font-family="Segoe UI,Ubuntu,Helvetica Neue,sans-serif" font-size="13">{escape(label)}</text></svg>'
    )


def build(data, target):
    if target.exists():
        raise FileExistsError(target)
    validate(data)
    if set(data["projects"]) != set(PROJECTS):
        raise ValueError("Unexpected project list")
    cards = render_charts(data)
    if cards.keys() != CHARTS:
        raise ValueError("Incomplete charts")
    for name in PROJECTS:
        for theme, color in (("light", "#57606a"), ("dark", "#a3adb8")):
            cards[f"{theme}/{name.lower()}"] = project_text(
                data["projects"][name], color
            )
    for key, svg in cards.items():
        if (
            ET.fromstring(svg).tag != "{http://www.w3.org/2000/svg}svg"
            or "gradient" in svg.lower()
        ):
            raise ValueError(f"Invalid graphic: {key}")
    target.mkdir(parents=True, exist_ok=False)
    for key, svg in cards.items():
        path = target / f"{key}.svg"
        path.parent.mkdir(exist_ok=True)
        path.write_text(svg + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    build(collect(), Path(sys.argv[1]))
