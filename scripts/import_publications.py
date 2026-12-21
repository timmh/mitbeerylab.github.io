"""Add missing Google Scholar citations as individual Decap/Jekyll entries."""

import argparse
from datetime import date
import os
from pathlib import Path
import re
import subprocess
import time
import unicodedata
from urllib.parse import parse_qs, urlencode, urlsplit

from bs4 import BeautifulSoup
import yaml


ROOT = Path(__file__).resolve().parents[1]
SCHOLAR = "https://scholar.google.com/citations"
ARXIV = re.compile(r"arxiv(?:\s*[:.]\s*|\.org/(?:abs|pdf)/)(\d{4}\.\d{4,5})", re.I)
DOI = re.compile(r"10\.\d{4,9}/[-._;()/:a-z0-9]+", re.I)
RXIV = re.compile(r"(?:10\.(?:1101|64898)/|(?:bio|med)Rxiv, )(\d{4}\.\d{2}\.\s*\d{2}\.\d+)", re.I)


def title_key(title):
    title = unicodedata.normalize("NFKC", title).casefold().replace("&", "and")
    return "".join(c for c in title if c.isalnum())


def keys(paper):
    """Match pre-existing entries and exclusions even without a Scholar ID."""
    result = set()
    if paper.get("scholar_id"):
        result.add(("scholar", paper["scholar_id"]))
    if paper.get("title"):
        result.add(("title", title_key(paper["title"])))
    for field in ("doi", "paper_url", "journal", "preprint", "preprint_url"):
        value = str(paper.get(field) or "")
        for doi in DOI.findall(value):
            result.add(("doi", doi.casefold().rstrip(".")))
        for arxiv in ARXIV.findall(value):
            result.add(("arxiv", arxiv))
        # Scholar prints bioRxiv/medRxiv identifiers without the DOI prefix.
        if match := RXIV.search(value):
            result.add(("rxiv", match[1].replace(" ", "")))
    return result


def parse_page(html, author):
    page = BeautifulSoup(html, "html.parser")
    rows = page.select("tr.gsc_a_tr")
    if not rows:
        raise ValueError("No Google Scholar results. Check for a blocked request or format change.")

    papers = []
    for row in rows:
        link = row.select_one("a.gsc_a_at")
        year = row.select_one(".gsc_a_y")
        details = row.select(".gsc_a_t .gs_gray")
        if not link or not link.get("href") or not link.get_text(strip=True) or not year or len(details) < 2:
            raise ValueError("Unexpected Google Scholar citation layout")
        citation = parse_qs(urlsplit(link["href"]).query).get("citation_for_view", [""])[0]
        if not re.fullmatch(re.escape(author) + r":[\w-]+", citation):
            raise ValueError("Invalid Google Scholar citation ID")
        year = year.get_text().strip()
        if not re.fullmatch(r"\d{4}", year):
            continue  # Undated records cannot be checked against the lab's start year.

        for suffix in details[1].select(".gs_oph"):
            suffix.decompose()
        venue = details[1].get_text().strip()
        authors = re.sub(r"(?:\.\.\.|…)$", "et al.", details[0].get_text().strip())
        paper = {
            "title": link.get_text().strip(),
            "authors": authors,
            "journal": venue,
            "year": int(year),
            "paper_url": SCHOLAR + "?" + urlencode({
                "view_op": "view_citation", "user": author, "citation_for_view": citation,
            }),
            "scholar_id": citation,
        }
        if arxiv := ARXIV.search(venue):
            paper["paper_url"] = "https://arxiv.org/abs/" + arxiv[1]
        elif doi := DOI.search(venue):
            paper["doi"] = doi[0].rstrip(".")
            paper["paper_url"] = "https://doi.org/" + paper["doi"]
        papers.append(paper)

    if not papers:
        raise ValueError("No dated publications found on the Google Scholar page")
    more = page.select_one("#gsc_bpf_more:not([disabled])") is not None
    return papers, len(rows), more


def fetch_papers(author, first_year):
    offset = 0
    seen = set()
    while True:
        query = urlencode({"user": author, "hl": "en", "view_op": "list_works",
                           "sortby": "pubdate", "cstart": offset, "pagesize": 100})
        html = subprocess.check_output([
            "curl", "--fail", "--silent", "--show-error", "--location",
            "--max-time", "30", "--retry", "1", f"{SCHOLAR}?{query}",
        ])
        papers, count, more = parse_page(html, author)
        ids = {p["scholar_id"] for p in papers}
        if ids <= seen:
            raise ValueError("Scholar repeated a page of results")
        seen.update(ids)
        yield from (p for p in papers if p["year"] >= first_year)
        if not more or papers[-1]["year"] < first_year:
            break
        offset += count
        time.sleep(2)


def import_papers(root, papers, dry_run=False):
    directory = root / "_publications"
    excluded = yaml.safe_load((root / "_data/publications_blacklist.yml").read_text())
    known = set()
    for doi in excluded.get("blacklisted_dois") or []:
        known.update(keys({"doi": doi}))
    for arxiv in excluded.get("blacklisted_arxiv_ids") or []:
        known.add(("arxiv", str(arxiv)))
    for title in excluded.get("blacklisted_titles") or []:
        known.add(("title", title_key(title)))

    for path in directory.glob("*.md"):
        metadata = path.read_text(encoding="utf-8").split("---\n", 2)
        if len(metadata) != 3 or metadata[0]:
            raise ValueError(f"Missing front matter in {path}")
        known.update(keys(yaml.safe_load(metadata[1])))

    additions = []
    for paper in papers:
        identifiers = keys(paper)
        if not identifiers & known:
            additions.append(paper)
        known.update(identifiers)

    for paper in additions:
        print(f"{paper['year']} | {paper['title']}")
        if dry_run:
            continue
        slug = paper["scholar_id"].split(":")[1]
        # Exclusive creation protects editors even if the ID field was removed.
        with (directory / f"scholar-{slug}.md").open("x", encoding="utf-8") as file:
            file.write("---\n")
            yaml.safe_dump(paper, file, allow_unicode=True, sort_keys=False, width=120)
            file.write("---\n")

    return len(additions)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="List additions without writing files")
    args = parser.parse_args()
    profile = yaml.safe_load((ROOT / "_data/pi.yml").read_text()).get("google_scholar") or ""
    author = parse_qs(urlsplit(profile).query).get("user", [None])[0]
    if not author:
        parser.error("Set a Google Scholar profile URL under People → Principal investigator.")
    start = date.fromisoformat(os.getenv("LAB_START_DATE") or "2023-09-01")
    count = import_papers(ROOT, fetch_papers(author, start.year), args.dry_run)
    print(f"New publications: {count}")
