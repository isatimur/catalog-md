# Catalog JSON and products CSV

A catalog is two files: a JSON object for the brand and the terms, and a CSV file with one row per product. The JSON Schema is in [../schema.json](../schema.json).

## catalog.json

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `brand` | yes | text | 60 | The brand or business name. |
| `currency` | yes | ISO code | | `GBP`, `EUR`, `USD`, `SEK`, `JPY` and so on. |
| `products` | yes | path or list | | The CSV path, relative to this JSON. Or a list of product objects with the CSV columns as keys. |
| `collection` | no | text | 60 | The season or collection. |
| `tagline` | no | text | 120 | One line under the brand on the cover. |
| `intro` | no | text | 600 | A paragraph for the contents page. |
| `contact` | no | object | 120 each | `name`, `email`, `phone`, `website`, `address`. |
| `terms` | no | object | 160 each | `minimum_order` (a number prints as money), `lead_time`, `payment`, `shipping`, `notes`. |
| `sections` | no | list | 400 per intro | `{ "category", "intro" }`: the order of the categories and a line under each title. |
| `locale` | no | language tag | | Number and money format, such as `en-GB`, `pt-PT`, `sv-SE`. Default: `lang`, then `en`. |
| `lang` | no | language tag | | The fixed words on the page. `en`, `pt`, `es`, `fr`, `de` are built in. `ar`, `he`, `fa` and `ur` read right to left. |
| `labels` | no | object | 40 each | Replace any fixed word, such as `{ "contents": "Inhalt" }`. Run `validate` to see every key. |
| `format` | no | `linesheet`, `lookbook`, `pricelist`, `orderform` | | Default `linesheet`. |
| `theme` | no | `fjord`, `atelier`, `kraft`, `circuit`, `noir` | | Default `fjord`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Default `a4`. |
| `orientation` | no | `landscape` or `portrait` | | Line sheet: landscape. Others: portrait. |
| `prices` | no | `wholesale`, `retail`, `both`, `none` | | Line sheet and price list: both. Lookbook: retail. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error. Command-line flags override the file.

## products.csv

The first row holds the column names. Commas, semicolons or tabs separate the cells; quote a cell that holds the separator.

| Column | Also read as | What it holds |
| --- | --- | --- |
| `sku` (required) | ref, code, style, article | A unique code, 32 characters at most. |
| `name` (required) | product, title, nome, nombre | 70 characters at most. |
| `category` | section, type, categoria | Becomes a section with its own page and a line in the contents. |
| `description` | desc, details | 240 characters at most. Line-sheet cards show two lines. |
| `colours` | colors, colour, variants, cores | `Oat #d8cbb3; Moss #6b7a55`. Up to 8. The hex code draws the swatch. |
| `sizes` | size, size run, tamanhos, tallas | `XS; S; M; L; XL`. Up to 8. Each size gets a box on the order form. |
| `wholesale_price` | wholesale, trade price, whs | `12.50`, `12,50`, `£12.50`. |
| `retail_price` | retail, rrp, msrp, price, pvp | Same as above. |
| `moq` | min qty, minimum, case pack | A whole number. |
| `image` | image url, photo, img, imagem | A path relative to the CSV (embedded in the HTML) or an `https://` URL. Empty: a typographic placeholder. |
| `tags` | keywords | `stoneware; dishwasher safe`. Up to 6. |
| `new` | is new, novo, nuevo | `yes` or `no`. |
| `bestseller` | best seller, mais vendido | `yes` or `no`. |

Other columns are ignored with a warning.

## Prices

The engine reads each price into whole minor units (pence, cents, öre, yen) and formats them with the browser's `Intl.NumberFormat` for the catalog's `locale`. Nothing goes through a floating-point number.

- `12.50`, `12,50` and `£12.50` are the same price.
- `1,234.50` and `1.234,50` are the same price.
- `12.505` is an error for a two-digit currency. `12.5` is an error for `JPY`.
- A blank price prints as "On request".

## Example

The five examples in the repository's `examples/` folder are fictional. `papelaria-gaivota` is in Portuguese with a semicolon-separated CSV.
