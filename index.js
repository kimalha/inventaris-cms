const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

const barangRoute = require("./routes/barang");


app.use("/barang", barangRoute);



const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',   
    database: 'inventaris_db'
});


db.connect(err => {
    if (err) {
        console.log("Gagal koneksi ke database:", err);
    } else {
        console.log("Berhasil konek ke MySQL");
    }
});


app.get('/', (req, res) => {
    res.send("Backend Inventaris berjalan!");
});

app.listen(5000, () => {
    console.log("Server berjalan di port 5000");
});
