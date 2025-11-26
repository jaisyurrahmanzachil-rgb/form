// ========== Slide Navigation ==========
const slide1 = document.getElementById("slide1");
const slide2 = document.getElementById("slide2");

document.getElementById("nextButton").addEventListener("click", () => {
  if (validateSlide1()) {
    slide1.classList.remove("active");
    slide2.classList.add("active");
  }
});

document.getElementById("prevButton").addEventListener("click", () => {
  slide2.classList.remove("active");
  slide1.classList.add("active");
});

// ========== Sanitasi input ==========
function sanitizeText(text) {
  return text.replace(/[<>\/\\'"`]/g, "");
}

// ========== Validasi panjang angka ==========
function validateNumberLength(input, length, name) {
  if (input.value.length !== length) {
    alert(`${name} harus ${length} digit`);
    return false;
  }
  return true;
}

// ========== Validasi file ==========
function validateFile(input, allowedTypes, maxSizeMB, fieldName) {
  const file = input.files[0];
  if (!file) return alert(`File ${fieldName} wajib diupload`);

  if (!allowedTypes.includes(file.type))
    return alert(`${fieldName} harus bertipe ${allowedTypes.join(", ")}`);

  if (file.size > maxSizeMB * 1024 * 1024)
    return alert(`${fieldName} tidak boleh lebih dari ${maxSizeMB} MB`);

  return true;
}

// ========== Validasi SLIDE 1 ==========
function validateSlide1() {
    const fileInputs = [
  "foto1", "akte", "kk", "ijazah", "buktiBayarFile"
];

fileInputs.forEach(id => {
  const input = document.getElementById(id);

  input.addEventListener("change", (e) => {
    let file = e.target.files[0];
    if (!file) return;

    let preview = document.createElement("div");
    preview.className = "file-preview";

    if (file.type.startsWith("image/")) {
      preview.innerHTML = `<img src="${URL.createObjectURL(file)}">`;
    } else {
      preview.innerHTML = `<p style="padding:10px;background:#eef3ff;border-radius:8px;">File siap diupload: ${file.name}</p>`;
    }

    input.insertAdjacentElement("afterend", preview);
    preview.style.display = "block";
  });
});
  const fields = [
    "namaSantri", "TTL", "pendidikanSantri", "SekolahAsal",
    "NIKSantri", "NISNSantri", "jenjang", "jenisKelamin", "alamat"
  ];

  for (let id of fields) {
    const el = document.getElementById(id);
    if (!el.value.trim()) {
      alert("Semua field wajib diisi!");
      return false;
    }
    el.value = sanitizeText(el.value);
  }

  if (!validateNumberLength(document.getElementById("NIKSantri"), 16, "NIK Santri")) return false;
  if (!validateNumberLength(document.getElementById("NISNSantri"), 10, "NISN Santri")) return false;

  if (!validateFile(foto1, ["image/jpeg", "image/png"], 3, "Foto Santri")) return false;
  if (!validateFile(akte, ["application/pdf", "image/jpeg", "image/png"], 5, "Akte")) return false;
  if (!validateFile(kk, ["application/pdf", "image/jpeg", "image/png"], 5, "KK")) return false;
  if (!validateFile(ijazah, ["application/pdf", "image/jpeg", "image/png"], 5, "Ijazah")) return false;

  if (!buktiBayar.checked) return alert("Harus konfirmasi pembayaran!");

  if (!validateFile(buktiBayarFile, ["application/pdf", "image/jpeg", "image/png"], 5, "Bukti Bayar"))   
  return false;

  return true;
}

// ========== FINAL SUBMIT ==========
// FINAL SUBMIT
document.getElementById("multiStepForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  // Validasi Data Wali
  const fields = [
    "namaAyah", "pekerjaanAyah", "NIKAyah", "penghasilanAyah",
    "pendidikanAyah", "NoAyah", "namaIbu", "pekerjaanIbu",
    "NIKIbu", "penghasilanIbu", "pendidikanIbu", "NoIbu"
  ];

  for (let id of fields) {
    const el = document.getElementById(id);
    if (!el.value.trim()) {
      alert("Semua data wali wajib diisi!");
      return;
    }
    el.value = sanitizeText(el.value);
  }

  if (!validateNumberLength(NIKAyah, 16, "NIK Ayah")) return;
  if (!validateNumberLength(NIKIbu, 16, "NIK Ibu")) return;

  if (NoAyah.value.length < 10) return alert("Nomor HP Ayah tidak valid");
  if (NoIbu.value.length < 10) return alert("Nomor HP Ibu tidak valid");

  // Kirim form ke backend
  const form = document.getElementById("multiStepForm");
  const formData = new FormData(form);

  try {
    let res = await fetch("http://localhost:3000/submit", {
      method: "POST",
      body: formData
    });

    let data = await res.json();

    if (data.success) {
      alert("Pendaftaran berhasil!");
      form.reset();
    } else {
      alert("Gagal: " + data.message);
    }
  } catch (err) {
    console.error(err);
    alert("Gagal menghubungi server!");
  }
});
