# Spy bot: project guide

For AI agents (and humans) changing **this bot**. It covers what the bot does,
which module owns what, and where to make common changes. Platform and SDK rules
are in [AGENTS.md](../AGENTS.md) and [tgcloud-sdk.md](tgcloud-sdk.md).

If you change behavior, module boundaries or the database, update this file too.

## What the bot does

A user connects the bot to their Telegram account (Settings → Chat Automation).
The bot saves the messages other people send them in private chats and notifies
the user when one is edited or deleted.

In the code, the **owner** is the user who connected the bot.

**What is saved**
- Text, photos, videos, voice messages, video messages (`video_note`) and
  stickers. Photos, videos and voice messages can have a caption.
- Only messages from the other person. The owner's own messages and messages
  from bots are ignored.
- Everything is kept without a time limit, including deleted messages.
- Self-destructing media is deliberately not supported: Telegram's API terms
  forbid keeping it from disappearing.

**Message edited** (text, caption or the media itself)

```
✏️ Message edited
after 2 min

Chat with: Maria

Before:
<quote>Old message</quote>

Now:
<quote>New message</quote>
```

- Caption changed: the media follows as a reply to the notification.
- Media replaced: the quotes also name its kind (`🖼 Photo`), and both files
  follow as replies, captioned "Before" and "Now".

**Message deleted**

```
🗑 Deleted message after 9 sec

Message from Alina was deleted in chat with Alina:

<quote>I think like you</quote>
```

- Each deleted message gets its own notification.
- For media, the quote names its kind, and the file follows as a reply.

Names link to the dialog. "after" is counted from when the message was sent.

There is no Mini App, endpoint, background task or schedule. Notifications are
sent directly from the handlers; keep it that way unless asked otherwise.

## First-time setup

1. `npm install`
2. Create a bot with [@BotFather](https://t.me/BotFather). In its Mini App, open the
   bot → Settings → Serverless, activate it, then copy the token from CLI Access →
   Access Token.
3. In the bot's settings in @BotFather, allow connecting it to user accounts (the
   option mentions Business or Secretary). `getMe` then returns
   `can_connect_to_business: true`.
4. Replace `@logsy_bot` in `WELCOME` (`tgcloud/handlers/message.js`) with the new
   bot's username.
5. `npx tgcloud login` links the project to the bot. It asks for the CLI access
   token (not the regular bot token), which the user should enter themselves.
6. `npx tgcloud push` deploys the code.
7. `npx tgcloud migrate` creates the tables. Without them every handler fails.
8. Open the bot, press Start, then add it in Settings → Chat Automation. It
   answers "✅ Connected."

## Structure

```
tgcloud/
├── schema.js                          the users and messages tables
├── handlers/                          entry points: Telegram updates
│   ├── message.js                     /start in the chat with the bot
│   ├── business_connection.js         bot connected or disconnected
│   ├── business_message.js            new message in an owner's chat
│   ├── edited_business_message.js     message edited
│   └── deleted_business_messages.js   messages deleted
└── lib/
    ├── users.js                       queries to `users`
    ├── messages.js                    queries to `messages`
    ├── content.js                     what a message contains
    ├── notifications.js               notification templates and sending
    └── format.js                      text formatting helpers
```

Where new code goes:
- **`handlers/`** decides whether to process an update and calls `lib/`. File
  names must be Telegram update types.
- **Database queries** go only to `lib/users.js` and `lib/messages.js`.
- **Texts and templates of notifications** go to `lib/notifications.js`.
- **`lib/format.js`** and **`lib/content.js`** are pure functions: no database and
  no Bot API calls.

## Modules

| Module | Responsibility | Exports |
|---|---|---|
| `handlers/message.js` | `/start`: saves the user, sends the welcome. Ignores everything else. | default |
| `handlers/business_connection.js` | Saves the connection (also creates the user if they never pressed Start) and confirms it. | default |
| `handlers/business_message.js` | Saves a supported message from the other person. | default |
| `handlers/edited_business_message.js` | Saves the new version, notifies if the content changed. | default |
| `handlers/deleted_business_messages.js` | Marks messages as deleted and notifies about each one. | default |
| `lib/users.js` | Saving users and connections; finding the owner by connection id. | `saveUser`, `saveConnection`, `getOwnerId` |
| `lib/messages.js` | Saving, replacing and marking messages as deleted. | `saveMessage`, `replaceMessage`, `deleteMessages` |
| `lib/content.js` | Supported media types, text or caption, comparing two versions. | `getMedia`, `getText`, `isSupported`, `isSameContent` |
| `lib/notifications.js` | Both templates and sending them with media. | `notifyEdited`, `notifyDeleted` |
| `lib/format.js` | Text with entities: joining, bold, quote, truncation, links, "2 hours". | `join`, `bold`, `quote`, `truncate`, `userLink`, `duration` |

## Data

**Table `users`**: everyone who pressed Start or connected the bot.
- `connectionId` is `null` until the user connects the bot. `/start` does not
  reset an existing connection.
- `isConnected` follows the connection updates. Nothing reads it yet.
- If a connection id is not in the table, `getOwnerId` asks Telegram
  (`getBusinessConnection`) and saves the answer.

**Table `messages`**: one row per message, unique by `ownerId` + `chatId` +
`messageId`.
- `ownerId` is `users.tgId`, not `users.id`. **Always filter by it**: chat and
  message ids can repeat between owners, and a query without it can show one
  user's messages to another.
- `payload` is the Bot API `Message` without `reply_to_message`. An edit replaces
  it, so older versions are not kept.
- `deletedAt` is set on deletion; the row stays.
- Files are not downloaded. Media is resent by the `file_id` in `payload`.

The tables hold private messages, including from people who do not use the bot.
Do not print their contents to logs or while debugging, and ask before deleting
rows.

The original bot's database also has things missing from `schema.js`: the table
`edits` (an earlier version of this bot) and the columns `users.messages_count`
and `users.is_banned` (contactbot, which used the same bot before). `migrate`
reports them as "not in schema". The author chose to keep `edits`; do not drop it
without asking.

## Common changes

| Goal | Where |
|---|---|
| Change the welcome | `WELCOME` in `handlers/message.js`. It is HTML, so escape `<`, `>` and `&`. |
| Change a notification | `notifyEdited` or `notifyDeleted` in `lib/notifications.js` |
| Support another media type (GIF, file, audio) | Add it to `MEDIA` in `lib/content.js`. Put `animation` before `document`: Telegram fills both for a GIF. |
| Track the owner's own messages | The `ownerId` checks in `business_message.js` and `edited_business_message.js` |
| Change how time is shown | `duration` in `lib/format.js` |
| Add a command | `handlers/message.js`, which currently returns early for anything but `/start` |
| Keep every version of a message | `replaceMessage` in `lib/messages.js`, plus a table for old versions |

Formatting uses entities, not `parse_mode`, so the original formatting of a
message is kept. Entity offsets are in UTF-16 units, the same as JS `length`.

## Current limitations

- Only private chats the user gave access to. Telegram does not send bots
  messages from secret chats, or anything sent before the bot was connected.
- Telegram does not say who deleted a message, so the owner is also notified when
  they delete the other person's message themselves.
- If many messages are deleted at once, Telegram can limit sending (429). Those
  notifications are logged as errors and not sent again; the messages stay in the
  database.
- Long texts are cut in notifications: 3700 characters when deleted, 1800 per
  version when edited. The database has the full text.
- An edit of a message that was not saved gives no notification. The new version
  is saved if its type is supported.
- If a saved photo or video is replaced with an unsupported type (a file, a GIF),
  notifications call it "📎 File" and do not include the file itself.
- Names of people without a username may not be clickable (`tg://user?id=…` links
  depend on Telegram).
- Not checked yet on a live bot: resending media by `file_id` after deletion, and
  writing to a user who connected the bot without pressing Start.

## Checking changes

There are no automated tests in the repository. `npx tgcloud status` and
`npx tgcloud diff` show local changes without contacting the cloud.

`npx tgcloud run <module>` runs local code **in the cloud against the real bot**:
messages are really sent and data is really changed. Ask the user before using it,
and before `push` or `migrate`.

After deploying, check by hand from a second account: send a text, a photo with a
caption, a voice message, a video message and a sticker; edit the text and the
caption; replace the photo; delete everything.
