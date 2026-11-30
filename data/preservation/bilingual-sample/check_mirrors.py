import datetime
import json
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parent
rows = [json.loads(line) for line in (root / "data/records.jsonl").read_bytes().splitlines()]
# The Worker selects images by place_id independently of language.
for record in rows[::2]:
    key = record["place"]["id"]
    url = f"https://historicplaces2.ca/api/places/{key}?lang=en"
    evidence = dict(id=key, endpoint=url, checked_utc=datetime.datetime.now(datetime.timezone.utc).isoformat())
    try:
        response = subprocess.run(["curl", "-fsSL", "--max-time", "12", url], capture_output=True, check=True)
        result = json.loads(response.stdout)
        if result["place"]["id"] != key or not isinstance(result["images"], list):
            raise ValueError("Unexpected detail response")
        evidence.update(listed_images=result["images"])
    except Exception as error:
        evidence["error"] = str(error)
    print(json.dumps(evidence, ensure_ascii=True), flush=True)

