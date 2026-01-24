const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

// =======================
// IMPORT ROUTES
// =======================
const barangRoute = require("./routes/barang");
const authRoute = require("./routes/auth");     // LOGIN
const stokRoute = require("./routes/stok");     // ⬅️ BARU (STOK)
const dashboardRoute = require("./routes/dashboard"); // dashboard

// =======================
// GUNAKAN ROUTES
// =======================
app.use("/barang", barangRoute); // CRUD barang (protected JWT)
app.use("/", authRoute);         // /login
app.use("/stok", stokRoute);     // ⬅️ /stok/masuk, /stok/keluar, /stok/riwayat
app.use("/dashboard", dashboardRoute);

// =======================
// KONEKSI DATABASE
// =======================
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'inventaris_fix'
});

db.connect(err => {
    if (err) {
        console.log("Gagal koneksi ke database:", err);
    } else {
        console.log("Berhasil konek ke MySQL");
    }
});

// =======================
// ROUTE TEST
// =======================
app.get('/', (req, res) => {
    res.send("Backend Inventaris berjalan!");
});

// =======================
// START SERVER
// =======================
app.listen(5000, () => {
    console.log("Server berjalan di port 5000");
});
