# SoftIoT content update guide

Edit files in the repository and redeploy through GitHub Pages. Paths in configuration files are relative to the site root. Use paths such as `assets/images/product/front.webp` so they work both on a project site and on a custom domain. Preserve the JavaScript object and array syntax when editing configuration files.

## Brand, product and contact

Edit `assets/data/site-config.js`.

| Setting | Content |
| --- | --- |
| `brandName`, `tagline`, `secondaryTagline` | Public brand text. Update the static HTML and SEO titles and descriptions when changing the brand copy sitewide. |
| `companyName`, `cin` | Legal company name and Corporate Identification Number. Update the static footer and contact details, legal copy and homepage structured data alongside these settings. |
| `projectReference` | Published AICTE Research Promotion Scheme project number. Update the static project references on Home, About and the shared footers alongside this setting. |
| `logo`, `companyLogo` | Paths to the navigation mark and full company logo. Update the static image references, favicon and social share card when changing the artwork. |
| `websiteUrl` | Absolute public site root. Set it alongside static SEO metadata by running `python3 tools/configure-url.py` with the public URL. |
| `institutions` | Research affiliations, labels and approved logo paths. Set `logo` and `logoAlt` after receiving approval for an institution's logo. |
| `product.views` | Product showcase entries with `id`, `title`, `description`, `src` and `alt`. Keep an existing view's ID when updating its media. A blank or unavailable `src` falls back to concept artwork. |
| `product.video` | Set the approved video `src`, `title`, optional `poster`, WebVTT `captions` path and transcript text to publish a genuine device demonstration. |
| `contact.email`, `phone`, `address` | Verified public contact details. Use line breaks in the office address and update its static copies in the footers and Contact page. Empty values keep them out of the interface. |
| `contact.linkedin`, `youtube`, `maps` | Approved HTTPS profile and map URLs. Leave unpublished channels blank. |
| `contact.whatsapp` | Approved public WhatsApp telephone number, including its country code. |
| `contact.endpoint` | Optional HTTPS static form service endpoint. An empty value uses the site's email and copy workflow. |

The email workflow opens a draft in the visitor's email application after client-side validation. The visitor sends the email from that application. An optional form endpoint must accept a multipart POST from the website's origin under its Cross-Origin Resource Sharing policy. Verify successful and failed submissions, service consent requirements and the privacy policy before publication. Keep credentials out of all repository files.

Enquiry links use `contact.html?type=demo`, `education`, `research`, `ngo`, `commercial` or `general` as the `type` value.

The Home project credits identify AICTE as the research funder and NIET as the host institution. The NIET wordmark comes from the supplied project acceptance letter. The AICTE emblem matches the project announcement and was sourced from a [Smart India Hackathon community resource](https://github.com/rohan-chand-m-01/SIH-Resources---Heapify-Global-Community/blob/504a83548dad809248eb76187d5b2cbde24d3f3b/assets/aicte-logo.png).

## Homepage photos

Edit the figures in `#hero-carousel-slides` in `index.html`. Keep the Anushruti Academy device showcase first and visible on load. Give later figures the `hidden` attribute. Use project-relative image paths, descriptive alternative text and a caption for each photo.

To replace the default Featured Device photo, update the first entry in `product.views` and the matching image and caption in `#showcase` in `index.html`. The HTML version is visible before JavaScript loads.

## Research team and milestones

Edit `assets/data/team.js` for the five team profiles. Keep one Principal Investigator, three Co-Principal Investigators and one Project Assistant. Set the approved display name, role, institution and department or school. Supply biography and public profile or contact details only with approval.

Store approved portraits as WebP in `assets/images/team/`, set the profile's `portrait` path and change `showPortrait` to `true`. Set each profile's `objectPosition` to a value such as `"50% 30%"` to adjust its crop. The page uses initials while a portrait is unavailable. Check each portrait at desktop and mobile widths.

Before release, confirm Prof. Anil Kumar's official display name, the official investigator designations and the Project Assistant's name and affiliation. The proposal's formal title is preserved in the About page for accurate attribution.

Edit `assets/data/milestones.js` for research progress. Use the completed status for verified progress and roadmap status for future work. Keep the Technology Readiness Level 6 and 7 targets separate from any levels formally achieved.

## Gallery and demonstration media

Edit `assets/data/gallery-data.js`. Each entry uses a unique `id`, a `title`, `description`, `category`, `kind` (`image` or `video`), a project-relative `path` and descriptive `alt`. Supply a `date` and approved `location` when available, and use `featured` for featured entries. Use an approved WebVTT `captionPath` or text `transcript` for videos. Leave `path` blank for a labeled placeholder. Keep the three documented school engagements identified as visits.

Use optimized WebP or AVIF images where practical and MP4 with captions or a transcript for videos. Check that meaning carried by an image is conveyed in its alternative text, and that meaningful sound is represented in video captions. Get appropriate permission before publishing identifiable photographs of children, remove nonessential location metadata and keep raw proposals, budgets and private personal details outside the public repository. Institutional logo slots are reserved for approved logos.

## Before publishing

- Open the four primary pages and the privacy, accessibility and 404 pages on the deployed project path.
- Try the keyboard menu, text-size and motion controls, gallery filters and lightbox, and both product simulation modes.
- Submit an empty enquiry to check inline errors, then complete an enquiry and check copy and any configured delivery method.
- Check new media for missing paths, useful alternative text, media permissions and video captions or transcripts.
- Review research and product statements against documented capabilities. Keep conceptual renders labeled and use verified claims for commercialization, certification and performance.
- Update the social share image, page descriptions and structured data as applicable. Rerun the URL configuration script when the deployment URL or share image path changes.
