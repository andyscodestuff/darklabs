# Darklabs cloud: crew login, cloud projects, collabs

**Status (2026-12-31):** login, sharing, invites, the clean-up and the export reminder are built. Live editing is not.

## Goal

A small crew logs in with Discord, shares projects through the cloud and later edits together live. It stays free. Everyone else keeps using Darklabs as today, without a login.

Out of scope: chat, calls (the crew is on Discord), public sign-up, payments, phones.

## Decisions

- **Login:** Discord only. No passwords, no emails.
- **Who gets in:** members of our Discord server with one role. Our Discord bot checks it at login and again once a day, so taking the role away ends the access within a day.
- **The bot** has no server of its own. The backend uses its token to check roles and to post the reminders, so it shows as offline in Discord.
- **What we store about a person:** Discord id and username, nothing else from Discord. The id is needed for the role check, the pings, and because usernames can change.
- **Backend:** a Pages Function with D1 (database) and R2 (files). A tiny Worker starts the daily clean-up. Another one comes later for a Durable Object per live project, which Pages cannot do either.
- **Same address:** the function answers `/api/*` on the site itself, so the login cookie works without cross-site tricks.
- **Local first:** projects are still saved in the browser, and the app works without the cloud.
- **Only shared projects go to the cloud.** Solo projects stay in the browser, bundles are their backup.
- **Unused shared projects are deleted** 30 days after the last edit, with a prompt to export after 14 days.

## How it fits together

```
darklabs.pages.dev
  /            the app, as today
  /api/*       Pages Function: login, projects, files
                 D1   users, sessions, projects, members, versions, samples
                 R2   projects/<id>/<version>.od, covers, samples/<id>
                 Durable Object   one live room per project (stage 3)
```

- The code lives in `packages/server/cloud`. `scripts/pages.mjs` puts the bundled function next to the site, so it deploys with it.
- `_routes.json` limits the Function to `/api/*`. The app's own files do not use up the free requests.
- The Discord secret and the bot token are stored in Cloudflare only.

## Database

| Table | Holds |
|---|---|
| `users` | Discord id, username, last role check |
| `sessions` | hash of the cookie, user, end date |
| `projects` | id (the same as in the browser), current version |
| `members` | project, user, when they joined. The first one owns the project, so it passes on by itself |
| `versions` | project, number, file, size, name and notes, when and by whom it was saved |
| `assets` | samples, soundfonts, plugins and covers: id, kind, size, finished upload or not |
| `version_assets` | which version uses which asset |
| `invites` | project, its one code, end date |
| `editors` | which tab edits a project, last sign of life |

## Stage 1: login and sharing

1. **Log in with Discord** on the home screen, in a separate window. An open project stays open. The SoundCloud login in `CloudAuthManager` already works this way (window plus `BroadcastChannel`), but here the backend does the exchange and sets an `HttpOnly` cookie.
2. Login asks Discord only for the identity (`identify`). The bot looks up the role, and anyone without it is turned away.
3. **Share** uploads the samples R2 does not have yet, then the project, then records the new version. From then on **Save** updates the cloud too. A failed upload never leaves a half-saved project.
4. The home screen gets a **Shared** tab next to Projects. Opening one downloads the project and the files this browser does not have yet, then opens the local copy.
5. The last 10 saves are kept, plus the last save of each day for the past week. Each can be opened as a copy.

Imported samples are named after their content, so the same beat in five projects is stored once.

6. A save names the version it builds on. If somebody saved in between, the app asks, and opening a newer version keeps unshared local changes as a copy.

**Done when:** a shared project opens on another computer with the same sound, a solo project never leaves the browser, and someone without the role gets nothing.

## Stage 2: invites

1. **Invite** makes a link that lets people edit. To let others only listen, export the song. Each project has one link. It works for 7 days after it was last asked for, for everybody who gets it, and can be reset.
2. Whoever opens it logs in, needs the role, and then has the project in their **Shared** tab. A leaked link is useless without the role. The code sits behind the `#`, so opening it reaches no server log. The login happens in the same tab and leads back to the invite.
3. **Members** lists who is in. The owner can remove people, which resets the link too.
4. One browser tab edits at a time. Others see "<name> is editing" and can listen, with saves staying in their browser, or make a local copy, which takes no cloud storage. It frees up when the tab closes, or after 3 minutes without a sign of life. Somebody who touches nothing for 2 minutes gets their changes saved, after 5 minutes the project is free. Playback and recording count as being there. The same person can move to another tab.

**Done when:** two people pass a project back and forth without losing an edit, even if one of them goes offline halfway.

## Clean-up of unused shared projects

| Days since the last edit | What happens |
|---|---|
| 14 | everyone in the project gets a prompt: **Export**, or **Keep** |
| 30 | the project is deleted from the cloud |

Any saved edit starts the count again. `GET /api/clean-up` does the check, at most once a day, whoever calls it. A tiny Worker (`packages/server/cloud/worker/clean-up.js`) calls it every day, because Pages has no timer. Nothing is deleted without the ping of day 27, at least 3 days before, so a job or bot that is down only delays the clean-up.

So nobody loses a song:

- **Keep** starts the count again without an edit.
- The prompt only reaches people who open Darklabs, so the bot also pings everyone in the project in a Discord channel on day 14 and day 27.
- Everyone who opens a shared project keeps a copy in their browser, so the cloud copy is never the only one.
- A deleted project can be restored for 7 more days.

## Export reminder for solo projects

Solo projects have no cloud copy, so saving one reminds the user to export a bundle. It needs no backend and can be built before stage 1.

- A small message after the save with an **Export** button. It never blocks the save.
- Shown on the first save of a project, then on a save at most once a week. An export starts the week again.
- Shared projects do not show it.

## Stage 3: live editing

1. The hidden live rooms come back, joined through the project instead of a room name. `YSync` and its conflict handling stay as they are.
2. A Durable Object replaces `packages/server/yjs-server`. It checks the cookie and the member's rights, and it stores the room, so it survives when everyone leaves.
3. New recordings are uploaded to R2 and the others load them from there. The direct transfer between browsers and openDAW's servers are not used.
4. Names come from the Discord account, everyone picks a color. Chat, calls and the room statistics are left out.
5. Listeners are read-only on the server, not only in the app.
6. The room saves a normal version every few minutes and when the last person leaves.

**Done when:** two browsers edit and record in one project, both close, and it reopens with everything in it.

## Free limits

| Limit | Free | Our use |
|---|---|---|
| R2 storage | 10 GB | uploads stop at 9 GB |
| Worker requests | 100,000 a day | far below for a small crew |
| One upload | 100 MB | larger samples are sent in parts |
| D1 | 500 MB per database | only names and lists |

R2 charges beyond 10 GB, the other limits only refuse. A test import with 29 recordings (7.4 minutes of audio) takes about 127 MB, because samples are stored as 32 bit float WAV. 9 GB holds about 70 such projects, and only shared ones count. A stereo recording passes 100 MB after about 4 minutes 20 seconds, so sending in parts is needed from the start.

Deleting a project removes the samples no other version uses, one day later. If space gets tight, lossless compression comes next.

## Later: tighter storage rules

Agreed on 2027-01-01, not built yet. None of it is needed for a small crew, all of it before Darklabs opens to others.

1. Unfinished uploads are cleaned up, one at a time per file.
2. At most 3 GB per person, next to the 9 GB for everybody.
3. At most 500 MB per file instead of 2 GB, about 20 minutes of stereo audio as we store it.
4. Stricter checks on which stored files a project may use.

## Privacy page

It says today that there are no accounts and that we never receive any music. That has to change together with stage 1: what is stored, where, and a **Delete my account** button that removes it.

## Setup by the owner

1. Discord: create an app with a bot in the developer portal, add the login address of the site, invite the bot to the server, note the ids of the server, the role and the reminder channel.
2. Cloudflare: turn on R2, create one bucket and one database.
3. Cloudflare: bind the database to the Pages project as `DB` and store `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_BOT_TOKEN`, `DISCORD_SERVER_ID` and `DISCORD_ROLE_ID` there. `/api/health` lists what is missing.
4. Cloudflare: store the id of the reminder channel as `DISCORD_CHANNEL_ID`, deploy again, and open `/api/clean-up` once. The bot says hello in the channel.
5. Cloudflare: create a Worker with the code of `packages/server/cloud/worker/clean-up.js` and a cron trigger, once a day.

## Open points to check first

- The site is deployed from the `cloudflare` branch. A test Function has to show that Pages runs it from there.
- The site is sent with `Cross-Origin-Embedder-Policy: require-corp`. The login window has to work with it.
- Projects with own soundfonts need those uploaded like samples.

## Order of work

Each step is its own small change and leaves the app working:

1. Test Function on `/api/health`
2. Database and Discord login
3. Upload and download, with the 9 GB stop
4. Share, Shared tab, versions, privacy page
5. Invites and reservations
6. Clean-up with the prompt
7. Room server, then live editing in the app
