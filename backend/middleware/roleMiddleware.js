module.exports = function (roles = []) {
    if (typeof roles === "string") {
        roles = [roles];
    }

    return function (req, res, next) {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Akses ditolak (role tidak diizinkan)"
            });
        }
        next();
    };
};
