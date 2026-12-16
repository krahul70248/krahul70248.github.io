# Rahul Kumar · Engineering portfolio

[Live site](https://krahul70248.github.io/) · [Engineering brief](brief.html) · [JAN-DRISHTI case study](https://github.com/krahul70248/krahul70248/blob/main/docs/jan-drishti/README.md)

The homepage features JAN-DRISHTI, a Bihar civic transparency pilot, alongside selected applications, a team capstone and open-source work. The flagship preview uses a versioned screenshot from the public GitHub profile repository.

## Preview and test

Run these commands from the repository root with Python 3 and Node.js 24 available.

```sh
node --test .github/scripts/portfolio-regression.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/ and check project filters, both themes and the engineering brief. The site uses plain HTML, CSS and JavaScript. No package install or build is required.

GitHub Pages publishes the root of main. Keep both résumé filenames in sync with the preview and download links. Upstream work remains subject to its original ownership and licensing.

## Verification
- Static checks cover local links, résumé integrity, canonical and Open Graph metadata, project filtering, storage-safe theme behavior and honest contributor status.
- Portfolio QA also runs real Chromium tests at 320, 360, 390, 768, 1024 and 1440px. The browser tests verify keyboard navigation, overflow, project filters and theme persistence. The test runner is not a production dependency.
- To reproduce browser tests locally: `npm install --no-save --ignore-scripts playwright@1.62.1`, then `npx --no-install playwright install chromium` and `node --test .github/scripts/portfolio-browser.mjs`.

## December 16 engineering review evidence

The four public first-party draft PRs are linked from both entry points (BizPilot, VidSense, Decision Compass and Diksha Enterprises). They are under review and not a claim of deployment, merge or upstream contribution. JAN-DRISHTI's private engineering branch stays off the public portfolio; its existing public case study remains. The canonical XML and plain-text sitemaps remain aligned and the existing public verification metadata is preserved. The static QA checks draft labels and links, not future approval or index ranking.
