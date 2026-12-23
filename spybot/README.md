# Spy bot

A Telegram bot that saves the messages people send you and notifies you when they
are edited or deleted. It connects to your account through Telegram's Chat
Automation. It is a self-hosted replacement for services like
[@SaveModUserBot](https://t.me/SaveModUserBot).

**Try it: [@logsy_bot](https://t.me/logsy_bot)** runs on this code.

- Shows the old and the new version of an edited message
- Sends you deleted messages: text, photos, videos, voice messages, video messages
  and stickers
- Works for any number of users, each one sees only their own chats
- Runs on [Telegram Serverless](https://core.telegram.org/bots/serverless), so you
  don't need your own server

It works in private chats you give it access to, and only with messages received
after it was connected. Secret chats and self-destructing media are not supported.

## Install

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npx degit whicencer/telegram-bots/spybot spybot
cd spybot
npm install
```

The first command downloads only this bot, not the whole repository.
`npm install` also installs the `tgcloud` CLI used below.

## Deploy

1. Create a bot in [@BotFather](https://t.me/BotFather) and get its CLI access token
   (this is not the regular bot token):
   1. Open the @BotFather Mini App and select your bot.
   2. In **Settings**, open **Serverless** and activate it.
   3. Tap **CLI Access** and copy the **Access Token**.

2. In the bot's settings in @BotFather, allow connecting it to user accounts. The
   option mentions Business or Secretary.

3. In [`tgcloud/handlers/message.js`](tgcloud/handlers/message.js), replace
   `@logsy_bot` in `WELCOME` with your bot's username.

4. Link the project to your bot and paste the access token when asked:

   ```bash
   npx tgcloud login
   ```

5. Deploy the code:

   ```bash
   npx tgcloud push
   ```

6. Create the database tables:

   ```bash
   npx tgcloud migrate
   ```

7. Open your bot and press **Start**. Then open Telegram **Settings** → **Chat
   Automation**, add the bot and choose the chats it can access. It answers
   "✅ Connected."

To test it, ask someone to send you a message, edit it and delete it.

After changing the code, run `npx tgcloud push` again. `migrate` is only needed
when `tgcloud/schema.js` changes.

## Privacy

Saved messages are kept in the bot's database without a time limit, and whoever
runs the bot can read them. This also applies to @logsy_bot: if you don't want to
share your messages with its author, run your own copy.

The people who write to you don't know that their messages are saved. Check that
this is legal where you live, especially if you let others use your bot.

## Make it your own

Open the project folder in Claude Code, Codex or another coding agent and paste:

```text
Read AGENTS.md and docs/PROJECT.md, then look through the code in tgcloud/.
This is a Telegram bot that saves edited and deleted messages, and I want to
adapt it for myself.

Follow the project structure and rules from docs/PROJECT.md, and update that file
when you change behavior or modules. Ask me before running tgcloud push, migrate
or run: they affect the real bot.

First, briefly tell me what the bot can do now and ask what I want to add or change.
```

## Author

Telegram: [@whicencer](https://t.me/whicencer)
