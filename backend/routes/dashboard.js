const express = require("express");
const router = express.Router();
const mysql = require("mysql2");
const authMiddleware = require("../middleware/authMiddleware");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "inventaris_fix"
});

// =======================
// DASHBOARD SUMMARY (CARD)
// =======================
router.get("/summary", authMiddleware, (req, res) => {
    const sql = `
        SELECT
            (SELECT COUNT(*) FROM barang) AS total_barang,
            (SELECT COUNT(*) FROM barang WHERE stok = 0) AS stok_habis,
            (SELECT IFNULL(SUM(stok),0) FROM barang) AS total_stok
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: "Gagal ambil summary" });
        }

        res.json(results[0]);
    });
});

// =======================
// GRAFIK BARANG MASUK / KELUAR
// =======================
router.get("/grafik", authMiddleware, (req, res) => {
    const sql = `
        SELECT 
            MONTH(tanggal) AS bulan,
            tipe,
            SUM(jumlah) AS total
        FROM transaksi_stok
        WHERE YEAR(tanggal) = YEAR(CURRENT_DATE)
        GROUP BY bulan, tipe
        ORDER BY bulan
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: "Gagal ambil grafik" });
        }

        res.json(results);
    });
});

module.exports = router;
