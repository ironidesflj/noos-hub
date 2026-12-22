from contextlib import redirect_stdout
from io import StringIO
import unittest
from check import HUB, SYN, manifest, locations, validate, main


def xml(*urls):
    return '<urlset xmlns="urn:test">' + ''.join(
        f'<url><loc>{url}</loc></url>' for url in urls) + '</urlset>'


class TestMonitor(unittest.TestCase):
    def test_retired_and_alias(self):
        ids = manifest('{"id":"SYN-NEW-00001","retired":true,"aliases":["OLD"]}', 'SYN')
        base = {HUB+"pt/"}
        actual = locations(xml(HUB+"pt/", HUB+"pt/q/SYN-NEW-00001/",
                               HUB+"en/q/SYN-NEW-00001/"))
        self.assertEqual(validate(base, ids, actual), 3)
        for wrong in [base, actual - {HUB+"en/q/SYN-NEW-00001/"},
                      actual - {HUB+"pt/q/SYN-NEW-00001/"},
                      actual | {HUB+"pt/q/OLD/"}, actual | {HUB+"extra"},
                      actual | {HUB+"fr/q/SYN-NEW-00001/"}]:
            with self.assertRaises(ValueError):
                validate(base, ids, wrong)

    def test_duplicate_or_empty(self):
        with self.assertRaises(ValueError):
            locations(xml(HUB, HUB))
        for data in ['', '{}', '{"id":"SYN-X-00001"}\n'*2, '{"id":"RAN-X-00001"}']:
            with self.assertRaises((ValueError, KeyError)):
                manifest(data, 'SYN')

    def test_app_ahead_then_timeout(self):
        def get(url, code=200):
            if url.endswith('base.xml'):
                return xml(HUB+'pt/')
            if url.endswith('sitemap.xml'):
                return xml(HUB+'pt/', HUB+'pt/q/SYN-X-00001/', HUB+'pt/q/RAN-X-00001/',
                           HUB+'en/q/SYN-X-00001/', HUB+'en/q/RAN-X-00001/')
            if url.endswith('.jsonl'):
                if url.startswith(SYN):
                    return '{"id":"SYN-X-00001"}\n{"id":"SYN-X-00002"}'
                return '{"id":"SYN-X-00001"}' if 'SYN' in url else '{"id":"RAN-X-00001"}'
            return b'ok'
        with redirect_stdout(StringIO()) as log:
            self.assertEqual(main(get), 0)
        self.assertIn('::warning::SYN', log.getvalue())
        def timeout(url, code=200):
            if url == SYN:
                raise TimeoutError('timeout')
            return get(url, code)
        with redirect_stdout(StringIO()) as log:
            self.assertEqual(main(timeout), 1)
        self.assertIn('::error::', log.getvalue())
