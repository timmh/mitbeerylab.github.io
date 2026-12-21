# BeeryLab website

The [test site](https://timm.haucke.xyz/mitbeerylab.github.io/) is a Jekyll project site. Open the [Decap editor](https://timm.haucke.xyz/mitbeerylab.github.io/admin/) to publish changes to `timmh/mitbeerylab.github.io` on `main`. GitHub Pages rebuilds the site after each publish.

## Set up the hosted editor

1. Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The test site uses the account's domain and the repository subpath. Leave the repository's custom domain unset.
2. Configure a [GitHub OAuth provider for Decap](https://decapcms.org/docs/github-backend/). The default provider is Netlify. If you manage the editor hostname there, [register the GitHub OAuth app and install the provider](https://docs.netlify.com/manage/security/secure-access-to-sites/oauth-provider-tokens/) with callback URL `https://api.netlify.com/auth/done`.
3. For a site hosted entirely outside Netlify, you can instead deploy a [Decap-compatible OAuth service](https://decapcms.org/docs/backends-overview/) and set `backend.base_url` in `admin/config.yml` to its HTTPS origin. Use the service's callback URL in the GitHub OAuth app and allow the editor origin `https://timm.haucke.xyz`. The default login endpoint is `/auth`.
4. Keep the client secret with the OAuth provider. Grant editors write access to the repository. Test **Login with GitHub** and publish a small change.

When moving the site, update `url` and `baseurl` in `_config.yml`, the GitHub repository and `site_url` in `admin/config.yml`, and the OAuth provider's allowed origin. Use an empty `baseurl` for a root deployment.

## Edit locally

Run these in separate terminals from the repository root with Jekyll 3.10 and Node.js 20 or newer.

```sh
jekyll serve --destination /tmp/beerylab-site
```

```sh
npx decap-server
```

Open the [local editor](http://localhost:4000/mitbeerylab.github.io/admin/). The local proxy's **Login** button enables file editing in your checkout. If the button says **Login with GitHub**, check that the proxy is running before publishing. The GitHub backend writes to the remote branch. Keep the local proxy on loopback.

## Edit content

- **Home and news** controls the welcome text, the ten newest slides by date and the four most recent stories by list order.
- **Projects and themes** controls projects, links and theme colors. Project years come from the publication date. Slides and projects are independent.
- **Talks and teaching** stores activities in `_data/outreach.json`. Jekyll sorts dates, counts entries and labels speakers and instructors at build time.
- **People** controls profiles, group photos and alumni. **Other pages** includes Join Us, Research and the gallery. Preserve Liquid expressions in Markdown page text.
- **Publications** stores each citation in its own Markdown file under `_publications/`. Fields such as title, authors, venue, year, URL, DOI, preprint and themes can be changed independently. Use **Hide from the site** to suppress a paper permanently. Deleting a file makes the paper eligible for import again.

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
