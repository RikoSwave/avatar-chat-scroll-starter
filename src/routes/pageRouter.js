// Provided: you do not need to change this file.
const express = require("express");
const pageController = require("../controllers/pageController");

const router = express.Router();

router.get("/", pageController.showChat);
router.get("/history", pageController.showHistory); // Extra credit page

module.exports = router;
