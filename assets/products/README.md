# Product photos

Put real product photos in this folder. Recommended:

- JPEG, PNG or WebP
- Roughly 1200–1600 px on the long edge
- Keep each file under 1 MB where possible
- Use descriptive, lowercase filenames such as `iphone-13-front.jpg`

Reference each file from a product listing in `data/products.json` using a path relative to the
site root, for example `assets/products/iphone-13-front.jpg`. Do not add placeholder images for
products that do not exist.

The admin console can upload photos here through the GitHub API when a token with
**Contents: Read and write** is supplied.
