# MiniPCBuilder

[Open the build studio](https://joel-plourde.github.io/minipcbuilder/) · [Deployment and checks](https://github.com/joel-plourde/minipcbuilder/actions/workflows/pages.yml)

Plan a compact XIKII FF07 build in Canadian dollars. Explore the chassis in 2D or 3D, configure components, review fit and power estimates, and track dated retailer prices.

[![MiniPCBuilder desktop build studio](docs/images/build-studio.png)](https://joel-plourde.github.io/minipcbuilder/)

*Public build studio, captured by the desktop browser review following successful deployment.*

## Features

- Interactive 2D elevations and cutaways, 3D orbit, and visual chassis and Astral finish selectors.
- RTX 5080 / 5090, Ryzen 7 9800X3D / Ryzen 9 9950X3D, 32 / 64 GB DDR5, 2 TB Samsung SSDs and 1000 / 1200 W Loki PSU options.
- Component details, build specifications, upgrade price differences, compatibility checks, budget and power distribution.
- Canadian retailer links and dated price references. GPU estimates use the selected retail finish's latest recorded quote, not a live offer.
- Local browser drafts, JSON import/export, Markdown and print sheets. Optional private Supabase library with named saves and saved-build comparisons.

## Documentation

- [Self-hosting and deployment](docs/self-hosting.md)
- [Canadian price references](docs/price-references.md)
- [Price collection and provider requirements](pricing/README.md)
- [Design references and attribution](docs/attribution.md)
- [Contributing and agent guidance](AGENTS.md)
- [MIT license](LICENSE)

## Development

Serve locally with `python3 -m http.server 8000 --directory site` and open `http://localhost:8000/`.

Run `node --test tests/*.test.mjs`. The deployment pipeline also runs Chromium reviews at two desktop and two mobile sizes before publishing. See the [verification guide](docs/self-hosting.md#verification) for local browser checks and refreshing the README screenshot.
