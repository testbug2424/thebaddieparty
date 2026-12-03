# invcard — The Baddie Files · Feral Affair

Online version of the Feral Affair birthday invitation card. Static site — plain HTML/CSS/JS, no build step.

| Page | What it does |
|---|---|
| `index.html` | Cover. Passcode gate (`UNTAMED` by default). Point the card's QR code here. |
| `invite.html` | The invitation: letter, event details, Baddies of the Month, RSVP + meal choice. |

## Edit the event
Everything changeable is in [`js/config.js`](js/config.js): passcode, date/time/venue, RSVP deadline, meal options, the six baddies (names, titles, optional photo URLs), `surpriseMode` (scratch-off baddie cards), `testMode`, `song` (the anthem, see below).

## Music
The anthem starts when a guest taps **UNLOCK** (phones only allow sound after a tap) and keeps playing while they read: the invitation opens on top of the cover page instead of loading a new page. A round button turns it off and on.
- It plays the full song from `assets/maneater.mp3` (`song.audioUrl`) once; the sound button plays it again (`song.loop: true` repeats it instead). The file only downloads once a guest taps UNLOCK. If it can't load, Apple's official 30-second preview of `song.title` by `song.artist` takes over.
- The repo is public, so anyone can download that MP3, and a copyright complaint can get GitHub to take the repo (and the invitation) down. To drop it: delete the file and set `audioUrl: ''` (the Apple preview takes over). It stays in the git history unless the history is rewritten.

## Before you share the link
1. **Deploy the RSVP script** (RSVPs go to the Google Sheet; `whatsappNumber` is only the fallback when the sheet can't be reached) — see [`docs/rsvp-google-sheet.md`](docs/rsvp-google-sheet.md) and paste the `/exec` URL into `rsvpEndpoint`. Without it, answers never leave the guest's phone.
2. Set `testMode: false`.
3. Set `mapsUrl` to the venue's Google Maps share link (Maps → Share → Copy link). Until then the OPEN MAPS button stays hidden.

## Run locally
```bash
python3 -m http.server 8080
```
Open http://localhost:8080.

## Deploy (GitHub Pages)
Settings → Pages → Source: *Deploy from a branch* → `main` / root. Live URL: https://testbug2424.github.io/invcard/ — generate the QR code from that. No custom domain (no `CNAME` file); `404.html` redirects to `/invcard/`, so if you add a domain later, change that path to `/`.

## Security note
The passcode is checked in the browser. Anyone who reads the page source can bypass it. It keeps out casual visitors, nothing more — don't put anything genuinely private on these pages.
