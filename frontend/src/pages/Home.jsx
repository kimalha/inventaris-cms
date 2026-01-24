import { useEffect, useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

// =======================
// CHART
// =======================
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function Dashboard({ setIsAuth }) {
  const [barang, setBarang] = useState([]);
  const [riwayat, setRiwayat] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuth(false);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const barangRes = await api.get("/barang");
        setBarang(barangRes.data);

        // 🔥 TAMBAHAN: ambil riwayat stok
        const riwayatRes = await api.get("/stok/riwayat");
        setRiwayat(riwayatRes.data);
      } catch (err) {
        console.error(err);
        alert("Gagal mengambil data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // =======================
  // HITUNGAN DINAMIS
  // =======================
  const totalBarang = barang.length;

  const stokHabis = barang.filter((item) => item.stok === 0).length;

  const barangRusak = barang.filter(
    (item) => item.status === "rusak"
  ).length;

  // =======================
  // OLAH DATA GRAFIK
  // =======================
  const grouped = {};

  riwayat.forEach((item) => {
    const date = new Date(item.tanggal).toLocaleDateString();

    if (!grouped[date]) {
      grouped[date] = { masuk: 0, keluar: 0 };
    }

    if (item.tipe === "masuk") grouped[date].masuk += item.jumlah;
    if (item.tipe === "keluar") grouped[date].keluar += item.jumlah;
  });

  const labels = Object.keys(grouped);
  const dataMasuk = labels.map((d) => grouped[d].masuk);
  const dataKeluar = labels.map((d) => grouped[d].keluar);

  const chartData = {
    labels,
    datasets: [
      {
        label: "Barang Masuk",
        data: dataMasuk,
        backgroundColor: "#22c55e",   // hijau
        borderColor: "#22c55e",
      },
      {
        label: "Barang Keluar",
        data: dataKeluar,
        backgroundColor: "#f87171",   // merah
        borderColor: "#f87171",
      },
    ],
  };


  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: "#ffffff", // 🔥 warna tulisan legend
        },
      },
      title: {
        display: true,
        text: "Grafik Barang Masuk / Keluar",
        color: "#ffffff", // 🔥 judul putih
      },
      tooltip: {
        titleColor: "#ffffff",
        bodyColor: "#ffffff",
      },
    },
    scales: {
      x: {
        ticks: {
          color: "#ffffff", // 🔥 label tanggal putih
        },
        grid: {
          color: "rgba(255,255,255,0.1)", // grid tipis
        },
      },
      y: {
        ticks: {
          color: "#ffffff", // 🔥 angka putih
        },
        grid: {
          color: "rgba(255,255,255,0.1)",
        },
      },
    },
  };


  return (
    <div style={styles.page}>
      <div style={styles.mobileApp}>
        {/* HEADER */}
        <div style={styles.header}>
          <button style={styles.menu}>☰</button>
          <h3 style={styles.headerTitle}>Alur Inventaris</h3>
          <button onClick={handleLogout} style={styles.logout}>
            ⎋
          </button>
        </div>

        {/* SUMMARY */}
        <div style={styles.summary}>
          <div
            style={styles.card}
            onClick={() => navigate("/app/barang")}
          >
            <span>🛒 Total Barang</span>
            <b>{totalBarang}</b>
          </div>

          <div
            style={styles.card}
            onClick={() => navigate("/app/barang?filter=habis")}
          >
            <span>❌ Stok Habis</span>
            <b>{stokHabis}</b>
          </div>

          <div
            style={styles.card}
            onClick={() => navigate("/app/barang?filter=rusak")}
          >
            <span>🧩 Barang Rusak</span>
            <b>{barangRusak}</b>
          </div>

          <div
            style={styles.card}
            onClick={() => navigate("/app/barang")}
          >
            <span>💰 Nilai Inventaris</span>
            <b>-</b>
          </div>
        </div>

        {/* =======================
            GRAFIK BARANG MASUK/KELUAR
           ======================= */}
        <div style={styles.chartBox}>
          <Bar data={chartData} options={chartOptions} />
        </div>

        {/* LIST BARANG (PREVIEW) */}
        <div style={styles.section}>
          <h4>Data Barang</h4>

          {loading && <p>Loading...</p>}

          {!loading &&
            barang.map((item) => (
              <div key={item.id} style={styles.item}>
                <div>
                  <b>{item.nama_barang}</b>
                  <small>{item.kategori}</small>
                  <small>Status: {item.status}</small>
                </div>

                <span
                  style={{
                    ...styles.stok,
                    background:
                      item.stok === 0 ? "#ef4444" : "#22c55e",
                  }}
                >
                  {item.stok}
                </span>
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

  menu: {
    background: "none",
    border: "none",
    color: "#fff",
    fontSize: "20px",
  },

  logout: {
    background: "none",
    border: "none",
    color: "#f87171",
    fontSize: "18px",
  },

  summary: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
    padding: "16px",
  },

  card: {
    background: "#020617",
    padding: "12px",
    borderRadius: "8px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    cursor: "pointer",
  },

  // 🔥 TAMBAHAN STYLE GRAFIK
  chartBox: {
    background: "#020617",
    margin: "0 16px 16px",
    padding: "12px",
    borderRadius: "8px",
  },

  section: {
    padding: "0 16px",
    flex: 1,
    overflowY: "auto",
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
};

export default Dashboard;
