# Studio Ember website

This is the independent static website implementation. The original reference files and source media in `../00. Resources/` are preserved; campaign videos and the fashion key visual are copied into this site so it can be deployed independently.

## Preview locally

From the project folder, run:

```powershell
python -m http.server 8000 --directory site
```

Then open [http://localhost:8000](http://localhost:8000). A local HTTP server is recommended so media and links behave consistently. The whole `site/` folder is the deployable website root.

## Pages

- `index.html` — studio overview, services, campaigns, contact links and project enquiry form.
- `campaigns/ethnic-fashion.html` — fashion campaign case study.
- `campaigns/aurelune-skincare.html` — skincare campaign case study.

## Enquiry form

The form offers two client-side routes: pre-addressed email and a pre-filled WhatsApp message. Visitors review and send the message in their chosen app. No form data is stored by this site.

See `docs/CLOUDINARY_WORKFLOW.md` for the future media upload process.
