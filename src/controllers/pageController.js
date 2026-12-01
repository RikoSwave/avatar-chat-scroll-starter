// Provided: you do not need to change this file.
// Renders the chat pages with the first page of messages.
// Both functions use YOUR getMessages() function from messageModel.js.
const messageModel = require("../models/messageModel");

const PAGE_SIZE = 10;

// Main assignment: oldest message at the top. Scroll down to load newer ones.
async function showChat(req, res, next) {
    try {
        const messages = await messageModel.getMessages(0, PAGE_SIZE);
        res.render("index", { messages, pageSize: PAGE_SIZE });
    } catch (err) {
        next(err);
    }
}

// Extra credit: newest message at the bottom. Scroll up to load older ones.
// getMessages() returns the newest 10 newest-first, so reverse them to show oldest-to-newest on screen.
async function showHistory(req, res, next) {
    try {
        const messages = await messageModel.getMessages(0, PAGE_SIZE, "newest");
        res.render("history", { messages: messages.reverse(), pageSize: PAGE_SIZE });
    } catch (err) {
        next(err);
    }
}

module.exports = { showChat, showHistory };
