const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "inventaris_fix"
});


exports.getAllBarang = (req, res) => {
    const sql = "SELECT * FROM barang ORDER BY id DESC";

    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ message: "Gagal mengambil data", error: err });
        res.json(results);
    });
};


exports.addBarang = (req, res) => {
    const { kode_barang, nama_barang, kategori, satuan, stok } = req.body;

    const sql = "INSERT INTO barang (kode_barang, nama_barang, kategori, satuan, stok) VALUES (?, ?, ?, ?, ?)";

    db.query(sql, [kode_barang, nama_barang, kategori, satuan, stok], (err, result) => {
        if (err) return res.status(500).json({ message: "Gagal tambah barang", error: err });
        res.json({ message: "Barang berhasil ditambah", id: result.insertId });
    });
};


exports.updateBarang = (req, res) => {
  const { kode_barang, nama_barang, kategori, satuan, stok, status } = req.body;
  const { id } = req.params;

  const sql = `
    UPDATE barang 
    SET 
      kode_barang = ?, 
      nama_barang = ?, 
      kategori = ?, 
      satuan = ?, 
      stok = ?, 
      status = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [kode_barang, nama_barang, kategori, satuan, stok, status, id],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Gagal update barang" });
      }

      res.json({ message: "Barang berhasil diupdate" });
    }
  );
};



exports.deleteBarang = (req, res) => {
    const { id } = req.params;

    const sql = "DELETE FROM barang WHERE id=?";

    db.query(sql, [id], (err) => {
        if (err) return res.status(500).json({ message: "Gagal hapus barang", error: err });
        res.json({ message: "Barang berhasil dihapus" });
    });
};
