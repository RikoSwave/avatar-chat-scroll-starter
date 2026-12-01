// Provided: you do not need to change this file.
require("reflect-metadata");
require("dotenv").config();

const express = require("express");
const path = require("path");
const AppDataSource = require("./src/config/data-source");
const pageRouter = require("./src/routes/pageRouter");
const apiRouter = require("./src/routes/apiRouter");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src", "views"));
app.use(express.static(path.join(__dirname, "public")));

app.use("/", pageRouter);
app.use("/api", apiRouter);

// Connect to the database first, then start listening.
AppDataSource.initialize()
    .then(() => {
        console.log("Connected to avatar_chat");
        app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}`));
    })
    .catch((err) => {
        console.error("Could not connect to the database. Check your .env file.");
        console.error(err.message);
        process.exit(1);
    });
