# <img src="src/icon.svg" width="28" height="28" alt=""> mocker-site

The website and documentation of [Mocker](https://github.com/jootd/mocker).

- `src/` is copied as it is. `docs-src/` has the text of each documentation page; `build-docs.mjs` adds the frame, the search and the sitemap, and lists the pages.
- `./build.sh` builds into `dist/`. Needs Node.
- `./publish.sh` builds and puts it online.
