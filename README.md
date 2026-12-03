# Hexa Quest: phone edition

A small CTF (capture the flag) contest site. One person per team scans a QR code and registers the team, teams solve 9 levels, and type flags like `hexa{letters}`.
This copy is the **phone edition**: every level can be solved on a phone, because the students playing it have no laptop.

Built with Next.js 16 (App Router), React 19, Tailwind 4 and Postgres. Use `bun`, not npm.

## Run it locally

1. Install Postgres (Postgres.app on a Mac) and create a database.
2. Copy `.env.example` to `.env.local` and fill in every value. The organizer sends the real values separately. They are never in the repo.
3. Run the following:
   ```bash
   bun install
   bun run db:migrate   # applies db/schema.sql, safe to re-run
   bun dev              # http://localhost:3000
   ```
4. Open `/bubblebee` (user `admin`, password from `ADMIN_PASSWORD`) and press **Start**. Levels stay hidden until the contest starts.
5. Register a test team at `/register`. To test on a real phone on the same Wi-Fi, use the laptop's IP, or tunnel with `ngrok http 3000`.

## Environment variables

| Name | What it is |
|---|---|
| `DATABASE_URL` | Postgres URL. Use the pooled URL in production (Neon) |
| `ADMIN_PASSWORD` | Basic-auth password for `/bubblebee`. The user is always `admin` |
| `SESSION_SECRET` | A random string of 32+ characters. It signs team cookies and seeds the Two Halves static. If you change it, both halves change |
| `FLAG_2` … `FLAG_8`, `FLAG_10`, `FLAG_11` | The full flag for each level, `hexa{letters}`. Checked case-insensitively. The `hexa` prefix of `FLAG_2` is the format shown to teams |
| `GEMINI_API_KEY` | For the Helpdesk bot (level 5) |
| `GEMINI_MODEL` | Optional. Default `gemini-2.5-flash` |
| `PUBLIC_URL` | Optional. The site URL printed in QR codes. Default: the host the page was opened on |

Some flags are baked into content outside the env, so changing the env alone breaks the level:
- **Level 2 (The Blob):** the image says `hexa{key}`, and the hint says the key is the Nilgiris. `FLAG_2` must match.
- **Level 6 (Logic Lock):** the answer comes from the puzzle itself: `hexa{daebc}`.
- **Level 10 (Mystoria):** the flag is in the description of an unlisted YouTube video (`lib/level10.ts`). `FLAG_10` must match it.

## The levels

Level ids are not consecutive. Ids 1 (Intranet, a Web level) and 9 (Time Travel, a git level) were removed for phones. Leave the other ids as they are, because the database stores solves by id.

| Id | Level | Category | Points | Content | How it is solved |
|---|---|---|---|---|---|
| 2 | The Blob | Crypto | 200 | `lib/level2.tsx` | Copy the base64 text, then decode it into an image online |
| 3 | Metadata | Forensics | 100 | `lib/level3.ts`, `lib/evidence.ts` | Upload the photo to an online EXIF viewer, then hex-decode the UserComment field |
| 4 | Chirpy | OSINT | 200 | `lib/level4.ts`, `app/social/*` | A fake social app. Work out the close-friends password from movie quotes |
| 5 | Helpdesk | Social Engineering | 300 | `lib/level5.ts`, `app/challenges/[id]/helpdesk.tsx` | Talk the Gemini bot into handing over the ticket code. The output filter blocks the flag, so ask for it in another form |
| 6 | Logic Lock | Misc | 300 | `app/challenges/[id]/challenge.tsx` (clues) | Seating puzzle. 5 wrong attempts allowed |
| 7 | Beep Boop | Crypto | 150 | `lib/level7.ts`, `morse-player.tsx` | A Morse code WAV (16-bit, 22 kHz) generated from the inner part of `FLAG_7`. The page plays it from an in-memory blob, and the URL supports byte ranges, so it plays on iPhone and Android |
| 8 | Two Halves | Crypto | 200 | `lib/level8.ts`, `app/challenges/[id]/stacker.tsx` | Two noise PNGs. Drag one onto the other in the in-page stacker to read the flag |
| 10 | Mystoria | Misc | 150 | `lib/level10.ts` | Tiny hidden text under the story. Hex of hex decodes to a YouTube link |
| 11 | On Location | OSINT | 200 | `challenge.tsx` (postcards) | Coordinates and film year give a movie. Take the first letters. 10 wrong attempts allowed |

Titles, points, descriptions and hints live in `lib/challenges.ts`. Each level's page body is a `case` in `app/challenges/[id]/challenge.tsx`.

## How the phone edition differs from the laptop contest

- **No fullscreen on phones.** On touch devices (`pointer: coarse`), `app/challenges/[id]/fullscreen.tsx` skips the fullscreen gate and exit counting. iPhone Safari has no page fullscreen API, and students need other apps mid-level. Laptops still get the gate, and 3 exits block a team.
- **Two Halves stacker.** Phones have no image editor, so the page has a drag-to-stack viewer. It snaps to an exact fit within 16 image pixels. The static is derived from `SESSION_SECRET` and the flag, so every server copy serves matching halves.
- **Copy buttons.** Copy and paste are blocked on challenge pages (`app/copy-guard.tsx`). Levels with long text have a Copy button: The Blob, Mystoria, and the On Location coordinates.
- Rules (`app/rules.tsx`) allow pen and paper.

## Registration, QR codes and memories

Nothing about the levels changed.

1. **Projector:** open `/bubblebee/screen` on the big screen. It shows one QR code to `/register`, plus the teams as they arrive (refreshes every 10 s).
2. **ONE person per team** scans it and registers: their name and email, the team name and password, and **their teammates' names only**. Teammates don't register. That phone is the team's playing device. The one-device-per-team rule is unchanged. Up to 6 people per team (`MAX_TEAM` in `lib/players.ts`).
3. The board (`/challenges`) has a **Your team** list. Until the contest is stopped, the team can add a forgotten name or remove a typo.
4. When the organizer presses **Stop contest**, the team's board shows a **memories QR code**. Every teammate scans it with their own phone (no login), **taps their name** and gets their own:
   - **Download memories (ZIP):** personal certificate card (1080×1350, sized for LinkedIn), team scorecard (every level with solve time), `linkedin-post.txt` and `README.txt`. The ZIP is built in the browser (`app/m/[key]/memories.tsx`, `fflate`).
   - **Copy LinkedIn post:** the standard NEXUS 2026 post, written in the first person with that person's team, teammates, place, points and favourite level (`lib/memories.ts` → `linkedInPost`). **Open LinkedIn** opens a new post with the text filled in. **Share my card** opens the phone's share sheet. **Save card image** downloads the PNG.
5. **Participants CSV:** `/bubblebee/participants.csv` lists team, name, email (the registrant's only) and role. The leaderboard also shows each team's players.

The event name, programme and organiser text for the cards and the post are constants at the top of `lib/memories.ts`. The data lives in table `players` and column `teams.memory_key` in `db/schema.sql`. Re-run `bun run db:migrate` to add them.

**Theme:** cyber/terminal look. The colours are the tokens at the top of `app/globals.css`, so every page follows them. The Chirpy pages keep their own look on purpose, because they imitate a separate social app inside level 4.

## Organizer pages

Everything is under `/bubblebee`, protected by basic auth in `proxy.ts`:
- `/bubblebee/screen` is the projector page with the registration QR code. `/bubblebee/participants.csv` downloads the team lists and registrant emails.
- `/bubblebee` has Start, Stop and Reset for the contest, the scoreboard, unblocking teams and resetting passwords.
- `/bubblebee/demo` is a practice level to show students how flags and hints work before the start.

## Other contest rules in code

- One device per team. Logging in elsewhere signs out the other device (`lib/session.ts`).
- The Helpdesk bot allows 60 messages per team.
- Team data lives in `teams`, `players` (names; email for the registrant) and `events` (solve, wrong, hint, chat, exit). See `db/schema.sql`. To add a column, append to that file. It is written to be re-run.

## Deploying

The project is set up for Vercel in the Singapore region (`vercel.json`). Set every env var in the Vercel project, point `DATABASE_URL` at a hosted Postgres such as Neon, and run `bun run db:migrate` against it once.

## For coding agents

- Read `AGENTS.md`: this Next.js version differs from older ones, and its docs are in `node_modules/next/dist/docs/`.
- Test every change in a phone-sized viewport (390×844, touch). That is the only device this contest runs on.
- Never commit `.env.local` or real flag values.
