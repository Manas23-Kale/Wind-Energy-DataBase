const sql = require('mssql');

const config = {
    user: 'windadmin',
    password: 'Wind@123',
    server: 'localhost',
    database: 'Wind_EnergyDB',
    options: {
        trustServerCertificate: true
    }
};

async function connectDB() {

    try {

        await sql.connect(config);

        console.log('Connected to SQL Server');

    } catch (err) {

        console.log('Database Connection Failed:', err);

    }

}

module.exports = {
    sql,
    connectDB
};