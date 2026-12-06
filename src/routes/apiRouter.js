// YOU WRITE THIS FILE.
// Follow the steps in the README (Part 3) to complete it.
// server.js already mounts this router at /api.
const express = require("express");

const router = express.Router();

// 1) Require the apiController.
const apiController = require("../controllers/apiController");

// 2) Add a GET route for /messages that uses apiController.getMessages.
//    Because of the /api mount, the full URL is /api/messages.
router.get("/messages", apiController.getMessages);


module.exports = router;
