"""Add crawler-ready URLs to a SoftIoT deployment. Requires only Python 3."""

import argparse
import html
import json
import re
from pathlib import Path, PurePosixPath
from urllib.parse import quote, urljoin, urlsplit
from xml.sax.saxutils import escape as xml_escape

ROOT = Path(__file__).resolve().parents[1]
PAGES = ("index.html", "about.html", "gallery.html", "contact.html",
         "privacy.html", "accessibility.html")
START = "<!-- SOFTIOT_DEPLOYMENT_START -->"
END = "<!-- SOFTIOT_DEPLOYMENT_END -->"
SOCIAL_IMAGE = "assets/images/branding/social-card.png"
SOCIAL_IMAGE_ALT = re.compile(
    r"""<meta\b(?=[^>]*\bproperty=["']og:image:alt["'])[^>]*>""",
    re.IGNORECASE,
)
DEPLOYMENT_FIELDS = re.compile(
    r"""[ \t]*(?:<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>"""
    r"""|<meta\b(?=[^>]*\bproperty=["']og:(?:url|image(?::alt)?)["'])[^>]*>)[ \t]*(?:\n|$)""",
    re.IGNORECASE,
)


def public_url(parser, value):
    try:
        parsed = urlsplit(value)
    except ValueError as error:
        parser.error(str(error))
    if (parsed.scheme != "https" or not parsed.hostname or parsed.username
            or parsed.password or parsed.query or parsed.fragment or not value.isascii()
            or any(character.isspace() for character in value)):
        parser.error("Supply an absolute HTTPS site root with no credentials, query, or fragment.")
    return value.rstrip("/") + "/"


def deployment_markup(document, fields):
    block = f"  {START}\n" + "\n".join(f"  {field}" for field in fields) + f"\n  {END}"
    if START in document and END in document:
        return re.sub(rf"^[ \t]*{START}.*?{END}", lambda _match: block,
                      document, count=1, flags=re.MULTILINE | re.DOTALL)

    document = DEPLOYMENT_FIELDS.sub("", document)
    if "</head>" not in document:
        raise ValueError("Expected an HTML head element")
    return document.replace("</head>", block + "\n</head>", 1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="Absolute public HTTPS site root, including any project subdirectory")
    parser.add_argument("--social-image", default=SOCIAL_IMAGE,
                        help="Path to a share image within the repository")
    args = parser.parse_args()
    base = public_url(parser, args.url)
    image_path = PurePosixPath(args.social_image)
    if (image_path.is_absolute() or ".." in image_path.parts
            or not (ROOT / image_path).is_file()):
        parser.error("--social-image must point to an existing file inside the repository.")
    social_image = html.escape(urljoin(base, quote(image_path.as_posix())), quote=True)

    config = ROOT / "assets/data/site-config.js"
    config_text, found = re.subn(r"(\bwebsiteUrl:\s*)[\"'][^\"'\r\n]*[\"']",
                                lambda match: match[1] + json.dumps(base),
                                config.read_text(encoding="utf-8"), count=1)
    if not found:
        parser.error("The websiteUrl field is missing from assets/data/site-config.js.")

    updates = {config: config_text}
    locations = []
    for page in PAGES:
        path = ROOT / page
        url = urljoin(base, page if page != "index.html" else "")
        locations.append(url)
        attribute = html.escape(url, quote=True)
        document = path.read_text(encoding="utf-8")
        fields = [
            f'<link rel="canonical" href="{attribute}">',
            f'<meta property="og:url" content="{attribute}">',
            f'<meta property="og:image" content="{social_image}">',
        ]
        image_alt = SOCIAL_IMAGE_ALT.search(document)
        if image_alt:
            fields.append(image_alt.group())
        updates[path] = deployment_markup(document, fields)

    error_page = ROOT / "404.html"
    updates[error_page] = deployment_markup(error_page.read_text(encoding="utf-8"), (
        f'<meta name="softiot-site-root" content="{html.escape(base, quote=True)}">',
    ))
    updates[ROOT / "robots.txt"] = f"User-agent: *\nAllow: /\n\nSitemap: {urljoin(base, 'sitemap.xml')}\n"
    entries = "\n".join(f"  <url><loc>{xml_escape(url)}</loc></url>" for url in locations)
    updates[ROOT / "sitemap.xml"] = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f'{entries}\n</urlset>\n'
    )
    for path, contents in updates.items():
        path.write_text(contents, encoding="utf-8")
    print(f"Updated public URLs for {len(locations)} pages under {base}")


if __name__ == "__main__":
    main()
