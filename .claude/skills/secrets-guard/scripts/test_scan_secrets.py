#!/usr/bin/env python3
import time
import unittest
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import scan_secrets  # noqa: E402


class ScanSecretsTests(unittest.TestCase):
    def test_catches_prettier_multiline_export_const_secret(self):
        # Exact pattern from deleted src/lib/auth/preview.ts
        sample = (
            "export const PREVIEW_CLIENT_SECRET =\n"
            '  "8bcdb7fc5a33874ad933ca568918d5790388a0795e44c4d1dea691f801b17ec5";\n'
        )
        hits = scan_secrets.scan_text("src/lib/auth/preview.ts", sample)
        self.assertEqual(len(hits), 1)
        self.assertEqual(hits[0][1], 1)

    def test_catches_single_and_multiline_xai_and_js_const_keys(self):
        prefix = "".join(["x", "a", "i", "-"])
        single = f'export const XAI_API_KEY = "{prefix}9f8e7d6c5b4a32109876543210fed9cb";\n'
        hits = scan_secrets.scan_text("src/lib/desk.ts", single)
        self.assertTrue(any(h[2] == "xAI key" for h in hits), hits)

        single_concat = f'const key = "{prefix}9f8e7d6c5b4a" + "32109876543210fed9cb";\n'
        hits2 = scan_secrets.scan_text("src/lib/desk.ts", single_concat)
        self.assertTrue(any(h[2] == "xAI key" for h in hits2), hits2)

        py_backslash = (
            "API_SECRET = \\\n"
            '  "aZ9kL2mN4pQ7rS0tU3vW6xY1zB8cD5eF"\n'
        )
        hits3 = scan_secrets.scan_text("app.py", py_backslash)
        self.assertEqual(len(hits3), 1)

        js_concat = (
            "const API_SECRET =\n"
            '  "aZ9kL2mN4pQ7" +\n'
            '  "rS0tU3vW6xY1zB8cD5eF";\n'
        )
        hits4 = scan_secrets.scan_text("app.js", js_concat)
        self.assertEqual(len(hits4), 1)

        py_paren_multiline = (
            "API_SECRET = (\n"
            '  "aZ9kL2mN4pQ7"\n'
            '  "rS0tU3vW6xY1zB8cD5eF"\n'
            ")\n"
        )
        hits5 = scan_secrets.scan_text("app.py", py_paren_multiline)
        self.assertEqual(len(hits5), 1)

        py_paren_single = 'API_SECRET = ("aZ9kL2mN4pQ7rS0tU3vW6xY1zB8cD5eF")\n'
        hits6 = scan_secrets.scan_text("app.py", py_paren_single)
        self.assertEqual(len(hits6), 1)

    def test_catches_typescript_and_python_type_annotated_secrets(self):
        ts_single = 'export const PREVIEW_CLIENT_SECRET: string = "aZ9kL2mN4pQ7rS0tU3vW6xY1zB8cD5eF";\n'
        self.assertEqual(len(scan_secrets.scan_text("src/app.ts", ts_single)), 1)

        ts_multiline = (
            "export const PREVIEW_CLIENT_SECRET: string =\n"
            '  "8bcdb7fc5a33874ad933ca568918d5790388a0795e44c4d1dea691f801b17ec5";\n'
        )
        self.assertEqual(len(scan_secrets.scan_text("src/app.ts", ts_multiline)), 1)

        py_typed = 'API_SECRET: str = "aZ9kL2mN4pQ7rS0tU3vW6xY1zB8cD5eF"\n'
        self.assertEqual(len(scan_secrets.scan_text("app.py", py_typed)), 1)

        hex32 = "".join(["9f8e7d6c", "5b4a3210", "98765432", "10fed9cb"])
        exa_typed = f'api_key: str = "{hex32}"\n'
        hits = scan_secrets.scan_text("app.py", exa_typed)
        self.assertTrue(any(h[2] == "Exa/UUID key assign" for h in hits), hits)

    def test_benign_snake_case_mode_constant_ignored_but_secret_named_flagged(self):
        benign = 'PRIMARY_TIE_BREAK_MODE = "prefer_non_humanoid_stationary_first"\n'
        self.assertEqual(scan_secrets.scan_text("scripts/contract.py", benign), [])

        secret_mode = 'SECRET_AUTH_MODE = "aZ9kL2mN4pQ7rS0tU3vW6xY1zB8cD5eF"\n'
        hits = scan_secrets.scan_text("scripts/contract.py", secret_mode)
        self.assertEqual(len(hits), 1)

    def test_ignore_directive_and_dummy_values_respected(self):
        # Positive control: multiline assignment without ignore triggers 1 hit
        multiline_unignored = (
            "export const API_SECRET =\n"
            '  "aZ9kL2mN4pQ7rS0tU3vW6xY1zB8cD5eF"; // ordinary comment\n'
        )
        self.assertEqual(len(scan_secrets.scan_text("src/app.ts", multiline_unignored)), 1)

        # Same multiline assignment with SECRETS-GUARD-IGNORE on line 2 exercises _span_ignored()
        multiline_ignored = (
            "export const API_SECRET =\n"
            '  "aZ9kL2mN4pQ7rS0tU3vW6xY1zB8cD5eF"; // SECRETS-GUARD-IGNORE\n'
        )
        self.assertEqual(scan_secrets.scan_text("src/app.ts", multiline_ignored), [])

        # Single-line ignore also suppresses
        single_ignored = 'API_SECRET = "aZ9kL2mN4pQ7rS0tU3vW6xY1zB8cD5eF"  # SECRETS-GUARD-IGNORE\n'
        self.assertEqual(scan_secrets.scan_text("app.py", single_ignored), [])

        # Form-feed line separator does not skew line numbers or ignore line mapping
        with_ff_unignored = (
            "const a = 1;\fconst b = 2;\n"
            "export const API_SECRET =\n"
            '  "aZ9kL2mN4pQ7rS0tU3vW6xY1zB8cD5eF";\n'
        )
        ff_hits = scan_secrets.scan_text("src/app.ts", with_ff_unignored)
        self.assertEqual(len(ff_hits), 1)
        self.assertEqual(ff_hits[0][1], 3)

        with_ff_ignored = (
            "const a = 1;\fconst b = 2;\n"
            "export const API_SECRET =\n"
            '  "aZ9kL2mN4pQ7rS0tU3vW6xY1zB8cD5eF"; // SECRETS-GUARD-IGNORE\n'
        )
        self.assertEqual(scan_secrets.scan_text("src/app.ts", with_ff_ignored), [])

        dummy = 'export const XAI_API_KEY = "xai-placeholder1234567890abcdef";\n'
        self.assertEqual(scan_secrets.scan_text("src/app.ts", dummy), [])

    def test_linear_performance_on_large_quoted_and_escaped_files(self):
        # Bound in-process scanning work without counting time scheduled away by other jobs.
        large = ('const LINE = "ordinary harmless text snippet";\n') * 12000
        start = time.process_time()
        hits = scan_secrets.scan_text("big.js", large)
        elapsed = time.process_time() - start
        self.assertEqual(hits, [])
        self.assertLess(elapsed, 2.0, f"scan_text used too much CPU time on lines: {elapsed:.2f}s")

        # Double-encoded JSON string with 10,000 escaped quotes (previously O(K^2) ReDoS)
        escaped_json = 'const PAYLOAD = "' + ('{\\"k\\":\\"v\\"},' * 2500) + '";\n'
        start2 = time.process_time()
        hits2 = scan_secrets.scan_text("payload.js", escaped_json)
        elapsed2 = time.process_time() - start2
        self.assertEqual(hits2, [])
        self.assertLess(elapsed2, 1.0, f"scan_text used too much CPU time on escaped quotes: {elapsed2:.2f}s")

        # Long whitespace after colon without '=' must not backtrack quadratically in _TYPE_ANN
        padded_colon = "secret: " + (" " * 50000) + "!\n" + "FOO:" + (" " * 50000) + "x\n"
        start3 = time.process_time()
        hits3 = scan_secrets.scan_text("padded.txt", padded_colon)
        elapsed3 = time.process_time() - start3
        self.assertEqual(hits3, [])
        self.assertLess(elapsed3, 1.0, f"scan_text used too much CPU time on colon padding: {elapsed3:.2f}s")


if __name__ == "__main__":
    unittest.main()
