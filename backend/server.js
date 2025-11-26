const express = require("express");
const cors = require("cors");
const multer = require("multer");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Folder upload
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Konfigurasi upload file
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "uploads"));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage: storage });

// =================== DATABASE ===================
const db = new sqlite3.Database(path.join(__dirname, "database.db"), (err) => {
  if (err) return console.error(err);
  console.log("Database connected!");
});

// Buat tabel jika belum ada
db.run(`
CREATE TABLE IF NOT EXISTS pendaftaran (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  namaSantri TEXT,
  TTL TEXT,
  pendidikanSantri TEXT,
  SekolahAsal TEXT,
  NIKSantri TEXT,
  NISNSantri TEXT,
  jenjang TEXT,
  jenisKelamin TEXT,
  alamat TEXT,

  fotoSantri TEXT,
  akte TEXT,
  kk TEXT,
  ijazah TEXT,
  buktiBayarFile TEXT,

  namaAyah TEXT,
  pekerjaanAyah TEXT,
  NIKAyah TEXT,
  penghasilanAyah TEXT,
  pendidikanAyah TEXT,
  NoAyah TEXT,

  namaIbu TEXT,
  pekerjaanIbu TEXT,
  NIKIbu TEXT,
  penghasilanIbu TEXT,
  pendidikanIbu TEXT,
  NoIbu TEXT
)
`);
console.log("Table ready!");


// =================== ROUTE SUBMIT FORM ===================
app.post(
  "/submit",
  upload.fields([
    { name: "foto1", maxCount: 1 },
    { name: "akte", maxCount: 1 },
    { name: "kk", maxCount: 1 },
    { name: "ijazah", maxCount: 1 },
    { name: "buktiBayarFile", maxCount: 1 }
  ]),
  (req, res) => {

    const data = req.body;

    const files = {
      foto1: req.files["foto1"]?.[0]?.filename || null,
      akte: req.files["akte"]?.[0]?.filename || null,
      kk: req.files["kk"]?.[0]?.filename || null,
      ijazah: req.files["ijazah"]?.[0]?.filename || null,
      buktiBayarFile: req.files["buktiBayarFile"]?.[0]?.filename || null
    };

    const sql = `
      INSERT INTO pendaftaran (
        namaSantri, TTL, pendidikanSantri, SekolahAsal, NIKSantri, NISNSantri,
        jenjang, jenisKelamin, alamat,
        fotoSantri, akte, kk, ijazah, buktiBayarFile,
        namaAyah, pekerjaanAyah, NIKAyah, penghasilanAyah, pendidikanAyah, NoAyah,
        namaIbu, pekerjaanIbu, NIKIbu, penghasilanIbu, pendidikanIbu, NoIbu
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `;

    const params = [
      data.namaSantri,
      data.TTL,
      data.pendidikanSantri,
      data.SekolahAsal,
      data.NIKSantri,
      data.NISNSantri,
      data.jenjang,
      data.jenisKelamin,
      data.alamat,

      files.foto1,
      files.akte,
      files.kk,
      files.ijazah,
      files.buktiBayarFile,

      data.namaAyah,
      data.pekerjaanAyah,
      data.NIKAyah,
      data.penghasilanAyah,
      data.pendidikanAyah,
      data.NoAyah,

      data.namaIbu,
      data.pekerjaanIbu,
      data.NIKIbu,
      data.penghasilanIbu,
      data.pendidikanIbu,
      data.NoIbu
    ];

    db.run(sql, params, function (err) {
      if (err) {
        console.error(err);
        return res.json({ success: false, message: "Database error", err });
      }
      res.json({ success: true, message: "Pendaftaran berhasil!", id: this.lastID });
    });
  }
);

// =================== START SERVER ===================
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
