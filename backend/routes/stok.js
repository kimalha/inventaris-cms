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
// STOK MASUK
// =======================
router.post("/masuk", authMiddleware, (req, res) => {
    const { barang_id, jumlah, keterangan } = req.body;
    const user_id = req.user.id;

    // validasi
    if (!barang_id || !jumlah || jumlah <= 0) {
        return res.status(400).json({ message: "Data tidak lengkap" });
    }

    const insertTransaksi = `
        INSERT INTO transaksi_stok (barang_id, tipe, jumlah, keterangan, user_id)
        VALUES (?, 'masuk', ?, ?, ?)
    `;

    db.query(insertTransaksi, [barang_id, jumlah, keterangan, user_id], (err) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: "Gagal simpan transaksi" });
        }

        const updateStok = `
            UPDATE barang SET stok = stok + ?
            WHERE id = ?
        `;

        db.query(updateStok, [jumlah, barang_id], (err2) => {
            if (err2) {
                console.log(err2);
                return res.status(500).json({ message: "Gagal update stok" });
            }

            res.json({ message: "Stok masuk berhasil" });
        });
    });
});

// =======================
// STOK KELUAR
// =======================
router.post("/keluar", authMiddleware, (req, res) => {
    const { barang_id, jumlah, keterangan } = req.body;
    const user_id = req.user.id;

    // validasi
    if (!barang_id || !jumlah || jumlah <= 0) {
        return res.status(400).json({ message: "Data tidak lengkap" });
    }

    // cek stok
    db.query(
        "SELECT stok FROM barang WHERE id = ?",
        [barang_id],
        (err, results) => {
            if (err || results.length === 0) {
                return res.status(404).json({ message: "Barang tidak ditemukan" });
            }

            if (results[0].stok < jumlah) {
                return res.status(400).json({ message: "Stok tidak mencukupi" });
            }

            const insertTransaksi = `
                INSERT INTO transaksi_stok (barang_id, tipe, jumlah, keterangan, user_id)
                VALUES (?, 'keluar', ?, ?, ?)
            `;

            db.query(insertTransaksi, [barang_id, jumlah, keterangan, user_id], (err2) => {
                if (err2) {
                    console.log(err2);
                    return res.status(500).json({ message: "Gagal simpan transaksi" });
                }

                const updateStok = `
                    UPDATE barang SET stok = stok - ?
                    WHERE id = ?
                `;

                db.query(updateStok, [jumlah, barang_id], (err3) => {
                    if (err3) {
                        console.log(err3);
                        return res.status(500).json({ message: "Gagal update stok" });
                    }

                    res.json({ message: "Stok keluar berhasil" });
                });
            });
        }
    );
});

// =======================
// RIWAYAT STOK (FINAL)
// =======================
router.get("/riwayat", authMiddleware, (req, res) => {
    const sql = `
        SELECT 
            t.id,
            b.nama_barang,
            t.tipe,
            t.jumlah,
            t.keterangan,
            t.tanggal,
            u.username
        FROM transaksi_stok t
        JOIN barang b ON t.barang_id = b.id
        JOIN users u ON t.user_id = u.id
        ORDER BY t.tanggal DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.log(err);
            return res.status(500).json({ message: "Gagal ambil riwayat" });
        }
        res.json(results);
    });
});

module.exports = router;
