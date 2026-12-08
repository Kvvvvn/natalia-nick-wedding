# Natalia & Nick · Wedding 9.23.27

The wedding website, published with GitHub Pages from the `main` branch.

Guests enter their email and the event password from the save the date.
Everything past the sign-in screen is locked with that password, so nothing
in this repo shows the wedding details, the password or anyone's contact info.

Each sign-in attempt (email, and the password that was typed) is recorded in the
Wix form **Guest sign-ins**: Wix dashboard > Forms > Guest sign-ins > Submissions.

## Files

- `index.html` is the site: the sign-in screen plus the locked content.
- `source.enc.json` is the editable source, locked with the same password.
- `tools/build.mjs` unlocks the source for editing and rebuilds the page.

## Editing

```
PASSWORD=<event password> node tools/build.mjs restore   # unlock into src/
# edit files in src/
PASSWORD=<event password> node tools/build.mjs           # rebuild index.html and source.enc.json
```

`src/` is never committed.
