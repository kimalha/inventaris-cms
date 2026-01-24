import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";

function DataBarang() {
  const [barang, setBarang] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [form, setForm] = useState({
    id: null,
    kode_barang: "",
    nama_barang: "",
    kategori: "",
    satuan: "",
    stok: 0,
    status: "normal",
  });

  const location = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(location.search);
  const filter = params.get("filter"); // habis | rusak | null

  const fetchBarang = async () => {
    try {
      const res = await api.get("/barang");
      let data = res.data;

      if (filter === "habis") {
        data = data.filter((item) => item.stok === 0);
      }

      if (filter === "rusak") {
        data = data.filter((item) => item.status === "rusak");
      }

      setBarang(data);
    } catch (err) {
      console.error(err);
      alert("Gagal mengambil data barang");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchBarang();
  }, [filter]);

  const getTitle = () => {
    if (filter === "habis") return "Stok Habis";
    if (filter === "rusak") return "Barang Rusak";
    return "Semua Barang";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isEdit) {
        await api.put(`/barang/${form.id}`, form);
        alert("Barang berhasil diupdate");
      } else {
        await api.post("/barang", form);
        alert("Barang berhasil ditambahkan");
      }

      setShowForm(false);
      setIsEdit(false);
      setForm({
        id: null,
        kode_barang: "",
        nama_barang: "",
        kategori: "",
        satuan: "",
        stok: 0,
        status: "normal",
      });

      fetchBarang();
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan barang");
    }
  };

  const handleEdit = (item) => {
    setForm(item);
    setIsEdit(true);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin hapus barang ini?")) return;

    try {
      await api.delete(`/barang/${id}`);
      alert("Barang berhasil dihapus");
      fetchBarang();
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus barang");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.mobileApp}>
        {/* HEADER */}
        <div style={styles.header}>
          <button onClick={() => navigate(-1)} style={styles.back}>
            ←
          </button>
          <h3 style={styles.headerTitle}>{getTitle()}</h3>
          <div style={{ width: 24 }} />
        </div>

        {/* ADD BUTTON */}
        <div style={{ padding: "0 16px", marginTop: "12px" }}>
          <button
            onClick={() => {
              setShowForm(true);
              setIsEdit(false);
              setForm({
                id: null,
                kode_barang: "",
                nama_barang: "",
                kategori: "",
                satuan: "",
                stok: 0,
                status: "normal",
              });
            }}
            style={styles.addBtn}
          >
            + Tambah Barang
          </button>
        </div>

        {/* FORM */}
        {showForm && (
          <div style={styles.formBox}>
            <h4>{isEdit ? "Edit Barang" : "Tambah Barang"}</h4>

            <form onSubmit={handleSubmit} style={styles.form}>
              <input
                placeholder="Kode Barang"
                value={form.kode_barang}
                onChange={(e) =>
                  setForm({ ...form, kode_barang: e.target.value })
                }
                required
              />
              <input
                placeholder="Nama Barang"
                value={form.nama_barang}
                onChange={(e) =>
                  setForm({ ...form, nama_barang: e.target.value })
                }
                required
              />
              <input
                placeholder="Kategori"
                value={form.kategori}
                onChange={(e) =>
                  setForm({ ...form, kategori: e.target.value })
                }
              />
              <input
                placeholder="Satuan"
                value={form.satuan}
                onChange={(e) =>
                  setForm({ ...form, satuan: e.target.value })
                }
              />
              <input
                type="number"
                placeholder="Stok"
                value={form.stok}
                onChange={(e) =>
                  setForm({ ...form, stok: Number(e.target.value) })
                }
              />

              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option value="normal">Normal</option>
                <option value="rusak">Rusak</option>
              </select>

              <div style={{ display: "flex", gap: "8px" }}>
                <button type="submit" style={styles.saveBtn}>
                  Simpan
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={styles.cancelBtn}
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* LIST */}
        <div style={styles.section}>
          {loading && <p>Loading...</p>}

          {!loading && barang.length === 0 && (
            <p style={styles.empty}>Tidak ada data</p>
          )}

          {!loading &&
            barang.map((item) => (
              <div key={item.id} style={styles.item}>
                <div>
                  <b>{item.nama_barang}</b>
                  <small>
                    {item.kategori} • {item.satuan}
                  </small>
                  <small>Status: {item.status}</small>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span
                    style={{
                      ...styles.stok,
                      background:
                        item.stok === 0 ? "#ef4444" : "#22c55e",
                    }}
                  >
                    {item.stok}
                  </span>

                  <button
                    onClick={() => handleEdit(item)}
                    style={styles.editBtn}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    style={styles.deleteBtn}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    width: "100vw",
    background: "linear-gradient(135deg, #020617, #0f172a)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  mobileApp: {
    width: "100%",
    maxWidth: "420px",
    height: "100vh",
    background: "#0b1220",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px",
    borderBottom: "1px solid #1e293b",
  },

  headerTitle: {
    margin: 0,
    fontSize: "16px",
  },

  back: {
    background: "none",
    border: "none",
    color: "#fff",
    fontSize: "18px",
    cursor: "pointer",
  },

  addBtn: {
    width: "100%",
    padding: "10px",
    background: "#22c55e",
    border: "none",
    borderRadius: "8px",
    fontWeight: "bold",
  },

  formBox: {
    background: "#020617",
    margin: "16px",
    padding: "12px",
    borderRadius: "8px",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  saveBtn: {
    flex: 1,
    background: "#22c55e",
    border: "none",
    padding: "8px",
  },

  cancelBtn: {
    flex: 1,
    background: "#334155",
    border: "none",
    padding: "8px",
    color: "#fff",
  },

  section: {
    padding: "16px",
    flex: 1,
  },

  item: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px",
    marginBottom: "8px",
    background: "#020617",
    borderRadius: "8px",
  },

  stok: {
    color: "#000",
    padding: "4px 8px",
    borderRadius: "6px",
    fontWeight: "bold",
  },

  editBtn: {
    background: "#38bdf8",
    border: "none",
    padding: "4px",
    fontSize: "12px",
  },

  deleteBtn: {
    background: "#ef4444",
    border: "none",
    padding: "4px",
    fontSize: "12px",
    color: "#fff",
  },

  empty: {
    textAlign: "center",
    color: "#94a3b8",
  },
};

export default DataBarang;
