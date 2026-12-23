# BeeryLab website

[GitHub Pages](https://timm.haucke.xyz/mitbeerylab.github.io/) serves the static site built with [Astro](https://astro.build/). The [Decap editor](https://helpful-faun-a6b88b.netlify.app/) runs on Netlify. The site's [admin link](https://timm.haucke.xyz/mitbeerylab.github.io/admin/) sends editors there before login.

## Editor access

Use **Login with GitHub**. Manage editors through [GitHub repository access](https://github.com/timmh/mitbeerylab.github.io/settings/access). Editors need write access to `timmh/mitbeerylab.github.io` and permission to push to `main`. Each publish creates a commit using the editor's GitHub account and triggers the Pages workflow. No separate Netlify editor accounts are needed.

## Deploy the editor

1. Connect the [Netlify project](https://app.netlify.com/projects/helpful-faun-a6b88b) to `timmh/mitbeerylab.github.io` with production branch `main`. Use the repository root as the base directory. `netlify.toml` runs `npm run build:cms` and publishes `dist-cms/` at the Netlify domain root. For a manual deploy, run `npm ci` and `npm run build:cms`, then upload `dist-cms/` to this same project.
2. Keep the existing [Netlify GitHub OAuth provider](https://docs.netlify.com/manage/security/secure-access-to-sites/oauth-provider-tokens/) with GitHub callback URL `https://api.netlify.com/auth/done`. Keep the client secret in Netlify. Sign in from the project's production hostname so the OAuth popup can return its result to Decap.
3. Verify the [editor](https://helpful-faun-a6b88b.netlify.app/) and [configuration](https://helpful-faun-a6b88b.netlify.app/config.yml) load before publishing the GitHub Pages redirect. In GitHub **Settings → Pages**, keep **GitHub Actions** as the source and leave the repository custom domain unset.
4. Test the site's admin link with a GitHub collaborator. Publish a small edit and check the commit on `main` and the Pages deployment.

If the Netlify hostname changes, update the editor URL in `admin/index.html` and `backend.site_domain` in `admin/config.yml`. If the public site moves, update `site` and `base` in `astro.config.mjs` and `site_url` in `admin/config.yml`.

## Run locally

Use Node.js 24 (see `.nvmrc`) and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the [local site](http://localhost:4321/mitbeerylab.github.io/). For local editing, run the Decap proxy in a second terminal from the same directory.

```sh
npx decap-server
```

Open the [local editor](http://localhost:4321/mitbeerylab.github.io/admin/). The local proxy's **Login** button enables file editing in your checkout. If you see **Login with GitHub**, check that the proxy is running and reload the page before editing. Keep the local proxy on loopback.

## Build and deploy

```sh
npm run check
npm run build
npm test
npm run preview
```

The tests check the generated files in `dist/`. Preview serves those files at the same base path as the development server. The **Deploy Astro to GitHub Pages** workflow runs the checks and publishes `dist/` after a push to `main`, a successful publication import, or a manual run. Netlify only serves the editor and its preview assets.

Astro routes are in `src/pages/`. Shared layouts, components and styles are in `src/`. The Bootstrap theme is in `_sass/`. Astro copies `public/` directly into the build, so an image stored in `public/images/uploads/` has the site-relative URL `images/uploads/…`. Use `./join-us` for a local link in Markdown. Astro adds the site's base path to those links and media URLs.

## Live previews

Open an entry and use the eye icon to toggle the preview pane. Edits appear as you type. The preview runs in your browser and uses Decap for uploaded images. Publishing is still a separate step.

- The welcome page shows the carousel and recent news. The slide editor pauses autoplay so you can inspect a slide.
- People previews focus on the group being edited. Publication previews show the current citation, its themes and a warning if the paper is hidden.
- Project descriptions start expanded. The theme filters, activity filters and gallery work inside the preview.
- The preview omits the site's navigation and footer. Markdown uses Marked with HTML sanitization in the browser, so formatting can differ slightly from Astro's Markdown output.

`vite.cms.config.mjs` compiles the shared Astro components and styles for the editor. Decap registers one template per file or folder collection in `src/cms/`. The current entry comes from the live draft. Other content on the page comes from the editor's last build. Both `npm run dev` and `npm run build` prepare the preview bundle automatically. Restart the development server after changing preview code or shared components.

## Edit content

- **Home and news** controls the welcome text, the ten newest slides by date and the four most recent stories by list order.
- **Projects and themes** controls projects, links and theme colors. Project years come from the publication date. Slides and projects are independent.
- **Talks and teaching** stores activities in `_data/outreach.json`. Astro sorts dates, counts entries and labels speakers and instructors at build time.
- **People** controls profiles, group photos and alumni. **Other pages** includes Join Us, Research and the gallery. The Markdown pages in `_pages/` contain the title, description and body.
- **Publications** stores each citation in its own Markdown file under `_publications/`. Astro reads this folder as a content collection. Fields such as title, authors, venue, year, URL, DOI, preprint and themes can be changed independently. Use **Hide from the site** to suppress a paper permanently. Deleting a file makes the paper eligible for import again.

## Google Scholar

**Import publications from Google Scholar** runs Mondays at 09:00 UTC and can be run manually from Actions. It reads the public profile linked under **People → Principal investigator**. Scholar's listing gives years, so the importer includes the year of `LAB_START_DATE` (default 2023) and later. Undated entries are skipped. Scholar sometimes shortens author lists or venue names. Editors can complete them in Decap.

The importer only creates missing files. A hidden `scholar_id` keeps edited records linked to their source. The importer also compares normalized titles and available DOI, arXiv and preprint identifiers. Add exclusions to `_data/publications_blacklist.yml` before importing if necessary. If Scholar blocks a request or returns an unexpected page, check the failed job and retry later. The normal Pages build works independently.

To test with Python 3.12 and curl, run the following in a virtual environment.

```sh
python -m pip install beautifulsoup4 pyyaml
python -m unittest discover -s tests
python scripts/import_publications.py --dry-run
```

Omit `--dry-run` to add files locally. The workflow needs permission to push those files to `main`. A successful run triggers the Pages workflow.
