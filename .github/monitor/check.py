"""Compare production with its own deployed catalogue, independent of main."""
import json
import re
import sys
import xml.etree.ElementTree as ET
from urllib.request import urlopen

HUB = "https://noos.study/"
SYN = "https://ctfl-app.vercel.app/"
RAN = "https://ranvier-seven.vercel.app/"


def fetch(url, expected=200):
    from urllib.error import HTTPError
    try:
        with urlopen(url, timeout=20) as response:
            status, body = response.status, response.read()
    except HTTPError as error:
        status, body = error.code, b""
    if status != expected:
        raise ValueError(f"HTTP {status}, esperado {expected}")
    return body


def manifest(data, prefix):
    ids = set()
    for line in data.splitlines():
        if not line.strip():
            continue
        key = json.loads(line)["id"]
        if not re.fullmatch(prefix + r"-[A-Z0-9]+-[0-9]{5,}", key) or key in ids:
            raise ValueError(f"{prefix}: ID inválido ou duplicado")
        ids.add(key)
    if not ids:
        raise ValueError(f"{prefix}: manifesto vazio")
    return ids


def locations(data):
    root = ET.fromstring(data)
    urls = set()
    if root.tag.split("}")[-1] != "urlset":
        raise ValueError("sitemap sem urlset")
    for entry in root.findall("{*}url"):
        loc = entry.findall("{*}loc")
        if len(loc) != 1 or not loc[0].text:
            raise ValueError("entrada sem loc único")
        url = loc[0].text.strip()
        if not url.startswith(HUB) or url in urls:
            raise ValueError("URL inválida ou duplicada")
        urls.add(url)
    if not urls:
        raise ValueError("sitemap vazio")
    return urls


def validate(base, ids, actual):
    expected = base | {
        f"{HUB}{lang}/q/{key}/" for key in ids for lang in ("pt", "en")
    }
    if actual != expected:
        raise ValueError(f"sitemap: {len(expected-actual)} ausentes, "
                         f"{len(actual-expected)} inesperadas")
    return len(actual)


def main(get=fetch):
    failures = []
    def check(label, task):
        try:
            result = task()
            print(f"OK {label}")
            return result
        except Exception as error:
            failures.append(label)
            print(f"::error::{label}: {str(error).splitlines()[0][:180] if str(error) else type(error).__name__}")

    for url, code in [
        (HUB + "noos.registry.json", 200),
        (HUB + "pt/q/RAN-DBDEA-00001/", 200),
        (HUB + "pt/q/SYN-CTFL-00001/", 200),
        (HUB + "pt/q/RAN-DBDEA-99999/", 404),
        (SYN, 200), (RAN, 200), (RAN + "api/health", 200),
    ]:
        check(url, lambda: get(url, code))

    ids = set()
    for prefix, app in [("SYN", SYN), ("RAN", RAN)]:
        deployed = check("Hub " + prefix, lambda: manifest(
            get(HUB + "manifestos/" + prefix + ".jsonl"), prefix))
        source = check("App " + prefix, lambda: manifest(
            get(app + "manifest.jsonl"), prefix))
        if deployed:
            ids.update(deployed)
            print(f"{prefix}: {len(deployed)} IDs no Hub")
        if source and deployed and source != deployed:
            print(f"::warning::{prefix}: {len(source-deployed)} IDs só no app, "
                  f"{len(deployed-source)} só no Hub. Conferir sincronização.")

    base = check("base", lambda: locations(get(HUB + "build/templates/sitemap-base.xml")))
    actual = check("sitemap", lambda: locations(get(HUB + "sitemap.xml")))
    if base and actual and not any(f.startswith("Hub ") for f in failures):
        count = check("URLs canônicas", lambda: validate(base, ids, actual))
        if count:
            print(f"sitemap: {count} URLs, {len(ids)} questões")
    return int(bool(failures))


if __name__ == "__main__":
    sys.exit(main())
