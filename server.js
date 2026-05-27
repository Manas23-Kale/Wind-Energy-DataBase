const authorizeRole = require('./middleware/roleMiddleware');

const authenticateToken = require('./middleware/authMiddleware');

const createLog = require('./utils/logger');

const jwt = require('jsonwebtoken');

const bcrypt = require('bcrypt');

const express = require('express');

const { sql, connectDB } = require('./config/db');

const app = express();

app.use(express.json());

const PORT = 5000;



// HOME ROUTE
app.get('/', (req, res) => {
    res.send('Home Route');
});



// GET ALL TURBINES FROM DATABASE
app.get(
    '/turbines',
    authenticateToken,
    async (req, res) => {

        try {

            // GET QUERY PARAMETERS
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 5;

            const location = req.query.location || null;
            const status = req.query.status || null;

            // CREATE SQL REQUEST
            const request = new sql.Request();

            request.input('PageNumber', sql.Int, page);
            request.input('PageSize', sql.Int, limit);

            request.input('Location', sql.VarChar, location);
            request.input('Status', sql.VarChar, status);

            // EXECUTE STORED PROCEDURE
            const result = await request.query(`
                EXEC GetAllTurbines
                    @PageNumber,
                    @PageSize,
                    @Location,
                    @Status
            `);

            res.json(result.recordset);

        } catch (err) {

            console.log(err);

            res.status(500).json({
                message: 'Error fetching turbines'
            });

        }

    }
);


// GET ALL MAINTENANCE RECORDS
app.get(
    '/maintenance',
    authenticateToken,
    async (req, res) => {

        try {

            const result = await sql.query(`
                SELECT *
                FROM maintenance_logs
                ORDER BY maintenance_id DESC
            `);

            res.json(result.recordset);

        } catch (err) {

            console.log(err);

            res.status(500).json({
                message: 'Error fetching maintenance records'
            });

        }

    }
);

// UPDATE MAINTENANCE STATUS
app.put(
    '/maintenance/:id',
    authenticateToken,
    async (req, res) => {

        try {

            const maintenanceId = req.params.id;

            const { maintenance_status } = req.body;

            const request = new sql.Request();

            request.input(
                'maintenance_id',
                sql.Int,
                maintenanceId
            );

            request.input(
                'maintenance_status',
                sql.VarChar,
                maintenance_status
            );

            await request.query(`
                UPDATE maintenance_logs
                SET maintenance_status = @maintenance_status
                WHERE maintenance_id = @maintenance_id
            `);

            // CREATE LOG
            await createLog(
                req.user.username,
                `Updated maintenance ID ${maintenanceId} to ${maintenance_status}`
            );

            res.json({
                message: 'Maintenance status updated successfully'
            });

        } catch (err) {

            console.log(err);

            res.status(500).json({
                message: 'Error updating maintenance status'
            });

        }

    }
);

// CREATE MAINTENANCE RECORD
app.post(
    '/maintenance',
    authenticateToken,
    async (req, res) => {

        try {

            const {
                turbine_id,
                engineer_name,
                issue_description,
                priority_level,
                maintenance_status
            } = req.body;

            const request = new sql.Request();

            request.input(
                'turbine_id',
                sql.Int,
                turbine_id
            );

            request.input(
                'engineer_name',
                sql.VarChar,
                engineer_name
            );

            request.input(
                'issue_description',
                sql.VarChar,
                issue_description
            );

            request.input(
                'priority_level',
                sql.VarChar,
                priority_level
            );

            request.input(
                'maintenance_status',
                sql.VarChar,
                maintenance_status
            );

            await request.query(`
                INSERT INTO maintenance_logs (
                    turbine_id,
                    engineer_name,
                    issue_description,
                    priority_level,
                    maintenance_status
                )
                VALUES (
                    @turbine_id,
                    @engineer_name,
                    @issue_description,
                    @priority_level,
                    @maintenance_status
                )
            `);

            // CREATE LOG
            await createLog(
                req.user.username,
                `Created maintenance for turbine ID ${turbine_id}`
            );

            res.json({
                message: 'Maintenance record created successfully'
            });

        } catch (err) {

            console.log(err);

            res.status(500).json({
                message: 'Error creating maintenance record'
            });

        }

    }
);



// ADD TURBINE
app.post(
    '/turbines',
    authenticateToken,
    authorizeRole('Admin'),
    async (req, res) => {

        try {

            const { turbine_name, location, status } = req.body;

            const request = new sql.Request();

            request.input('turbine_name', sql.VarChar, turbine_name);
            request.input('location', sql.VarChar, location);
            request.input('status', sql.VarChar, status);

            await request.query(`
                INSERT INTO turbines (turbine_name, location, status)
                VALUES (
                    @turbine_name,
                    @location,
                    @status
                )
            `);

            // CREATE LOG
            await createLog(
                req.user.username,
                `Added turbine: ${turbine_name}`
            );

            res.json({
                message: 'Turbine added successfully'
            });

        } catch (err) {

            console.log(err);

            res.status(500).json({
                message: 'Error adding turbine'
            });

        }

    }
);



// REGISTER ROUTE
app.post('/register', async (req, res) => {

    try {

        const { username, password, role } = req.body;

        // HASH PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);

        // CREATE SQL REQUEST
        const request = new sql.Request();

        request.input('username', sql.VarChar, username);
        request.input('password', sql.VarChar, hashedPassword);
        request.input('role', sql.VarChar, role);

        // INSERT USER
        await request.query(`
            INSERT INTO users (username, password, role)
            VALUES (
                @username,
                @password,
                @role
            )
        `);

        res.json({
            message: 'User registered successfully'
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: 'Registration failed'
        });

    }

});



// LOGIN ROUTE
app.post('/login', async (req, res) => {

    try {

        const { username, password } = req.body;

        const request = new sql.Request();

        request.input('username', sql.VarChar, username);

        // FIND USER
        const result = await request.query(`
            SELECT * FROM dbo.users
            WHERE username = @username
        `);

        // CHECK USER EXISTS
        if (result.recordset.length === 0) {

            return res.status(401).json({
                message: 'Invalid username'
            });

        }

        const user = result.recordset[0];

        // COMPARE PASSWORD
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {

            return res.status(401).json({
                message: 'Invalid password'
            });

        }

        // GENERATE JWT TOKEN
        const token = jwt.sign(
            {
                user_id: user.user_id,
                username: user.username,
                role: user.role
            },
            'windenergysecret',
            {
                expiresIn: '1h'
            }
        );

        // CREATE LOGIN LOG
        await createLog(
            user.username,
            'User logged in'
        );

        res.json({
            message: 'Login successful',
            token: token
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: 'Login failed'
        });

    }

});



// CONNECT DATABASE
connectDB();



// START SERVER
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});