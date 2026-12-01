// Provided: you do not need to change this file.
// Maps the existing "messages" table to a Message entity.
// "name" on a column is the real column name in PostgreSQL; the key is what you use in JavaScript.
const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
    name: "Message",
    tableName: "messages",
    columns: {
        id: { type: "int", primary: true, generated: true },
        sender: { type: "varchar" },
        chat_group: { type: "varchar", name: "chat_group", nullable: true },
        body: { type: "text" },
        sent_at: { type: "timestamp", name: "sent_at" },
    },
});
