# Map data licence

The files in `data/` and `src/assets/city.bin` are databases derived from OpenStreetMap and other sources through Overture Maps. They are made available under the **Open Database License 1.0**: full text in [`licenses/ODbL-1.0.txt`](licenses/ODbL-1.0.txt), or https://opendatacommons.org/licenses/odbl/1-0/. Rights in individual contents follow the sources in [CREDITS](CREDITS.md).

If you publish a game or a map made from this data, or from your own extract of another city:

1. Show "© OpenStreetMap contributors" with a link to https://www.openstreetmap.org/copyright, plus the other credits in CREDITS.
2. If you changed the data, offer your changed data under the ODbL too.

`city.bin` is gzip data. Its layout is written by `tools/build_city.py` and read by `src/citydata.js`, so nothing is needed to open it beyond this repository.

This is a summary, not legal advice. The licence text decides.
