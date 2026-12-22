# Contact bot: project guide

For AI agents (and humans) changing **this bot**. It covers what the bot does,
which module owns what, and where to make common changes. Platform and SDK rules
are in [AGENTS.md](../AGENTS.md) and [tgcloud-sdk.md](tgcloud-sdk.md).

If you change behavior, module boundaries or button formats, update this file too.

## What the bot does

People write to the bot, and one admin receives their messages and answers
through the bot. The user sees only the bot, never the admin's account.

**User side**
- Any non-command message is sent to the admin, and the user's message gets a 👍
  reaction once it has been delivered.
- Commands, except `/start` (welcome message), are silently ignored.
- Banned users are silently ignored.

**Admin side**
- Each user message arrives with a signature (`👤 <first name>`, plus
  `(Source: …)` if the user forwarded it) and two buttons: **Answer** and **🚫 Ban**.
- **Answer** turns on answer mode: the admin's next text or photo goes to that
  user, then the mode ends. **Cancel** leaves the mode. Pressing Answer under
  another message switches to that user.
- **Ban** bans the user. `/unban <user id>` lifts the ban.

There is no Mini App, endpoint, background task or schedule yet.

## First-time setup

1. `npm install`
2. Create a bot with [@BotFather](https://t.me/BotFather). In its Mini App, open the
   bot → Settings → Serverless, activate it, then copy the token from CLI Access →
   Access Token.
3. Set `ADMIN_ID` in `tgcloud/lib/config.js` to the new admin's numeric Telegram
   user id. **The repository contains the original author's id: if it is not
   replaced, all messages go to them.**
4. `npx tgcloud login` links the project to the bot. It asks for the CLI access
   token (not the regular bot token), which the user should enter themselves.
5. `npx tgcloud push` deploys the code.
6. `npx tgcloud migrate` creates the `users` table. Without it, every user
   message fails at the ban check.
7. The admin opens the bot and presses Start. Bots cannot write first.

## Structure

```
tgcloud/
├── schema.js              the users table
├── handlers/              entry points: Telegram updates, routing only
│   ├── message.js
│   └── callback_query.js
└── lib/
    ├── config.js          ADMIN_ID
    ├── features/          what the bot can do
    │   ├── admin.js
    │   ├── answer/        a large feature, split into modules
    │   │   ├── index.js   the scenario; the only file imported from outside
    │   │   ├── buttons.js
    │   │   ├── prompt.js
    │   │   ├── send.js
    │   │   └── state.js
    │   ├── ban.js
    │   └── forward.js
    └── utils/             helpers used by features and handlers
        ├── delivered.js
        ├── signature.js
        └── users.js
```

Where new code goes:
- **`handlers/`** decides who should process an update and calls a feature.
  File names must be Telegram update types.
- **`lib/features/`** holds the bot's capabilities, each in one place:
  - A small feature is a single file, `features/<name>.js`, with its whole
    scenario: buttons, state, messages and sending.
  - A large feature that needs a lot of code gets its own folder,
    `features/<name>/`, split into small modules by responsibility (for example
    `index.js`, `buttons.js`, `state.js`, `send.js`), with its helpers next to them.
    `index.js` exports what the rest of the bot uses; code outside the folder
    imports only `features/<name>/index.js` (write the full path).
  - When a single-file feature outgrows its file, turn it into a folder. Do not
    scatter its parts across `features/` or `utils/`.
- **`lib/utils/`** holds standalone helpers that are not a scenario by themselves
  and are not specific to one large feature.
- Imports go `handlers → features → utils`. Utils must not import features.

## Modules

| Module | Responsibility | Exports |
|---|---|---|
| `handlers/message.js` | Admin's message → `handleAdminMessage`. User's message → skip commands and banned users, forward, react. | default |
| `handlers/callback_query.js` | Routes button presses by `callback_data`; ignores anyone but the admin. Sends the "banned" confirmation. | default |
| `lib/config.js` | The admin's id, also used as the admin's chat id. | `ADMIN_ID` |
| `lib/features/admin.js` | The admin's messages: runs commands (`/unban`), passes the rest to `answer/index.js`. | `handleAdminMessage` |
| `lib/features/answer/index.js` | The answer scenario: start, send, cancel. The feature's public module. | `startAnswer`, `cancelAnswer`, `handleAnswerMessage`; re-exports `answerButton`, `parseAnswerData`, `CANCEL_DATA` |
| `lib/features/answer/buttons.js` | Answer and Cancel buttons and their `callback_data`. | `answerButton`, `cancelButton`, `parseAnswerData`, `CANCEL_DATA` |
| `lib/features/answer/state.js` | Answer mode state in `kv`. | `getState`, `setState`, `clearState` |
| `lib/features/answer/prompt.js` | The "Write your answer" message: sending and closing it. | `openPrompt`, `closePrompt` |
| `lib/features/answer/send.js` | Which messages can be an answer, and sending them to the user. | `canBeAnswer`, `sendAnswer` |
| `lib/features/ban.js` | Ban button and banning (looks up the name with `getChat`). | `banButton`, `parseBanData`, `ban` |
| `lib/features/forward.js` | Sends a user's message to the admin with signature and buttons. | `forwardToAdmin` |
| `lib/utils/signature.js` | Builds the signature and appends it to text, shifting entity offsets. | `buildSignature`, `appendSignature` |
| `lib/utils/delivered.js` | The 👍 reaction. | `markDelivered` |
| `lib/utils/users.js` | All queries to the `users` table. | `isBanned`, `banUser`, `unbanUser` |

## Data

**Table `users`** (`schema.js`) currently serves only bans. A row is created when
someone is banned, **not** when they first write, so it is not a list of all
users. `messages_count` is declared but nothing writes to it.

**`kv` key `answer:<admin id>`** holds `{ userId, promptId }` while answer mode is
on. `promptId` is the "Write your answer" message. It expires after 24 hours.

**`callback_data` formats** (Telegram's limit is 64 bytes):

| Value | Button | Handled by |
|---|---|---|
| `answer:<user id>` | Answer | `startAnswer` |
| `answer_cancel` | Cancel | `cancelAnswer` |
| `ban:<user id>` | 🚫 Ban | `onBan` in `callback_query.js` |

Buttons already sent to the admin keep their old `callback_data`, so changing a
format breaks them.

## Common changes

| Goal | Where |
|---|---|
| Change the admin | `ADMIN_ID` in `lib/config.js` |
| Change or translate texts | String literals in `features/` (including `features/answer/`), `utils/signature.js` and `onBan` in `handlers/callback_query.js`. There is no shared texts file. |
| Add a welcome for `/start` | `handlers/message.js`, before the line that skips users' commands |
| Add an admin command | `handleAdminCommand` in `features/admin.js`; it currently returns early for anything but `/unban` |
| Change the signature | `buildSignature` in `utils/signature.js`; entity offsets are in UTF-16 units |
| Change or remove the 👍 | `utils/delivered.js`, or its call in `handlers/message.js` |
| Allow other answer types (video, voice…) | `canBeAnswer` in `features/answer/send.js`, plus the texts in `answer/index.js` and `answer/prompt.js` that say "text or image". `sendAnswer` already copies anything that is not text. |
| Change how a message type is forwarded | `forwardToAdmin` in `features/forward.js` |
| Add a button under forwarded messages | A `xxxButton` / `parseXxxData` pair in its feature module, the keyboard in `forward.js`, a branch in `callback_query.js` |
| Record every user or count messages | A function in `utils/users.js`, called from `handlers/message.js` |

**Several admins** is a larger change. `ADMIN_ID` is compared in both handlers and
is the destination in `forward.js`. Answer mode is already stored per admin, but
each admin would get their own copy of a message, and nothing tells them that
another admin has already answered.

## Current limitations

- Chat type is not checked. The bot is meant for private chats; in a group it
  would forward the messages it sees there.
- The signature counts toward Telegram's length limits, so a message close to the
  limit can fail to reach the admin. The user then gets no 👍 and no error text.
- Each item of an album arrives as a separate message with its own buttons.
- Edits a user makes after sending are not passed on.

## Checking changes

There are no automated tests. `npx tgcloud status` and `npx tgcloud diff` show
local changes without contacting the cloud.

`npx tgcloud run <module>` runs local code **in the cloud against the real bot**:
messages are really sent and data is really changed. Ask the user before using it,
and before `push` or `migrate`.

After deploying, check by hand from a second account: send a text, a photo and a
sticker; answer with text and with a photo; cancel an answer; ban and `/unban`.
