
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const dataPath = path.join(__dirname, "data", "barang.json");

// Membaca data barang
function bacaData() {
  return JSON.parse(fs.readFileSync(dataPath, "utf8"));
}

// Menyimpan data barang
function simpanData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

// GET: Menampilkan semua barang
app.get("/api/barang", (req, res) => {
  res.json(bacaData());
});

// POST: Menambahkan barang
app.post("/api/barang", (req, res) => {
  const { nama, kategori, harga, stok } = req.body;

  if (!nama || !kategori || harga === undefined || stok === undefined ||
      harga === "" || stok === "" ||
      !Number.isFinite(Number(harga)) ||
      !Number.isFinite(Number(stok)) ||
      Number(harga) < 0 || Number(stok) < 0) {
    return res.status(400).json({
      message: "Data barang tidak valid"
    });
  }

  const data = bacaData();

  const barangBaru = {
    id: randomUUID(),
    nama,
    kategori,
    harga: Number(harga),
    stok: Number(stok)
  };

  data.push(barangBaru);
  simpanData(data);

  res.status(201).json({
    message: "Barang berhasil ditambahkan",
    data: barangBaru
  });
});

// PUT: Mengubah barang
app.put("/api/barang/:id", (req, res) => {
  const data = bacaData();
  const index = data.findIndex(
    item => item.id === req.params.id
  );

  if (index === -1) {
    return res.status(404).json({
      message: "Barang tidak ditemukan"
    });
  }

  const { nama, kategori, harga, stok } = req.body;

  if (!nama || !kategori || harga === undefined || stok === undefined ||
      harga === "" || stok === "" ||
      !Number.isFinite(Number(harga)) ||
      !Number.isFinite(Number(stok)) ||
      Number(harga) < 0 || Number(stok) < 0) {
    return res.status(400).json({
      message: "Data barang tidak valid"
    });
  }

  data[index] = {
    id: req.params.id,
    nama,
    kategori,
    harga: Number(harga),
    stok: Number(stok)
  };

  simpanData(data);

  res.json({
    message: "Barang berhasil diperbarui",
    data: data[index]
  });
});

// DELETE: Menghapus barang
app.delete("/api/barang/:id", (req, res) => {
  const data = bacaData();
  const dataBaru = data.filter(
    item => item.id !== req.params.id
  );

  if (data.length === dataBaru.length) {
    return res.status(404).json({
      message: "Barang tidak ditemukan"
    });
  }

  simpanData(dataBaru);

  res.json({
    message: "Barang berhasil dihapus"
  });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
