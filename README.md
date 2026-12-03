# Static browser server

A simple service worker used for the static template in sandpack, allowing users to develop websites like they would locally in the browser.

# Docker Build

Build docker image using the follow build command

```
docker buildx build --platform linux/amd64 -t static-browser-server:0.1.0 .
```

Run the docker image as follows
```
docker run --rm -p 8080:80 static-browser-server:0.1.0
```

Test by visiting the following address, you should see some HTML.
```
curl http://localhost:8080
```

In production you need to put this service behind a wildcard DNS record so dynamic URLs can be generated, that is beyond the scope of this doc. To run it on a single host without wildcards, see [Serving previews without wildcard DNS](#serving-previews-without-wildcard-dns).

# Serving previews without wildcard DNS

By default every preview gets its own subdomain. With the base URL `https://preview.example.com`, a preview is served at `https://<id>-preview.example.com/`, which needs a wildcard DNS record and a wildcard TLS certificate.

If the base URL contains `{id}`, the id goes there instead, so all previews can share one host:

```ts
new PreviewController({
  baseUrl: "https://preview.example.com/{id}/",
  getFileContent,
});
```

A preview is then served at `https://preview.example.com/<id>/`, and its service worker handles only that path. The server serves the files in `out/preview` as they are and needs no rewrite rules. Sandpack passes the `bundlerURL` of the static template on as `baseUrl`, so the same URL works there.

Compared with subdomains, this mode has two trade-offs:

- All previews share one origin. A preview can reach other previews that are open in the same browser at the same time, and they share storage such as `localStorage`. Use this mode only when the previews one user sees don't need to be isolated from each other.
- Navigating to a root-relative URL, for example following a link to `/`, leaves the preview's path, so the server answers instead of the preview. Subresources are not affected: a preview's stylesheets, scripts, images and `fetch` requests go through its worker, so `/styles.css` is served from the preview's files.

# Tests

```
pnpm test
```

This builds the package and runs the browser tests in Chromium. Run `npx playwright install chromium` once before the first run.
