> [!WARNING]
> To update the Firefox extension, remove the existing extension and download and install it again from the [latest release](https://github.com/UnRenardQuiDab/42intraExtension/releases/latest).

# 42 Intra Tools

A standalone browser extension that enhances supported 42 Intra pages. No separate extension account or OAuth login is required; sign in to Intra in your browser to access authenticated website data.

- Preview profile pictures.
- Look for evaluation slots within a selected time range. Slot detection sends notifications and does **not** book evaluations; enable browser notifications for the extension.

## Download

- [Chrome Web Store](https://chromewebstore.google.com/detail/42-intratools/hmffgknhokibmhbfhmfgfknpcjgeclgo)
- [Firefox releases](https://github.com/UnRenardQuiDab/42intraExtension/releases)

## Build and install

Use Node.js 24 and npm from the repository root:

```sh
npm ci
npm run build:chrome
# or
npm run build:firefox
```

Each build replaces `dist/` with the selected browser's extension. In Chrome, open `chrome://extensions/`, enable Developer mode, select **Load unpacked**, and choose `dist/`. In Firefox, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `dist/manifest.json`.

`npm run sources` creates a source archive without deleting local files.

## Firefox releases and updates

Signed Firefox XPI files are distributed through GitHub Releases. The extension's update metadata is published as the root `updates.json` on the main branch. Before a release, verify the add-on ID against the published signed XPI, update both manifests and metadata consistently, and add an update entry only after its signed XPI exists in a release.

Existing Firefox installations continue to use the old update URL until they receive a migration release. If that URL cannot serve one, users must install the new signed XPI manually.

## License

MIT
