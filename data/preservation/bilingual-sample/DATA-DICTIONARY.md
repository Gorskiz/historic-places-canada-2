# Data dictionary

data/records.jsonl is UTF-8 with one object per line. Each object contains a place object and an ordered images array. The composite record key is (place.id, place.language). Join translations on id. Text fields preserve source formatting, including line breaks. JSON null denotes a missing value. Literal strings such as "n/a" retain the source convention and should be interpreted in context.

| Field in place | Type | Meaning |
| --- | --- | --- |
| id | integer | Numeric identifier in the original register |
| language | string | Source page language, en or fr |
| name | string | Registered place title on that page |
| address | text | Source-formatted civic address |
| province, municipality | text | Province or territory and municipality labels, respectively |
| latitude, longitude | number or null | Source latitude and longitude in decimal degrees, respectively |
| jurisdiction | text | Jurisdiction responsible for recognition |
| recognition_authority | text | Recognizing government or organization |
| recognition_statute | text | Legislative basis for recognition |
| recognition_type | text | Designation or registration category |
| recognition_date | text | Date of formal recognition as supplied |
| description | text | Physical and contextual description |
| heritage_value | text | Statement of heritage significance |
| character_elements | text | Character-defining elements |
| significant_dates | text | Associated dates or periods in source format |
| architect, builder | text | Architect and builder credit fields, respectively |
| status | text | Publication status of the register entry at capture |
| themes | text | Thematic classifications as recovered |
| scraped_at | string | ISO 8601 timestamp with offset for source capture |
| url | string | Original language-specific register page URL |

## Image reference fields

Each images entry belongs to the enclosing place and language. An empty array means the recovery supplied no references for that row.

| Field | Type | Meaning |
| --- | --- | --- |
| url | string | Original source image reference |
| alt | text | Source alternative text, potentially including attribution |
| title | text | Source title or caption, potentially including attribution |
| display_order | integer | Source presentation order, starting at zero |

## Storage and evidence

SQLite places holds id, language, name and record_json (the entire JSON object). search_index is a derived FTS5 index of name and description joined by SQLite rowid, with Unicode tokenization and accent folding. Search accepts literal token phrases and filters on language.

data/source-sha256.json maps local recovery input filenames to SHA-256 hex digests of their bytes. data/mirror-observations.jsonl contains one observation per place. id identifies the place, endpoint is the requested public detail URL, checked_utc is the observation start time, and listed_images is the returned image list. A repeat check may return error text when the endpoint cannot be verified.
