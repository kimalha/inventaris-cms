const jwt = require("jsonwebtoken");

const SECRET_KEY = "inventaris_rahasia"; // harus SAMA dengan di auth.js

module.exports = function (req, res, next) {
    const authHeader = req.headers["authorization"];

    // format harus: "Bearer <token>"
    if (!authHeader) {
        return res.status(401).json({ message: "Token tidak ditemukan" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Format token salah" });
    }

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: "Token tidak valid" });
        }

        // simpan info user ke request
        req.user = decoded;
        next();
    });
};
