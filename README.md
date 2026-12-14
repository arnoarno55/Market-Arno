# Market Cycles

[Try the interactive replay](https://arnaudjoakim.com/market/). The example uses synthetic data. JSON imports are processed locally. The repository contains no private history or database. The production site uses Google Tag Manager for GA4 page measurement. Imported data stays in your browser. Use the analytics control at the bottom of the page to opt out. Do not commit datasets or workbooks. Only the three static files in site/ can be published.

## Publishing

Changes to `site/style.css`, `site/app.js`, `site/index.html` on `main` trigger **Publish to InMotion** in GitHub Actions. Deployment code changes also trigger a check. Review changes on a branch first. A merge is a release. The workflow previews phone and desktop layouts with the shared /brand/ assets, then publishes only the listed files and checks their live bytes over HTTPS. No hosting password is stored in GitHub.

To retry, run the workflow manually on the latest main. To roll back, revert the affected files on main. A direct cPanel change pauses deployment if it conflicts with GitHub. Reconcile both copies first. New filenames require a matching change to the server allowlist, client and workflow. For local checks, run `python3 -I deploy.py check` with Python 3.10+, Node and Chrome available. The deployed page uses the site's shared /brand/ directory.
