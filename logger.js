const { sql } = require('../config/db');

async function createLog(username, actionPerformed) {

    try {

        const request = new sql.Request();

        request.input(
            'username',
            sql.VarChar,
            username
        );

        request.input(
            'actionPerformed',
            sql.VarChar,
            actionPerformed
        );

        await request.query(`
            INSERT INTO logs (
                username,
                action_performed
            )
            VALUES (
                @username,
                @actionPerformed
            )
        `);

        console.log('Log created successfully');

    } catch (err) {

        console.log('Logging Error:', err);

    }

}

module.exports = createLog;