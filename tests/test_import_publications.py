from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import yaml

from scripts.import_publications import fetch_papers, import_papers, parse_page


def page(identifier, year, more=False):
    return f"""
    <table><tr class="gsc_a_tr">
      <td class="gsc_a_t">
        <a class="gsc_a_at" href="/citations?citation_for_view=lab%3A{identifier}">Birds &amp; bees</a>
        <div class="gs_gray">A Author, B Author</div>
        <div class="gs_gray">Ecology<span class="gs_oph">, {year}</span></div>
      </td>
      <td class="gsc_a_y">{year}</td>
    </tr></table>
    <button id="gsc_bpf_more" {'' if more else 'disabled'}></button>"""


class ImportTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.directory = self.root / "_publications"
        self.directory.mkdir()
        (self.root / "_data").mkdir()
        (self.root / "_data/publications_blacklist.yml").write_text(
            'blacklisted_dois: ["10.1234/example"]\n'
            'blacklisted_titles: ["An excluded paper"]\n'
            'blacklisted_arxiv_ids: ["2601.12345"]\n'
        )
        self.paper = parse_page(page("abc", 2025), "lab")[0][0]

    def test_add_once_and_preserve_edits(self):
        self.assertEqual(import_papers(self.root, [self.paper], dry_run=True), 1)
        self.assertFalse(list(self.directory.iterdir()))
        self.assertEqual(import_papers(self.root, [self.paper, self.paper]), 1)
        path = self.directory / "scholar-abc.md"
        metadata = yaml.safe_load(path.read_text().split("---\n")[1])
        self.assertEqual(metadata["title"], "Birds & bees")
        self.assertEqual(metadata["journal"], "Ecology")
        self.assertEqual(metadata["scholar_id"], "lab:abc")
        metadata.update(title="Corrected", paper_url="https://example.org", hide=True,
                        themes=["Computer Vision"])
        edited = "---\n" + yaml.safe_dump(metadata) + "---\n"
        path.write_text(edited)
        self.assertEqual(import_papers(self.root, [self.paper]), 0)
        self.assertEqual(path.read_text(), edited)

    def test_matches_manual_papers_and_exclusions(self):
        (self.directory / "manual.md").write_text(
            "---\ntitle: Birds and Bees!\nyear: 2024\ndoi: 10.1101/2025.09.06.674602\n---\n"
        )
        candidates = [
            self.paper,
            {"title": "New title", "journal": "bioRxiv, 2025.09. 06.674602"},
            {"title": "AN EXCLUDED PAPER!"},
            {"doi": "https://doi.org/10.1234/Example"},
            {"journal": "arXiv preprint arXiv:2601.12345v2"},
        ]
        self.assertEqual(import_papers(self.root, candidates), 0)

    @patch("scripts.import_publications.time.sleep")
    @patch("scripts.import_publications.subprocess.check_output")
    def test_pagination_and_year_filter(self, download, sleep):
        download.side_effect = [page("one", 2025, True), page("two", 2022, True)]
        papers = list(fetch_papers("lab", 2023))
        self.assertEqual([p["scholar_id"] for p in papers], ["lab:one"])
        self.assertIn("cstart=1", download.call_args.args[0][-1])

    @patch("scripts.import_publications.time.sleep")
    @patch("scripts.import_publications.subprocess.check_output")
    def test_failed_second_page_does_not_write_a_partial_import(self, download, sleep):
        download.side_effect = [page("one", 2025, True), "<html>Request blocked</html>"]
        with self.assertRaisesRegex(ValueError, "No Google Scholar results"):
            import_papers(self.root, fetch_papers("lab", 2023))
        self.assertFalse(list(self.directory.iterdir()))

    def test_rejects_unexpected_profile_or_citation_ids(self):
        with self.assertRaises(ValueError):
            parse_page(page("abc", 2025), "another-profile")
        with self.assertRaises(ValueError):
            parse_page(page("../../something", 2025), "lab")
