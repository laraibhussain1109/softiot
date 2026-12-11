# SoftIoT

**Communication Beyond Sound.**

SoftIoT is a brand of VHL Info Private Limited. It is developing a standalone assistive device that uses on-device artificial intelligence for Indian Sign Language learning and recognition of supported signs. This website introduces the research, working prototype and commercialization roadmap.

The site uses separate HTML pages, CSS and vanilla JavaScript. GSAP, ScrollTrigger, fonts and icons are served from local files. GitHub Pages serves the repository as-is.

## Run locally

From the repository root, start a static file server.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Visit `http://127.0.0.1:3000/`. To test project-site paths, run the same command from the checkout's parent directory and visit `http://127.0.0.1:3000/<checkout-directory>/`.

| Page | File |
| --- | --- |
| Home and interactive product simulation | `index.html` |
| Company, research and team | `about.html` |
| Prototype and research gallery | `gallery.html` |
| Demonstration and partnership enquiries | `contact.html` |
| Privacy policy | `privacy.html` |
| Accessibility statement | `accessibility.html` |
| Missing-page fallback | `404.html` |

The product simulation uses predefined data. The contact form validates enquiries locally and lets visitors copy the prepared text. A configured company email enables the visitor's email application to open with the enquiry prefilled.

## Deploy on GitHub Pages

1. Create or open the GitHub repository and upload the site's files and folders to the root of its `main` branch. Include the hidden `.nojekyll` file.
2. In GitHub, open the repository's **Settings**, then **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select **main** and **/ (root)**, then select **Save**.
5. After deployment completes, use **Visit site** in the Pages settings to find the generated URL. Open About, Gallery and Contact directly at that address to check relative links and assets.
6. To use your own domain, enter it in **Settings → Pages → Custom domain** and configure the DNS records in your domain provider's settings. Use GitHub's instructions for verification and DNS.
7. Enable **Enforce HTTPS** after GitHub reports that HTTPS is available.

[GitHub Pages documentation](https://docs.github.com/en/pages)

## Configure public URLs

Once the public base URL is known, run the optional configuration script and commit its changes. Replace the example URL with the full site root displayed in Pages settings, including the repository segment for a project site.

```sh
python3 tools/configure-url.py "https://YOUR-ACCOUNT.github.io/YOUR-REPOSITORY/"
```

The script writes absolute page canonicals, Open Graph URLs and share image paths, the sitemap and its discovery URL in `robots.txt`. It also sets `websiteUrl` in `assets/data/site-config.js` and the custom 404 page's site root. Run it again if the site moves to a custom domain. Use `--social-image assets/images/branding/your-image.png` to choose a different in-repository share image.

Before configuration, the sitemap template has no public URLs and the site's metadata uses a local share image. For a project site, crawler-wide `robots.txt` rules are read from the hostname root. You can submit the configured project's `sitemap.xml` URL directly to search tools.

## Update website content

See the [content update guide](docs/CONTENT_UPDATE_GUIDE.md) for contact details, product media, demo videos, research profiles, gallery entries and publication checks. Package and font license notices are included with their local assets.
