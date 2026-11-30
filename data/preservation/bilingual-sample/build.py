import argparse
import gzip
import hashlib
import json
from pathlib import Path

parser = argparse.ArgumentParser(description="Extract a bilingual geographic sample from issue 9")
parser.add_argument("repo", type=Path)
parser.add_argument("output", type=Path, help="new output directory")
args = parser.parse_args()
source = args.repo / "data/recovery/issue-9"
report = json.loads((source / "report.json").read_bytes())
recovered = {(r["id"], r["language"]) for r in report["results"] if r["status"] == "recovered"}
inputs = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(source.iterdir()) if p.is_file()}
pairs = {}
with gzip.open(source / "records.jsonl.gz", "rt", encoding="utf-8") as stream:
    for line in stream:
        row = json.loads(line)
        place = row["place"]
        pair = pairs.setdefault(place["id"], {})
        if place["language"] in pair:
            raise ValueError("Duplicate input key")
        pair[place["language"]] = row
sample = []
provinces = set()
for place_id, pair in sorted(pairs.items()):
    en, fr = [pair[lang]["place"] for lang in ("en", "fr")]
    if en["province"] in provinces or en["name"] == fr["name"]:
        continue
    for lang in ("en", "fr"):
        if (place_id, lang) not in recovered:
            raise ValueError("Missing recovery report entry")
        sample.append(pair[lang])
    provinces.add(en["province"])
if len(provinces) != 13:
    raise ValueError("Expected 13 provinces and territories")
args.output.mkdir(parents=True, exist_ok=False)
(args.output / "records.jsonl").write_bytes(b"".join((json.dumps(r, ensure_ascii=False) + "\n").encode() for r in sample))
(args.output / "source-sha256.json").write_bytes(json.dumps(inputs, indent=2).encode() + b"\n")
