"""Read public GitHub activity. gh handles authentication without persisting responses."""

import json
import re
import subprocess
import time
from collections import Counter
from xml.etree import ElementTree as ET
from datetime import date, datetime, timedelta, timezone
from email.parser import BytesHeaderParser
from urllib.parse import urlencode
from urllib.request import Request, urlopen

USER = "Will-hxw"
CST = timezone(timedelta(hours=8))
DAY = timedelta(days=1)
PROJECTS = ("QQLore", "drawio-diagram-builder", "parlance")


class RateLimited(RuntimeError):
    def __init__(self, headers):
        super().__init__("GitHub API rate limit reached")
        self.wait = int(headers.get("Retry-After", 0))
        if headers.get("X-RateLimit-Remaining") == "0":
            reset = int(headers.get("X-RateLimit-Reset", 0))
            self.wait = max(self.wait, reset - int(time.time()) + 1)


def retry(call):
    for attempt, pause in enumerate((2, 8, 30, None)):
        try:
            return call()
        except RateLimited as error:
            if pause is None:
                raise
            delay = max(error.wait, 60 * 2**attempt)
            print(f"GitHub rate limit, retrying in {delay}s", flush=True)
            time.sleep(delay)
        except (OSError, ValueError, RuntimeError, subprocess.SubprocessError):
            if pause is None:
                raise
            time.sleep(pause)


def api(path, query=None):
    def request():
        args = ["gh", "api", "--include", path]
        body = None
        if query:
            args += ["--input", "-"]
            body = json.dumps({"query": query}).encode()
        response = subprocess.run(args, input=body, capture_output=True, timeout=45)
        head, _, payload = response.stdout.replace(b"\r\n", b"\n").partition(b"\n\n")
        if response.returncode:
            headers = BytesHeaderParser().parsebytes(head.partition(b"\n")[2])
            if (
                b"rate limit" in response.stderr.lower()
                or b" 429 " in head
                or "Retry-After" in headers
                or headers.get("X-RateLimit-Remaining") == "0"
            ):
                raise RateLimited(headers)
            raise RuntimeError(response.stderr.decode(errors="replace")[:240])
        data = json.loads(payload)
        if isinstance(data, dict) and (
            data.get("errors") or data.get("incomplete_results")
        ):
            raise RuntimeError("Partial response: " + path)
        return data

    return retry(request)


def search(resource, terms, page=1, size=1):
    params = {"q": terms + " is:public", "page": page, "per_page": size}
    if resource == "commits":
        params.update(sort="author-date", order="desc")
    # Space out the paginated commit and issue searches in scheduled runs.
    time.sleep(7)
    return api("search/" + resource + "?" + urlencode(params))


def repositories():
    cursor, repos = None, {}
    while True:
        query = """{user(login:"Will-hxw"){
          createdAt followers{totalCount}
          contributionsCollection{totalPullRequestReviewContributions}
          repositoriesContributedTo(first:1,contributionTypes:[COMMIT,ISSUE,PULL_REQUEST,REPOSITORY]){totalCount}
          pullRequests(first:1){totalCount}
          issues(states:[OPEN,CLOSED]){totalCount}
          repositories(privacy:PUBLIC,ownerAffiliations:OWNER,first:50,after:%s){
            totalCount pageInfo{hasNextPage endCursor}
            nodes{name isFork stargazerCount forkCount primaryLanguage{name}}
          }}}""" % json.dumps(cursor)
        user = api("graphql", query)["data"]["user"]
        page = user["repositories"]
        for repo in page["nodes"]:
            repos[repo["name"]] = repo
        if not page["pageInfo"]["hasNextPage"]:
            break
        cursor = page["pageInfo"]["endCursor"]
    if len(repos) != page["totalCount"]:
        raise ValueError("Repository pagination changed during collection")
    counts, projects = Counter(), {}
    originals = [r for r in repos.values() if not r["isFork"]]
    for r in originals:
        lang = (r["primaryLanguage"] or {}).get("name", "Unclassified")
        counts[lang] += 1
        if r["name"] in PROJECTS:
            projects[r["name"]] = [lang, r["stargazerCount"], r["forkCount"]]
    return dict(
        joined=user["createdAt"][:10],
        followers=user["followers"]["totalCount"],
        ranking=dict(
            stars=sum(r["stargazerCount"] for r in repos.values()),
            prs=user["pullRequests"]["totalCount"],
            issues=user["issues"]["totalCount"],
            reviews=user["contributionsCollection"]["totalPullRequestReviewContributions"],
            contributed=user["repositoriesContributedTo"]["totalCount"],
        ),
        repos=len(repos),
        originals=len(originals),
        counts=counts,
        projects=projects,
    )


def language_shares():
    url = ("https://github-readme-stats-eight-theta.vercel.app/api/top-langs"
           f"?username={USER}&card_width=590&show_icons=true&locale=en&layout=compact")
    with urlopen(url, timeout=20) as response:
        root = ET.fromstring(response.read(150000))
    pairs = []
    for label in root.findall(".//*[@data-testid='lang-name']"):
        match = re.fullmatch(r"(.{1,30}) \(([0-9.]+)%\)", (label.text or "").strip())
        if not match:
            raise ValueError("Unexpected language label")
        pairs.append((match[1], float(match[2])))
    if not 1 <= len(pairs) <= 6 or not 99.9 <= sum(v for _, v in pairs) <= 100.1:
        raise ValueError("Incomplete language percentages")
    return pairs


def public_calendar(year):
    # Always request anonymously, even when previewing as the account owner.
    url = f"https://github.com/users/{USER}/contributions?from={year}-01-01&to={year}-12-31"
    with urlopen(
        Request(url, headers={"Accept-Language": "en-US"}), timeout=30
    ) as response:
        html = response.read().decode()
    cells = {}
    for td in re.findall(r'<td\b[^>]*data-date="[^"]+"[^>]*>', html):
        attrs = dict(re.findall(r'([\w-]+)="([^"]*)"', td))
        cells[attrs["id"]] = attrs["data-date"]
    days = {}
    for key, count in re.findall(
        r'<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on', html
    ):
        if key in cells:
            days[cells[key]] = 0 if count == "No" else int(count.replace(",", ""))
    if len(days) != (date(year + 1, 1, 1) - date(year, 1, 1)).days:
        raise ValueError(f"Incomplete public calendar: {year} ({len(days)} days)")
    return days


def reviews(since):
    # Inspect public reviewed PRs only. Count submitted reviews, excluding drafts.
    terms = f"reviewed-by:{USER} is:pr updated:>={since}"
    page, seen = 1, set()
    while True:
        result = search("issues", terms, page, 50)
        for item in result["items"]:
            name = item["repository_url"].split("/repos/")[1]
            path = f"repos/{name}/pulls/{item['number']}/reviews?per_page=100&page="
            index = 1
            while True:
                rows = api(path + str(index))
                for row in rows:
                    if (row["user"] or {}).get("login") == USER and (
                        row.get("submitted_at") or ""
                    ) >= since:
                        seen.add(row["id"])
                if len(rows) < 100:
                    break
                index += 1
        if result["total_count"] > 1000:
            raise ValueError("Review search exceeded cap")
        if page * 50 >= result["total_count"]:
            return len(seen)
        page += 1


def commits(start, end):
    """Split a date range before hitting the GitHub Search 1,000-result cap."""
    terms = f"author:{USER} author-date:{start}..{end}"
    first = search("commits", terms, size=100)
    n = first["total_count"]
    if n > 1000:
        if start == end:
            raise ValueError("Commit search exceeded daily cap")
        mid = start + timedelta(days=(end - start).days // 2)
        yield from commits(start, mid)
        yield from commits(mid + DAY, end)
        return
    for page in range(1, (n + 99) // 100 + 1):
        rows = first if page == 1 else search("commits", terms, page, 100)
        if rows["total_count"] != n or len(rows["items"]) != min(
            100, n - 100 * (page - 1)
        ):
            raise ValueError("Commit search changed during collection")
        yield from rows["items"]


def activity(rows, start, today):
    # Mirrored repositories can contain exactly the same authored commit.
    hours, seen = [0] * 24, set()
    for row in rows:
        repo = row["repository"]
        if repo["private"]:
            raise ValueError("Expected public commits only")
        dt = datetime.fromisoformat(row["commit"]["author"]["date"]).astimezone(CST)
        if start <= dt.date() <= today and row["sha"] not in seen:
            seen.add(row["sha"])
            hours[dt.hour] += 1
    return hours


def collect():
    today = datetime.now(CST).date()
    start = today - 364 * DAY
    data = repositories()
    data.update(today=str(today), days={})
    for year in range(int(data["joined"][:4]), today.year + 1):
        print("Calendar", year, flush=True)
        data["days"].update(retry(lambda: public_calendar(year)))
    for key, terms in [
        ("closed", "is:pr is:closed"),
        ("merged", "is:pr is:merged"),
        ("external", f"is:pr is:merged -user:{USER}"),
    ]:
        print(key, flush=True)
        data[key] = search("issues", f"author:{USER} {terms}")["total_count"]
    data["ranking"]["commits"] = search("commits", f"author:{USER}")["total_count"]
    print("Commit distribution", flush=True)
    # A push during pagination can shift pages. Retry the whole window.
    data["hours"] = retry(lambda: activity(
        commits(start - 2 * DAY, today + 2 * DAY), start, today
    ))
    print("Reviews", flush=True)
    since = str(start - DAY) + "T16:00:00Z"
    data["reviews"] = reviews(since)
    try:
        data["languages"] = language_shares()
    except (OSError, ValueError, ET.ParseError):
        # The workflow copies only updated files, keeping the preceding card.
        print("Language provider unavailable; keeping previous chart.")
    return data
