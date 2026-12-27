# Jai Hanuman Scrap Dealers on Wix Headless

The Home and What we buy pages are rendered by Wix using Astro. Edit the shared HTML, CSS, scripts and images in `../site/`. The layout converts the original HTML links to Wix paths and retains query strings and section links. The build copies only the public images, CSS and script to `.public/`.

The WhatsApp form validates the enquiry locally. The visitor reviews and sends the message in WhatsApp. There is no server-side form submission.

## Build and check

Use Node.js 24.22.1 or later, Chrome, and a Wix CLI session for the linked site. From this directory run the following commands on a fresh checkout.

```sh
npm ci
npm run env -- pull
npm run build
npm run test:server
```

Run `npm test` in a second terminal in this directory. The tests use local port 4640. They check the desktop and mobile pages, both menus, footer, material selection, and the redirects from `../src/public/legacyRoutes.js`. The test intercepts the WhatsApp draft locally. Stop the test server when finished.

## Release

Check the site ID in `wix.config.json` before releasing. While a migration is active, it points to the separate preview. After Wix finalizes migration it points to the original business site. Build and release from this directory.

```sh
npm run build
npm run release
```

The GitHub Pages workflow updates only the former embed. Production updates to Wix Headless require the Wix build and release.

Keep `.env.local` out of Git. Wix supplies the project environment with `npm run env -- pull`.
