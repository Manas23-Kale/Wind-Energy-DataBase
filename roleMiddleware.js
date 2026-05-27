function authorizeRole(role) {

    return (req, res, next) => {

        // CHECK USER ROLE
        if (req.user.role !== role) {

            return res.status(403).json({
                message: 'Access denied'
            });

        }

        next();

    };

}

module.exports = authorizeRole;