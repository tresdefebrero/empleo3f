#!/usr/bin/env python3
"""Refresh the municipal index and inspect public respondent pages using GET only."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html import unescape
import json
from pathlib import Path
import re
import sys
import tempfile
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlparse
from urllib.request import build_opener, HTTPRedirectHandler, Request

ROOT = Path(__file__).resolve().parents[1]
CATALOG_DIR = ROOT / "src" / "data" / "offers"
INDEX = "https://linktr.ee/empleo3f"
HOSTS = {"linktr.ee", "forms.gle", "docs.google.com", "accounts.google.com"}
PUBLIC_TYPES = {0: "text", 1: "textarea", 2: "radio", 3: "select", 4: "multiselect", 9: "date", 13: "file"}
CLOSED = re.compile(r"no longer accepting responses|ya no (?:se )?(?:aceptan?|reciben?) (?:más )?respuestas|convocatoria cerrada", re.I)


def permitted(url):
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in HOSTS or parsed.username or parsed.password:
        return False
    if parsed.hostname == "docs.google.com":
        return bool(re.fullmatch(r"/forms/(?:u/\d+/)?d/(?:e/)?[\w-]+/(?:viewform|closedform)/?", parsed.path))
    return True


class PublicRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not permitted(newurl):
            raise ValueError("Redirect outside supported public form URLs")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url):
    if not permitted(url):
        raise ValueError("Unsupported public source URL")
    req = Request(url, headers={"User-Agent": "Empleo3F-SourceReview/1.0", "Accept-Language": "es-AR,es;q=0.9"})
    try:
        response = build_opener(PublicRedirect()).open(req, timeout=15)
    except HTTPError as error:
        response = error
    with response:
        body = response.read(5_000_001)
        if len(body) > 5_000_000:
            raise ValueError("Response too large")
        return response.status, response.geturl(), body.decode("utf-8", errors="replace")


def html_text(value):
    if not isinstance(value, str):
        return ""
    raw = re.sub(r"<(?:br\b[^>]*|/p|/div)>", "\n", value, flags=re.I)
    return unescape(re.sub(r"<[^>]+>", "", raw)).strip()


def get_index():
    code, _, body = fetch(INDEX)
    match = re.search(r'<script[^>]+id="__NEXT_DATA__"[^>]*>(.*?)</script>', body, re.S)
    if code != 200 or not match:
        raise ValueError("No se pudo leer el directorio público.")
    items = json.loads(match[1])["props"]["pageProps"]["links"]
    jobs, channels, unknown = [], [], []
    for item in items:
        title = item["title"].strip()
        link = item.get("url") or ""
        number = re.fullmatch(r"(\d+)\s*[-–—]\s*(.+)", title)
        if number:
            jobs.append({"id": number[1], "title": number[2].strip(), "source": link, "sourceUrl": link})
        elif urlparse(link).hostname == "wa.me":
            channels.append({"title": title, "url": link, "template": parse_qs(urlparse(link).query).get("text", [""])[0]})
        else:
            unknown.append({"title": title, "url": link})
    if not jobs or len({j["id"] for j in jobs}) != len(jobs):
        raise ValueError("El índice está vacío o repite códigos; se conservan los archivos existentes.")
    return jobs, channels, unknown


def public_fields(body):
    # This is the published questionnaire document delivered to anonymous respondents.
    # Read only form definition, never the response store or prefilled applicant values.
    marker = re.search(r"\bFB_PUBLIC_LOAD_DATA_\s*=\s*", body)
    if not marker:
        return None
    definition = json.JSONDecoder().raw_decode(body[marker.end():])[0][1]
    fields, complete = [], True
    for item in definition[1] or []:
        kind = item[3]
        if kind in {6, 8, 11, 12}:  # section header, page break, image, video
            continue
        field_type = PUBLIC_TYPES.get(kind)
        entries = item[4] if len(item) > 4 else None
        if not field_type or not entries or len(entries) != 1:
            complete = False
            continue
        entry = entries[0]
        label = html_text(item[1])
        if not label and field_type == "file":
            label = "Adjuntar archivo"
        if not label:
            complete = False
            continue
        f = {"label": label, "type": field_type, "required": bool(entry[2])}
        if field_type in {"select", "radio", "multiselect"}:
            choices = entry[1] or []
            f["options"] = [html_text(c[0]) for c in choices if c and html_text(c[0])]
            if not f["options"] or len(f["options"]) != len(choices):
                complete = False
        fields.append(f)
    # Email collection can be injected separately by Google's account widget.
    if re.search(r'(?:type="email"|autocomplete="email"|emailAddress|collectEmail)', body, re.I) and not any(f["label"].casefold() in {"email", "correo electrónico"} for f in fields):
        fields.insert(0, {"label": "Email", "type": "email", "required": True})
    return html_text(definition[0]), fields, complete


def inspect(job):
    try:
        code, dest, body = fetch(job["source"])
        if urlparse(dest).hostname == "accounts.google.com" or code in (401, 403):
            return "sign_in_required", None
        if code >= 400:
            return f"http_{code}", None
        text = html_text(re.sub(r"<(script|style)\b[^>]*>.*?</\1>", "", body, flags=re.S|re.I))
        if CLOSED.search(text) or urlparse(dest).path.endswith("/closedform"):
            return "closed", {"status":"closed", "description":"Convocatoria cerrada.", "fields":[], "applicationFieldsComplete":False}
        definition = public_fields(body)
        if not definition:
            return "unknown_format", None
        desc, fields, complete = definition
        return "open", {"status":"open","description":desc or "La fuente no publica una descripción.","fields":fields,"applicationFieldsComplete":complete}
    except (URLError, TimeoutError, OSError, ValueError, KeyError, IndexError, TypeError) as error:
        return type(error).__name__, None


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as tmp:
        json.dump(value, tmp, ensure_ascii=False, indent=2)
        tmp.write("\n")
    Path(tmp.name).replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=CATALOG_DIR)
    parser.add_argument("--baseline", type=Path, default=CATALOG_DIR, help="Last reviewed files to preserve when the service requires sign-in.")
    args = parser.parse_args()
    known_path = args.baseline / "jobs.json"
    known = {j["id"]: j for j in json.loads(known_path.read_text())} if known_path.exists() else {}
    meta_path = args.baseline / "sources.json"
    meta = json.loads(meta_path.read_text())["forms"] if meta_path.exists() else {}
    jobs, channels, unknown = get_index()
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    sources = {}
    with ThreadPoolExecutor(max_workers=5) as pool:
        results = pool.map(inspect, jobs)
        for j, (result, data) in zip(jobs, results):
            old = known.get(j["id"], {})
            same = old.get("source") == j["source"]
            defaults = {"description":"Consultá el aviso oficial para conocer las condiciones.", "location":"Sin especificar", "status":"unverified", "fields":[], "applicationFieldsComplete":False}
            origin = {"verification":"not_verified", "verifiedAt":None}
            if same:
                defaults.update({key: old[key] for key in defaults if key in old})
                origin.update({key: meta.get(j["id"], {}).get(key, origin[key]) for key in origin})
            j.update(defaults)
            if data:
                j.update(data)
                origin.update(verification="public_http",verifiedAt=now)
            sources[j["id"]] = {**origin, "publicAccess":result}
    write_json(args.output / "jobs.json", jobs)
    write_json(args.output / "sources.json", {"index":INDEX,"indexCheckedAt":now,"forms":sources,"generalChannels":channels,"unclassifiedLinks":unknown})
    print(f"{len(jobs)} fichas, {len(channels)} canales generales, {len(unknown)} enlaces para revisar.")
    for result in sorted({s["publicAccess"] for s in sources.values()}):
        print(result, sum(s["publicAccess"] == result for s in sources.values()))
    if unknown:
        print("Revisar enlaces sin clasificar en sources.json.",file=sys.stderr)


if __name__ == "__main__":
    main()
