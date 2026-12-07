# Learn HAX

[![Project Status: Active – The project has reached a stable, usable state and is being actively developed.](https://www.repostatus.org/badges/latest/active.svg)](https://www.repostatus.org/#active)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/haxtheweb/learn/badge)](https://securityscorecards.dev/viewer/?uri=github.com/haxtheweb/learn)
[![License](https://img.shields.io/github/license/haxtheweb/learn)](https://github.com/haxtheweb/learn/blob/master/LICENSE.md)

Tutorials that teach HAX one flow at a time, published at [learn.hax.cloud](https://learn.hax.cloud). Learn is where people go after trying HAX, both as users and as contributors.

This repository is the site itself: a HAXsite that loads HAX from the CDN and deploys to GitHub Pages. It is part of the HAX network alongside [haxtheweb.org](https://haxtheweb.org), [hax.cloud](https://hax.cloud) and [lab.hax.cloud](https://lab.hax.cloud).

## Working on the site

- `npm start` (or `hax serve` with the [HAX CLI](https://github.com/haxtheweb/create) installed) runs the site locally with [haxcms-nodejs](https://github.com/haxtheweb/haxcms-nodejs).
- Site structure lives in `site.json` ([JSON Outline Schema](https://github.com/haxtheweb/json-outline-schema)); page content lives in `pages/<id>/index.html`.
- Change structure through the HAX editor or the `hax` CLI. Generated files (`llms.txt`, feeds, search index, manifests) are rebuilt by tooling, so don't hand-edit them.
- Agents: start with [AGENTS.md](AGENTS.md).

## Contributing

New to HAX? The [onboarding guide](https://github.com/haxtheweb/issues/blob/master/CONTRIBUTING.md) covers getting set up. Issues for this site go in the unified queue at [haxtheweb/issues](https://github.com/haxtheweb/issues).

## License

[Apache 2.0](LICENSE.md)
