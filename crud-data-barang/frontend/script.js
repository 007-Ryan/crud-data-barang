
const API_URL = "http://localhost:3000/api/barang";

const form = document.getElementById("barangForm");
const barangList = document.getElementById("barangList");
const searchInput = document.getElementById("searchInput");

let daftarBarang = [];

function notifikasi(pesan, gagal = false) {
    const notif = document.getElementById("notification");

    notif.textContent = pesan;
    notif.style.background = gagal ? "#dc2626" : "#16a34a";
    notif.style.display = "block";

    setTimeout(() => {
        notif.style.display = "none";
    }, 3000);
}

// READ: Mengambil data dari API
async function tampilkanBarang() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Gagal mengambil data");
        }

        daftarBarang = await response.json();
        renderBarang();

    } catch (error) {
        barangList.innerHTML =
            '<tr><td colspan="6">Gagal menghubungkan ke API.</td></tr>';

        notifikasi(error.message, true);
    }
}

// Menampilkan data ke tabel
function renderBarang() {
    const keyword = searchInput.value.toLowerCase();

    const hasil = daftarBarang.filter(barang =>
        barang.nama.toLowerCase().includes(keyword) ||
        barang.kategori.toLowerCase().includes(keyword)
    );

    if (hasil.length === 0) {
        barangList.innerHTML =
            '<tr><td colspan="6">Data barang tidak ditemukan.</td></tr>';
        return;
    }

    barangList.innerHTML = hasil.map((barang, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(barang.nama)}</td>
            <td>${escapeHTML(barang.kategori)}</td>
            <td>${Number(barang.harga).toLocaleString("id-ID")}</td>
            <td>${barang.stok}</td>
            <td>
                <button class="edit" data-action="edit" data-id="${barang.id}">
                    Edit
                </button>
                <button class="delete" data-action="delete" data-id="${barang.id}">
                    Hapus
                </button>
            </td>
        </tr>
    `).join("");
}

// Mengamankan teks yang ditampilkan pada tabel
function escapeHTML(teks) {
    return String(teks).replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[karakter]);
}

// CREATE dan UPDATE
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = document.getElementById("barangId").value;

    const barang = {
        nama: document.getElementById("nama").value.trim(),
        kategori: document.getElementById("kategori").value.trim(),
        harga: document.getElementById("harga").value,
        stok: document.getElementById("stok").value
    };

    if (!barang.nama || !barang.kategori) {
        notifikasi("Nama dan kategori wajib diisi.", true);
        return;
    }

    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(barang)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Gagal menyimpan data");
        }

        notifikasi(result.message);
        resetForm();
        tampilkanBarang();

    } catch (error) {
        notifikasi(error.message, true);
    }
});

// EDIT dan DELETE
barangList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        const barang = daftarBarang.find(item => item.id === id);

        if (!barang) return;

        document.getElementById("barangId").value = barang.id;
        document.getElementById("nama").value = barang.nama;
        document.getElementById("kategori").value = barang.kategori;
        document.getElementById("harga").value = barang.harga;
        document.getElementById("stok").value = barang.stok;

        document.getElementById("formTitle").textContent = "Edit Barang";
        document.getElementById("submitBtn").textContent = "Update Barang";
        document.getElementById("cancelBtn").hidden = false;

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (action === "delete") {
        const yakin = confirm("Apakah kamu yakin ingin menghapus barang ini?");

        if (!yakin) return;

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE"
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Gagal menghapus data");
            }

            notifikasi(result.message);
            tampilkanBarang();

        } catch (error) {
            notifikasi(error.message, true);
        }
    }
});

// Reset form
function resetForm() {
    form.reset();

    document.getElementById("barangId").value = "";
    document.getElementById("formTitle").textContent = "Tambah Barang";
    document.getElementById("submitBtn").textContent = "Simpan Barang";
    document.getElementById("cancelBtn").hidden = true;
}

document.getElementById("cancelBtn").addEventListener("click", resetForm);

// Pencarian
searchInput.addEventListener("input", renderBarang);

// Jalankan saat halaman dibuka
tampilkanBarang();
