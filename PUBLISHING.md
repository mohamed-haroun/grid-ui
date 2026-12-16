# Publishing GridUI to npm

Two packages, both MIT, both prepared and verified with `npm pack` +
clean-install trials. **Do not publish until the current page/sidebar
fixes are finished and verified** (Mohamed's instruction, 2026-12-16).

| Package | What it is | Users run |
| --- | --- | --- |
| `gridui` | React CLI (zero runtime dependencies) + block source + registry | `npx gridui init` / `npx gridui add resource-table` |
| `gridui-vue` | Vue 3 library build + types + `styles.css` | `npm i gridui-vue` |

Name check (2026-12-16, `npm view`): `gridui` and `gridui-vue` both
returned 404 (free). `grid-ui` is taken by an unrelated package, and npm
sometimes rejects a new name as too similar to an existing one
(`gridui` vs `grid-ui`). If that happens at publish time, fallbacks in
order: `@mohamed-haroun/gridui` (needs that npm username) or
`gridui-cli` (also free at check time; users then run
`npx -p gridui-cli gridui init`, or install it and use the `gridui`
binary). Renaming is a one-line `name` change in `package.json` plus
the README command — the binary stays `gridui` either way.

## What Mohamed must do once (account side)

Publishing needs Mohamed's own npm account — nobody else can create it
or hold its credentials:

1. Create the account at https://www.npmjs.com/signup (username
   `mohamed-haroun` if available keeps the scoped fallback open).
2. Verify the email, then enable two-factor authentication
   (Account → Two-Factor Authentication). npm requires 2FA or a
   granular access token to publish.
3. Log in on the publishing machine: `npm login` (browser flow; enter
   the one-time code from the authenticator app when asked). Never
   paste the password or a one-time code into chat or a file.

## Publish (after fixes are verified)

```bash
cd grid-ui
npm test && npm run build          # React green
npm run test:vue                   # Vue green
npm publish                        # gridui — prepublishOnly re-runs tests + registry check; enter OTP
cd vue
npm publish                        # gridui-vue — prepublishOnly re-runs tests + library build; enter OTP
```

Then verify from a clean folder, exactly like a user:

```bash
mkdir /tmp/check && cd /tmp/check && npm init -y
npx gridui --version && npx gridui init && npx gridui add resource-table
npm i vue gridui-vue && node -e "import('gridui-vue').then(m => console.log(Object.keys(m).length))"
```

And remove the "first npm release pending" notes from `README.md` and
`vue/README.md`.

## After the first release

- Version bumps: `npm version patch|minor` in root and `vue/` together,
  keep both packages on the same version, update the changelog, tag
  `v<version>` on GitHub, attach the two `npm pack` tarballs to the
  GitHub release so people can also download without npm.
- Provenance: once GitHub Actions billing is resolved, publish from CI
  with `npm publish --provenance` (needs `id-token: write`).
- JSR / GitHub Packages mirrors are optional later; npm is the primary
  channel people already use with `npx`.
