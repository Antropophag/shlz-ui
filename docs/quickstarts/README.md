# Packed quickstarts

These are the files the browser CI job runs, not copies of test snippets. Use Node 22.12+ and npm, PHP CLI for the server-rendered example and Chromium for the automated check.

From the repository root, follow the [tarball preparation steps](../components/vue.md#consumer-setup) through the packing loop, keeping `out` in the same shell. Then run:

```sh
examples=$PWD/docs/quickstarts
core=$(mktemp -d)
cp "$examples"/index.html "$examples"/tabs.js "$examples"/index.php "$core"
(
  cd "$core" && npm init -y &&
  npm install "$out"/shlz-tokens-*.tgz "$out"/shlz-styles-*.tgz \
    "$out"/shlz-icons-*.tgz "$out"/shlz-behaviors-*.tgz &&
  php index.php > php.html && npx --yes vite@7
)
```

Open `/` for [HTML](index.html) and `/php.html` for the output of [PHP](index.php) at the URL Vite prints. PHP escapes server content into the same template; this snapshot does not test a PHP web server. Both use [tabs.js](tabs.js). Switch tabs, click Stop, then try switching again: the destroyed controllers no longer change panels. Neither consumer needs Vue. Stop Vite with Ctrl+C.

```sh
adapter=$(mktemp -d)
cp "$examples"/vue.html "$examples"/vue.js "$adapter"
(
  cd "$adapter" && npm init -y &&
  npm install vue@3.5.42 "$out"/*.tgz && npx --yes vite@7
)
```

Open [vue.html](vue.html) at `/vue.html`, increment the [Vue counter](vue.js), then click Stop to unmount it. As decided in [#173](https://github.com/Antropophag/shlz-ui/issues/173), `@shlz/vue` is private, not a fifth registry package. Use same-commit tarballs, its exact styles peer and Vue `>=3.5.0 <3.6.0`. Runtime here covers 3.5.42 only.

**CSS order:** import standalone `@shlz/styles/shlz.css` once before behavior or adapter setup, then any application overrides. It includes tokens; no separate token stylesheet is needed. Keep markup inside `.shlz-scope`.

The automated check uses `/usr/bin/php` (`/opt/homebrew/bin/php` on macOS); export `PHP_BINARY` with the absolute CLI path for other installations. After the repository build, run `npx playwright install chromium` and `node tools/vue-package-smoke.mjs` to reproduce CI's packed examples, including a rejected invalid import in a temporary copy. `npm run test:packages` separately checks core exports and API compatibility. It does not execute browser examples.
