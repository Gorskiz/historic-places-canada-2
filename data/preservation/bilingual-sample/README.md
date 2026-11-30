# Historic places / Lieux patrimoniaux

A local research sample of the Canadian Register of Historic Places. It contains 13 places and their 26 source-language records. English and French text is preserved as recovered, including untranslated passages and source spelling.

## Restore and search / Restaurer et chercher

Unzip the archive. In PowerShell, open its extracted directory and run the commands below. Use Python 3.10+ with SQLite FTS5. On macOS or Linux use python3 in place of py -3. The restore works offline. Give each restore a new or empty directory.

Extraire le fichier ZIP et ouvrir le dossier extrait. Exécuter les commandes suivantes avec Python 3.10 ou ultérieur et SQLite FTS5. Choisir un dossier vide pour chaque restauration. La recherche porte sur le titre et la description dans la langue choisie.

~~~powershell
py -3 archive.py verify
py -3 archive.py restore ./local-restore
py -3 archive.py search ./local-restore/sample.sqlite en "Government of Canada"
py -3 archive.py search ./local-restore/sample.sqlite fr "Immeuble de Gouvernement"
~~~

Both searches return place 4268. The restore validates file hashes, closes and reopens the database, compares every JSON record including image credits with the archive, checks SQLite integrity and exercises a partial-title search for every language record. Its JSON output records queries and hits. SHA256SUMS covers every packaged file except itself. The separate download checksum covers the complete ZIP.

## Provenance

Original source and attribution: **Canadian Register of Historic Places / Répertoire canadien des lieux patrimoniaux**. Each place carries its language-specific source URL and UTC retrieval timestamp. The project recovery report was generated September 11, 2026. The local source checkout was clean at commit 3b9b70b061505eecd3275a26c036ed4e50b342f5. [Pinned recovery artifacts](https://github.com/Gorskiz/historic-places-canada-2/tree/3b9b70b061505eecd3275a26c036ed4e50b342f5/data/recovery/issue-9)

The reporter found 2,534 candidate IDs by searching province and territory names. The project recovered 2,500 bilingual pairs. Another 28 IDs redirected to search in both languages. Six timed out in both languages: 22454, 22455, 22456, 22457, 22475 and 22514. Their status remains unresolved. The maintainer subsequently reported importing the 5,000 recovered rows into production and left the issue open for the six IDs and image mirroring. [Issue 9 and rollout history](https://github.com/Gorskiz/historic-places-canada-2/issues/9)

build.py reads records.jsonl.gz, checks selected keys against report.json, and chooses the lowest numeric recovered ID with different English and French titles in each English-language province/territory group. This purposive sample tests geographic coverage and bilingual lookup. It preserves both source objects without translation, geocoding or editorial changes. JSON whitespace and line endings are normalized during serialization. To regenerate the sample and input hashes from the pinned checkout, run the following from the extracted directory. Git checkout line-ending settings may affect hashes for text inputs.

~~~powershell
py -3 build.py "/path/to/historic-places-canada-2" ./rebuilt
~~~

## Images and permitted use

The sample preserves 50 language-specific image references (25 distinct original URLs), with captions and attribution as supplied. All 13 public detail endpoints returned an empty image list on November 30, 2026. Each observation records the ID, URL, UTC time and returned list. The Worker retrieves mirror listings by place ID across languages. R2 object presence and original URL availability are unverified. To repeat the public metadata check, run `py -3 check_mirrors.py` with curl on PATH.

The archive contains text and reference metadata only. Photographs and other third-party assets retain their respective rights. Source URLs and captions convey no permission to copy an image. The project requests attribution to the Canadian Register of Historic Places and limits curated data to educational, academic, journalistic or non-commercial research use. Its MIT code license applies to project code. Consult the source terms and rights holder before reuse. [Project terms](https://github.com/Gorskiz/historic-places-canada-2/blob/3b9b70b061505eecd3275a26c036ed4e50b342f5/README.md#data)
