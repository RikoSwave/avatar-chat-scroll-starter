// YOU WRITE THIS FILE.
// The model is the only file that talks to the database.
// Follow the steps in the README (Part 1) to complete it.
const AppDataSource = require("../config/data-source");

class Message{

    // 1) getMessages(offset, limit)
    //    Return `limit` messages, skipping the first `offset` messages.
    //    Order them oldest first by createdAt, then by id (so ties always come back in the same order).
    // Hint: Use take and skip as options in your find function

    // EXTRA CREDIT: Add a third parameter, order, that defaults to "oldest".
    //    When order is "newest", sort newest first (sent_at and id both descending) instead.
    static async getMessages(offset, limit) {
        // Replace this line with your query.
        return [];
    }
    
    
    // 2) countMessages()
    //    Return the total number of messages in the table.
    static async countMessages() {
        // Replace this line with your query.
        return 0;
    }
    
}


module.exports = Message
