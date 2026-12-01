# Avatar Chat: Infinite Scroll

## Overview

In this assignment, you will build a chat page that loads **10 messages** when it opens, then **fetches more from the database as the user scrolls**. That's how Slack, Teams, and Instagram load a feed without sending you 50,000 messages at once.

The data lives in a real PostgreSQL database (`avatar_chat` on `db.toapita.com`) with one table: `messages`.

You are provided with the **server**, the **database connection**, the **entity**, the **page route**, the **EJS views**, and the **CSS**. Your job is to write four pieces:

| Part | File | What it does |
|---|---|---|
| 1 | `src/models/messageModel.js` | Queries the `messages` table |
| 2 | `src/controllers/apiController.js` | Turns a request into JSON |
| 3 | `src/routes/apiRouter.js` | Connects `GET /api/messages` to the controller |
| 4 | The `<script>` tag in `src/views/index.ejs` | Loads more messages when the user scrolls |

Every file you write already has numbered comments. Code under each one.

There's also an **extra credit** version where the chat works like a real messaging app: newest message at the bottom, scroll **up** for older ones. Finish the main assignment first. The extra credit builds on it.

---

## Setup

1. Fork this repository and clone your fork.
2. Run `npm install`.
3. Copy `.env.example` to a new file named `.env`.
4. Fill in `DB_USER` and `DB_PASSWORD` with your database credentials (in most cases your A# both times).
5. Run `npm run dev` and open `http://localhost:3000`.

You should see the **Avatar Chat** heading and the message "No messages yet." That means the server connected to the database. The messages are missing because `getMessages()` doesn't query anything yet. That's Part 1.

If the terminal says **"Could not connect to the database"**, check your `.env` file before you change any code.

---

## The provided files (read these first)

### `src/config/data-source.js`

This creates `AppDataSource`, the TypeORM connection. Look for this line:

```js
synchronize: false,
```

With `synchronize: true`, TypeORM changes the database to match your entity: it creates, alters, and even drops columns. That's handy on a database only you use. This one is shared by the whole class, so one typo in someone's entity could rewrite the table for everyone. (theoretically). In actuality, I made it so your users can only read data from the table. `synchronize: false` tells TypeORM to read the table as it is and never touch its structure. **Do not change it or you may run into errors since your user doesn't have write access to the DB.**

### `src/entities/Message.js`

The entity maps the `messages` table to JavaScript property names. Use the **property names** in your code, not the column names. If you wish to change the names, make sure you change the **property names** and not the column mapping:

| Property (use this) | Column in PostgreSQL |
|---|---|
| `id` | `id` |
| `sender` | `username` |
| `chat_group` | `chat_group` |
| `body` | `body` |
| `sent_at` | `sent_at` |

### `src/controllers/pageController.js`

When someone visits `/`, this calls **your** `Message.getMessages(0, 10)` and renders `index.ejs` with the first 10 messages. You don't write the page route, but it won't show anything until your model works.

### `src/views/index.ejs`

Renders the first 10 messages inside `<main id="chat">`. Three things here matter for Part 4:

- `#chat` is the box that scrolls (not the whole page).
- `#chat` has `data-next-offset`, the number of messages already on the page.
- `<template id="message-template">` is the markup for one message. Copy it for every message you load.
- If you can't remember how to clone a template/didn't take Intro to JS, feel free to use AI for this. You are looking for cloneNode.

---

## Part 1: The Messages Model

**File:** `src/models/messageModel.js`

The model is the only file that talks to the database. Inside each function, get the repository with:

```js
const messageRepository = AppDataSource.getRepository("Message");
```

### 1. `getMessages(offset, limit)`

- Return `limit` messages, skipping the first `offset` messages.
- Order them oldest first by `sent_at`, then by `id`. The `id` breaks ties, so two messages sent in the same second always come back in the same order. Without it, a message could show up twice or never as you scroll.
- **Hint:** use the repository's `.find()` with the `order`, `skip`, and `take` options. Look them up in the [TypeORM Find Options docs](https://typeorm.io/find-options).

### 2. `countMessages()`

- Return the total number of messages in the table.
- **Hint:** repositories have a `.count()` function.

**Check your work:** Restart the server and refresh the page. You should now see 10 messages instead of "No messages yet."

---

## Part 2: The API Controller

**File:** `src/controllers/apiController.js`

### 1. `getMessages(req, res)`

Write an `async` function named `getMessages`. This name is **required**; your router uses it.

- Read `offset` and `limit` from `req.query`. Default `offset` to `0` and `limit` to `10` when they're missing.
- Query values arrive as strings. Convert them with `Number()`.
- If either one is not a whole number `0` or greater, respond with status `400` and:
  `{ "error": "offset and limit must be whole numbers 0 or greater" }`
  **Hint:** `Number.isInteger()` returns `false` for `NaN` and for decimals like `2.5`.
- If `limit` is greater than `50`, use `50`. (Otherwise anyone could request the entire table with `?limit=999999`.)
- Call `Message.getMessages(offset, limit)` and `Message.countMessages()`.
- Respond with JSON in this shape:

```json
{
  "messages": [ ... ],
  "nextOffset": offset + number of messages returned,
  "hasMore": true if nextOffset is less than the total count, otherwise false
}
```

- If anything throws an error, respond with status `500` and `{ "error": "Could not load messages" }`.

### 2. Export it

```js
module.exports = { getMessages };
```

---

## Part 3: The API Router

**File:** `src/routes/apiRouter.js`

1. Require `../controllers/apiController`.
2. Add a `GET` route for `/messages` that uses `apiController.getMessages`.

`server.js` already mounts this router at `/api`, so your route's full URL is `/api/messages`. Don't type `/api` in the route.

**Check your work:** Visit these URLs in your browser and compare.

| Request | Expected result |
|---|---|
| `/api/messages` | 10 messages, `"nextOffset": 10` |
| `/api/messages?offset=10&limit=5` | 5 messages, `"nextOffset": 15` |
| `/api/messages?limit=500` | No more than 50 messages |
| `/api/messages?offset=[total count]` | `"messages": []`, `"hasMore": false` |
| `/api/messages?offset=-1` | Status `400` with the error message |
| `/api/messages?offset=abc` | Status `400` with the error message |

---

## Part 4: The Autoload Script

**File:** the `<script>` tag at the bottom of `src/views/index.ejs`

This is the only part of `index.ejs` you change.

### 1. Set up your variables

- Grab `#chat`, `#message-template`, and `#loading-status`.
- Store `chat.dataset.nextOffset` as a `Number` in a variable named `nextOffset`. The server already rendered 10 messages, so your first request starts at 10.
- Create `isLoading` (`false`) and `hasMore` (`true`).

### 2. `addMessage(message)`

- Copy the template with `template.content.cloneNode(true)`.
- Fill in the copy:
  - `.username`: the sender.
  - `.sent-at`: `new Date(message.sent_at).toLocaleString()`
  - `.content`: message.body.
- Append the copy to `#chat`.
- Use `textContent`, **not** `innerHTML`. The messages come from a shared database. If someone typed `<script>` into a message, `innerHTML` would run it on your page.

### 3. `loadMoreMessages()`

Write an `async` function that:

- Stops right away if `isLoading` is `true` or `hasMore` is `false`.
- Sets `isLoading` to `true` and shows **"Loading more messages..."** in `#loading-status`.
- Fetches `/api/messages?offset=${nextOffset}&limit=10`.
- Calls `addMessage()` for each message in the response.
- Updates `nextOffset` and `hasMore` from the response.
- Shows **"You've reached the end of the chat."** when `hasMore` is `false`. Otherwise, clears the status.
- Sets `isLoading` back to `false`.

The `isLoading` check matters. A scroll event fires dozens of times per second, and without it you'll send the same request five times and get duplicate messages.

### 4. Find the refresh point

Listen for `"scroll"` on `#chat`. When the user scrolls within **100px of the bottom** of `#chat` (the refresh point), call `loadMoreMessages()`.

**Use AI for this step.** I *want* you to ask an AI tool how to detect when a scrollable element is near its bottom. (Unless you know off the top of your head... In which case I won't make you ask an AI)

**Check your work:**

1. Open DevTools and go to the **Network** tab.
2. Scroll to the bottom of the chat box.
3. You should see **one** request to `/api/messages?offset=10&limit=10`, then `offset=20`, `offset=30`, and so on as you keep scrolling.
4. When you reach the last message, **"You've reached the end of the chat."** appears and no more requests are sent.

If you see the same offset twice, your `isLoading` check isn't working.

---

## Extra Credit: Scroll Up for Older Messages

Real chat apps work the other way around: the newest message sits at the bottom, and you scroll **up** to see history. The page for this is already built at `http://localhost:3000/history`. It shows the newest 10 messages with the newest at the bottom. Until you finish step 1 below, it shows the oldest 10 instead, which is how you'll know step 1 worked.

The tricky part is that adding messages to the **top** of a scrolling box pushes everything down, so the chat jumps. Handling that is most of the extra credit.

### 1. Add `order` to the model

In `messageModel.js`, give `getMessages` a third parameter, `order`, that defaults to `"oldest"`.

- `"oldest"`: sort `sent_at` and `id` ascending (what you already have).
- `"newest"`: sort `sent_at` and `id` descending.

Your main assignment calls `getMessages(offset, limit)` without an `order`, so the default keeps it working.

**Check your work:** `/history` now ends with the newest message.

### 2. Add `order` to the controller

In `apiController.js`:

- Read `order` from `req.query`. Default it to `"oldest"`.
- If it isn't `"oldest"` or `"newest"`, respond with status `400` and `{ "error": "order must be oldest or newest" }`.
- Pass it along: `Message.getMessages(offset, limit, order)`.

**Check your work:**

| Request | Expected result |
|---|---|
| `/api/messages?limit=2&order=newest` | The 2 newest messages, newest first |
| `/api/messages?order=sideways` | Status `400` with the error message |

Your router doesn't change. It's the same route with one more query value.

### 3. Write the script in `history.ejs`

The `<script>` tag at the bottom of `src/views/history.ejs` has numbered comments. Most of it mirrors Part 4. The differences:

- **Start at the bottom.** When the page loads, set `chat.scrollTop` to `chat.scrollHeight` so the newest message is showing.
- **Fetch newest-first.** Request `/api/messages?offset=${nextOffset}&limit=10&order=newest`.
- **Add to the top.** Use `chat.prepend()` instead of `appendChild()`. The API returns each batch newest-first, so prepending them one at a time in that order puts them in the right order on screen.
- **Don't jump.** Before you prepend, store `chat.scrollHeight`. After you prepend, add the difference between the new and old `scrollHeight` to `chat.scrollTop`. That keeps the message the user was reading in the same spot.
- **The refresh point is the top.** Load older messages when `chat.scrollTop` is within **100px** of `0`.
- **End message:** **"You've reached the beginning of the chat."**

AI is welcome here too, especially for the "don't jump" step.

**Check your work:**

1. Open `/history`. The newest message shows at the bottom, and the Network tab shows **no** API requests yet.
2. Scroll up. You see one request to `/api/messages?offset=10&limit=10&order=newest`, and the chat does **not** jump to the top.
3. Keep scrolling up until **"You've reached the beginning of the chat."** shows. The very first message in the table should be at the top.

---

## Constraints

- Do **not** change `synchronize: false`.
- Do **not** modify the entity, `server.js`, `data-source.js`, the page routes, the page controller, the partial, or the CSS.
- In `index.ejs` and `history.ejs`, change **only** the `<script>` tag (plus your name and description in the header comment).
- Do **not** commit your `.env` file. It's already in `.gitignore`; leave it there.
- Your model is read-only. Do **not** insert, update, or delete messages.
