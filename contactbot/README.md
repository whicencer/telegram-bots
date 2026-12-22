# Contact bot

A Telegram feedback bot: people write to the bot, you receive their messages and
reply through it, without showing your personal account. It is a self-hosted
replacement for services like [@LivegramBot](https://t.me/LivegramBot).

- Forwards text, photos, videos, voice messages, stickers and more to the admin
- Answer with text or a photo using the button under a message
- Ban users with a button, unban with `/unban <user id>`
- Runs on [Telegram Serverless](https://core.telegram.org/bots/serverless), so you
  don't need your own server

## Install

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npx degit whicencer/telegram-bots/contactbot contactbot
cd contactbot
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

2. In [`tgcloud/lib/config.js`](tgcloud/lib/config.js), set:
   - `ADMIN_ID`: your numeric Telegram user id. **Replace the existing value,
     otherwise your users' messages will go to someone else.**
   - `WELCOME_MESSAGE`: the reply to `/start`.

3. Link the project to your bot and paste the access token when asked:

   ```bash
   npx tgcloud login
   ```

4. Deploy the code:

   ```bash
   npx tgcloud push
   ```

5. Create the database table:

   ```bash
   npx tgcloud migrate
   ```

6. Open your bot and press **Start**, otherwise it can't message you. To test it,
   write to the bot from another account.

After changing the code, run `npx tgcloud push` again. `migrate` is only needed
when `tgcloud/schema.js` changes.

## Make it your own

Open the project folder in Claude Code, Codex or another coding agent and paste:

```text
Read AGENTS.md and docs/PROJECT.md, then look through the code in tgcloud/.
This is a Telegram contact bot that I want to adapt for myself.

Follow the project structure and rules from docs/PROJECT.md, and update that file
when you change behavior or modules. Ask me before running tgcloud push, migrate
or run: they affect the real bot.

First, briefly tell me what the bot can do now and ask what I want to add or change.
```

## Author

Telegram: [@whicencer](https://t.me/whicencer)
