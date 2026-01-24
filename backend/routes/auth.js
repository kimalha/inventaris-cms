const express = require("express");
const router = express.Router();
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const SECRET_KEY = "inventaris_rahasia"; // nanti bisa pindah ke .env

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "inventaris_fix"
});

// =======================
// POST /login (JWT)
// =======================
router.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username dan password wajib diisi"
        });
    }

    const sql = "SELECT id, username, password, role FROM users WHERE username = ?";
    db.query(sql, [username], (err, results) => {
        if (err) {
            return res.status(500).json({ message: "Server error" });
        }

        if (results.length === 0) {
            return res.status(401).json({ message: "User tidak ditemukan" });
        }

        const user = results[0];

        // cek password hash
        const isMatch = bcrypt.compareSync(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Password salah" });
        }

        // buat token JWT
        const token = jwt.sign(
            { id: user.id, role: user.role },
            SECRET_KEY,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login berhasil",
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
    });
});

module.exports = router;
