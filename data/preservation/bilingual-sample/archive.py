import argparse
import hashlib
import json
from pathlib import Path
import os
import re
import sqlite3
import sys
import tempfile
from contextlib import closing
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parent


def verify_files():
    for line in (ROOT / "SHA256SUMS").read_text("utf-8").splitlines():
        digest, name = line.split("  ", 1)
        if hashlib.sha256((ROOT / name).read_bytes()).hexdigest() != digest:
            raise ValueError(f"Checksum mismatch: {name}")


def search(db, language, phrase):
    literal = '"' + phrase.replace('"', '""') + '"'
    return db.execute("""
        SELECT p.id, p.language, p.name FROM search_index s
        JOIN places p ON p.rowid = s.rowid
        WHERE search_index MATCH ? AND p.language = ? ORDER BY p.id
    """, (literal, language)).fetchall()


def restore(dest):
    verify_files()
    dest.mkdir(parents=True, exist_ok=True)
    if any(dest.iterdir()):
        raise ValueError("Restore requires an empty directory")
    rows = [json.loads(line) for line in (ROOT / "data/records.jsonl").read_bytes().splitlines()]
    checks = []
    with tempfile.TemporaryDirectory(dir=dest) as temp:
        path = Path(temp) / "sample.sqlite"
        with closing(sqlite3.connect(path)) as db, db:
            db.executescript("""
                CREATE TABLE places(id INTEGER, language TEXT CHECK(language IN ('en','fr')),
                    name TEXT NOT NULL, record_json TEXT NOT NULL, PRIMARY KEY(id,language));
                CREATE VIRTUAL TABLE search_index USING fts5(name,description,
                    tokenize='unicode61 remove_diacritics 2');
            """)
            for row in rows:
                p = row["place"]
                cursor = db.execute("INSERT INTO places VALUES(?,?,?,?)",
                                    (p["id"], p["language"], p["name"], json.dumps(row, ensure_ascii=False)))
                db.execute("INSERT INTO search_index(rowid,name,description) VALUES(?,?,?)",
                           (cursor.lastrowid, p["name"], p["description"]))
        with closing(sqlite3.connect(path)) as db:
            if db.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
                raise ValueError("SQLite integrity check failed")
            if db.execute("SELECT count(*) FROM (SELECT id FROM places GROUP BY id HAVING count(*)=2)").fetchone() != (13,) or len(rows) != 26:
                raise ValueError("Unexpected bilingual coverage")
            for row in rows:
                p = row["place"]
                key = p["id"], p["language"]
                saved, = db.execute("SELECT record_json FROM places WHERE id=? AND language=?", key).fetchone()
                if json.loads(saved) != row:
                    raise ValueError(f"Round-trip mismatch: {key}")
                phrase = " ".join(re.findall(r"[^\W_]+", p["name"])[:3])
                hits = search(db, p["language"], phrase)
                if (*key, p["name"]) not in hits:
                    raise ValueError(f"Search failed: {key}")
                checks.append(dict(id=p["id"], language=p["language"], query=phrase, hits=hits))
        os.rename(path, dest / "sample.sqlite")
    print(json.dumps(dict(utc=datetime.now(timezone.utc).isoformat(), python=sys.version,
                          sqlite=sqlite3.sqlite_version, destination=str(dest.resolve()),
                          initially_empty=True, checksums="pass", integrity="ok", round_trip=len(rows),
                          search_checks=checks), indent=2, ensure_ascii=True))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("verify")
    commands.add_parser("restore").add_argument("directory", type=Path)
    query = commands.add_parser("search")
    query.add_argument("database", type=Path)
    query.add_argument("language", choices=["en", "fr"])
    query.add_argument("phrase")
    args = parser.parse_args()
    if args.command == "restore":
        restore(args.directory)
    elif args.command == "verify":
        verify_files()
        print("SHA-256 checks passed")
    else:
        with closing(sqlite3.connect(args.database.resolve().as_uri() + "?mode=ro", uri=True)) as db:
            print(json.dumps(search(db, args.language, args.phrase), ensure_ascii=False))
