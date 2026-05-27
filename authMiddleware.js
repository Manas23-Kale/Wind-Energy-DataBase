const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {

    // GET TOKEN FROM HEADERS
    const authHeader = req.headers['authorization'];

    const token = authHeader && authHeader.split(' ')[1];

    // CHECK TOKEN EXISTS
    if (!token) {

        return res.status(401).json({
            message: 'Access token required'
        });

    }

    // VERIFY TOKEN
    jwt.verify(token, 'windenergysecret', (err, user) => {

        if (err) {

            return res.status(403).json({
                message: 'Invalid token'
            });

        }

        // STORE USER DATA
        req.user = user;

        next();

    });

}

module.exports = authenticateToken;