# Natalia & Nick · Wedding 9.23.27

The wedding website, published with GitHub Pages from the `main` branch.

Guests enter their email and the event password from the save the date.
Everything past the sign-in screen is locked with that password, so nothing
in this repo shows the wedding details, the password or anyone's contact info.

Each sign-in attempt (email, the password that was typed, and whether it was right)
is recorded in the Supabase project **natalia-nick-wedding**, table `sign_ins`.
The view `guest_summary` lists each guest who got in with their first and last visit.
The key in the page can only add sign-ins; it can never read them.

Photos live in that project's public storage bucket `site`.
`.github/workflows/keep-db-awake.yml` pings the database twice a week so the free
project never pauses.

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

## RSVPs

Guests RSVP right on the site (step by step, same flow as the Kevin & Nat site). Answers go to the `rsvps` table in Supabase, one row per email.

- Questions: name, email, accept/decline, +1 name, number of kids, yacht day (day 2) and whether they're OK paying $100 per person, dietary needs, a song, a note.
- Right after sending, a guest can change their answers in the same visit.
- Coming back later with the same email, they get a 6 digit code by email to unlock and change their RSVP. This needs the SMTP settings below.
- The page can add or change RSVPs but can never read the list. See it in the Supabase dashboard: Table Editor → `rsvps`, or the `rsvp_totals` view for headcounts (yes, no, adults, kids, yacht day).

### Email codes (one time setup)

1. Make a Gmail for the wedding, turn on 2-Step Verification, then create an App Password.
2. Supabase dashboard → project natalia-nick-wedding → Authentication → SMTP Settings: host `smtp.gmail.com`, port `465`, username = the Gmail, password = the app password, sender name `Natalia & Nick`.
3. Authentication → Email Templates: in both **Magic Link** and **Confirm signup**, put the code in the email with `{{ .Token }}`, and save each one.
