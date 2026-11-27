# MiniPCBuilder

[Open the build studio](https://joel-plourde.github.io/minipcbuilder/)

Plan an XIKII FF07 in Canadian dollars. Place components, compare case and Astral finishes side by side, review clearance notes and export JSON, Markdown or a printable parts sheet. Your public draft stays in the browser. The owner workspace stores saved builds in Supabase.

The two reference builds pair a Ryzen 7 9800X3D with an Astral RTX 5080 or 5090. Planning estimates come from July 2026 build notes. The separate offer charts display timestamped observations for exact Canadian listings when a provider is connected.

Drag or swipe the 3D model to inspect the service side, I/O, top and underside. Use the arrow keys when the viewer has focus. Compare two finishes or open the six-variation gallery, then select a combination to apply it. The component list includes both chassis finishes and 32 GB and 64 GB DDR5 kits. The 64 GB estimate uses the separately documented Canadian listing reference.

- [Self-hosting, owner access and deployment](docs/self-hosting.md)
- [Price collection and provider requirements](pricing/README.md)
- [Design references and attribution](docs/attribution.md)
- [MIT license](LICENSE)

Run locally with `python3 -m http.server 8000 --directory site`. Run checks with `node --test tests/*.test.mjs`.

