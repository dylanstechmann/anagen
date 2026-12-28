#!/usr/bin/env python3
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
import scholar_mcp  # noqa: E402


class ScholarMcpOrcidTests(unittest.TestCase):
    def test_rejects_traversal_query_and_malformed_orcid_ids(self):
        bad_ids = [
            "../other/endpoint",
            "0000-0002-1825-0097?foo=bar",
            "0000-0002-1825-0097/works",
            "0000-0002-1825-009",
            "not-an-orcid",
            "",
        ]
        with patch.object(scholar_mcp, "_get_json") as mock_get:
            for bad in bad_ids:
                with self.assertRaises(ValueError, msg=bad):
                    scholar_mcp.orcid_record(bad)
            mock_get.assert_not_called()

    def test_accepts_bare_x_checksum_and_url_prefixed_orcid_ids(self):
        fake_payload = {
            "person": {
                "name": {
                    "credit-name": {"value": "Jane Doe"},
                    "given-names": {"value": "Jane"},
                    "family-name": {"value": "Doe"},
                }
            },
            "activities-summary": {"employments": {"affiliation-group": []}, "works": {"group": []}},
        }
        cases = [
            ("0000-0002-1825-0097", "0000-0002-1825-0097"),
            ("https://orcid.org/0000-0001-5109-370X", "0000-0001-5109-370X"),
            ("  http://orcid.org/0000-0002-1825-0097  ", "0000-0002-1825-0097"),
        ]
        for raw, expected in cases:
            with patch.object(scholar_mcp, "_get_json", return_value=fake_payload) as mock_get:
                result = scholar_mcp.orcid_record(raw)
                self.assertEqual(result["orcid"], expected)
                self.assertEqual(result["name"], "Jane Doe")
                mock_get.assert_called_once_with(
                    f"https://pub.orcid.org/v3.0/{expected}/record",
                    {"Accept": "application/json"},
                )

    def test_crossref_lookup_rejects_traversal_and_malformed_dois(self):
        bad_dois = [
            "../members",
            "10.1093/../members",
            "10.1093/bjd/ljae365?mailto=evil",
            "10.1093/bjd/ljae365#frag",
            "not-a-doi",
            "",
        ]
        with patch.object(scholar_mcp, "_get_json") as mock_get:
            for bad in bad_dois:
                with self.assertRaises(ValueError, msg=bad):
                    scholar_mcp.crossref_lookup(bad)
            mock_get.assert_not_called()

    def test_crossref_lookup_accepts_bare_and_url_prefixed_dois_with_encoded_slash(self):
        fake_payload = {
            "message": {
                "DOI": "10.1093/bjd/ljae365",
                "title": ["ALLEGRO-LT"],
                "container-title": ["Br J Dermatol"],
                "type": "journal-article",
                "issued": {"date-parts": [[2024]]},
                "is-referenced-by-count": 5,
                "publisher": "OUP",
                "URL": "https://doi.org/10.1093/bjd/ljae365",
            }
        }
        cases = [
            "10.1093/bjd/ljae365",
            "https://doi.org/10.1093/bjd/ljae365",
            "  http://dx.doi.org/10.1093/bjd/ljae365  ",
        ]
        for raw in cases:
            with patch.object(scholar_mcp, "_get_json", return_value=fake_payload) as mock_get:
                result = scholar_mcp.crossref_lookup(raw)
                self.assertEqual(result["doi"], "10.1093/bjd/ljae365")
                self.assertEqual(result["title"], "ALLEGRO-LT")
                mock_get.assert_called_once_with(
                    "https://api.crossref.org/works/10.1093%2Fbjd%2Fljae365"
                )


if __name__ == "__main__":
    unittest.main()
