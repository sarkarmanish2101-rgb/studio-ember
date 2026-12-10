# Portfolio media workflow

The site works as a static website. Its current campaign videos and key visual are included under `assets/`, so the site can be previewed or deployed without a Cloudinary account.

## Adding a portfolio item

1. Prepare a web-ready MP4 (H.264 video with AAC audio) and a compressed JPEG or WebP poster image. Keep vertical video in its original 9:16 composition.
2. Sign in to the Studio Ember Cloudinary account and upload the media into the `studio-ember/portfolio/<campaign-slug>/` folder. Use clear public IDs such as `campaign-film` and `campaign-poster`.
3. Add the Cloudinary HTTPS delivery URLs to `cloudinaryVideo` and `cloudinaryImage` in `data/portfolio.json` as the portfolio tracking record. The website does not load this JSON at runtime, so editing the record alone will not change what visitors see.
4. Update the media URLs in the relevant HTML files: the `<source src>` in the case-study video, its fallback download link if present, and any `poster` or homepage `<img src>` that should use the new upload. Keep the local media paths available as fallbacks until the hosted URLs are checked. Use relative paths for local files and absolute HTTPS URLs for Cloudinary media.
5. Add a case-study page under `campaigns/` and link it from the homepage. Keep native video controls, `playsinline`, and the 9:16 video container.
6. Mark spec work clearly as an independent spec advertisement. Use commissioned/client wording only when it is accurate and approved.
7. Preview the homepage and case-study page locally on desktop and mobile widths. Confirm the video, poster, links and alt text, then deploy the complete `site/` folder to the selected static host.

## Delivery and security notes

- Upload and manage media through the Cloudinary dashboard. Do not put Cloudinary API secrets, upload presets with elevated permissions, or account credentials in this static site.
- Use Cloudinary's HTTPS delivery URLs. Keep the original local assets until the hosted media is verified and backed up.
- Cloudinary URL transformations can resize/compress poster images. For the original 9:16 video, use a delivery URL that does not crop the frame.
- If the Cloudinary account or folder structure changes, update the URLs in `data/portfolio.json`, the relevant HTML media references, and this guide.

## Current local media

- `assets/videos/ethnic-fashion-campaign.mp4` — ethnic fashion campaign film.
- `assets/videos/aurelune-skincare.mp4` — AURELUNE skincare advertisement.
- `assets/images/ethnic-fashion-key-visual.jpeg` — campaign key visual.

The original files in `00. Resources/` are retained unchanged.
