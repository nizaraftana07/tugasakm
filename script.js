// ===================================
// LECORA 🎀
// ===================================

// KONFIGURASI SUPABASE
const SUPABASE_URL = "https://mlurmdcnxmwyhtwgekyl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_2axCO6x95mT501Ju80czZA_h9CJW1uB";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// DATA JADWAL & NOTIFIKASI DARI SUPABASE
let jadwalKuliah = [];
let daftarNotifikasi = [];

async function muatDataDariSupabase() {
    const { data: dataJadwal, error: errJadwal } = await supabaseClient
        .from("jadwal_kuliah")
        .select("*")
        .order("id", { ascending: true });

    if (errJadwal) {
        console.error("Gagal memuat jadwal:", errJadwal.message);
    } else {
        jadwalKuliah = (dataJadwal || []).map(item => ({
            id: item.id,
            mataKuliah: item.mata_kuliah,
            kelas: item.kelas,
            hari: item.hari,
            waktu: item.waktu,
            ruang: item.ruang
        }));
    }

    const { data: dataNotif, error: errNotif } = await supabaseClient
        .from("notifikasi_jadwal")
        .select("*")
        .order("id", { ascending: false });

    if (errNotif) {
        console.error("Gagal memuat notifikasi:", errNotif.message);
    } else {
        daftarNotifikasi = (dataNotif || []).map(n => n.pesan);
    }

    tampilkanJadwal();
    tampilkanJadwalAdmin();
    tampilkanNotifikasi();
    hitungJadwalHariIni();
}

// PINDAH HALAMAN SIDEBAR
function tampilkanHalaman(halaman, tombol) {
    document.getElementById("halaman-profil").style.display =
        halaman === "profil" ? "block" : "none";

    document.getElementById("halaman-mahasiswa").style.display =
        halaman === "mahasiswa" ? "block" : "none";

    document.getElementById("halaman-admin").style.display =
        halaman === "admin" ? "block" : "none";

    document.querySelectorAll(".nav-button").forEach(button => {
        button.classList.remove("active");
    });

    if (tombol) {
        tombol.classList.add("active");
    } else if (halaman === "mahasiswa") {
        document.querySelectorAll(".nav-button")[0].classList.add("active");
    } else if (halaman === "admin") {
        document.querySelectorAll(".nav-button")[1].classList.add("active");
    }
}

// RINGKASAN DASHBOARD
function tampilkanRingkasan() {
    document.getElementById("total-jadwal").textContent =
        jadwalKuliah.length;

    document.getElementById("total-notifikasi").textContent =
        daftarNotifikasi.length;
}

// HITUNG JADWAL HARI INI 🎀
function hitungJadwalHariIni() {
    const hariIni = new Date().toLocaleDateString("id-ID", {
        weekday: "long"
    });

    const jumlah = jadwalKuliah.filter(jadwal =>
        jadwal.hari.toLowerCase() === hariIni.toLowerCase()
    ).length;

    document.getElementById("jumlah-hari-ini").textContent =
        jumlah + " Jadwal";
}

// TAMPILKAN JADWAL MAHASISWA
function tampilkanJadwal() {
    const tempat = document.getElementById("jadwal-list");
    tempat.innerHTML = "";
    hitungJadwalHariIni();

    const daftarHari = [
        "Senin", "Selasa", "Rabu", "Kamis",
        "Jumat", "Sabtu", "Minggu"
    ];

    daftarHari.forEach(hari => {
        const jadwalHarian = jadwalKuliah.filter(
            jadwal => jadwal.hari.toLowerCase() === hari.toLowerCase()
        );

        let isiJadwal = "";

        if (jadwalHarian.length === 0) {
            isiJadwal = `
                <p class="empty-schedule">
                    Belum ada jadwal kuliah 🌷
                </p>
            `;
        } else {
            jadwalHarian.forEach(jadwal => {
                isiJadwal += `
                    <div class="menu-card">
                        <h3>📚 ${jadwal.mataKuliah}</h3>
                        <p>🕒 ${jadwal.waktu}</p>
                        <p>👩‍🎓 ${jadwal.kelas}</p>
                        <p>📍 ${jadwal.ruang}</p>
                    </div>
                `;
            });
        }

        tempat.innerHTML += `
            <div class="day-schedule">
                <h3 class="day-title">🌸 ${hari}</h3>
                <div class="day-courses">
                    ${isiJadwal}
                </div>
            </div>
        `;
    });
}

// TAMPILKAN JADWAL ADMIN
function tampilkanJadwalAdmin() {
    const tempat = document.getElementById("admin-jadwal-list");
    tempat.innerHTML = "";

    if (jadwalKuliah.length === 0) {
        tempat.innerHTML = "<p>Belum ada jadwal kuliah. 🌷</p>";
    }

    jadwalKuliah.forEach(jadwal => {
        tempat.innerHTML += `
            <div class="menu-card">
                <h3>📚 ${jadwal.mataKuliah}</h3>
                <p>📅 ${jadwal.hari}</p>
                <p>🕒 ${jadwal.waktu}</p>
                <p>👩‍🎓 ${jadwal.kelas}</p>
                <p>📍 ${jadwal.ruang}</p>

                <button onclick="editJadwal(${jadwal.id})">
                    ✏️ Edit
                </button>

                <button onclick="hapusJadwal(${jadwal.id})">
                    🗑️ Hapus
                </button>
            </div>
        `;
    });

    tampilkanRingkasan();
}

// TAMPILKAN NOTIFIKASI
function tampilkanNotifikasi() {
    const tempat = document.getElementById("notifikasi-list");

    if (daftarNotifikasi.length === 0) {
        tempat.innerHTML = `
            <div class="menu-card">
                <p>💗 Belum ada pemberitahuan.</p>
            </div>
        `;
    } else {
        tempat.innerHTML = daftarNotifikasi.map(pesan => `
            <div class="menu-card">
                <h3>🔔 Perubahan Jadwal</h3>
                <p>${pesan}</p>
            </div>
        `).join("");
    }

    tampilkanRingkasan();
}

// TAMBAH JADWAL KE SUPABASE
document.getElementById("form-jadwal").addEventListener("submit", async function(event) {
    event.preventDefault();

    const mataKuliah = document.getElementById("mata-kuliah").value.trim();
    const kelas = document.getElementById("nama-kelas").value.trim();
    const hari = document.getElementById("hari").value;
    const waktu = document.getElementById("waktu").value.trim();
    const ruang = document.getElementById("ruang").value.trim();

    const { error } = await supabaseClient
        .from("jadwal_kuliah")
        .insert([{
            mata_kuliah: mataKuliah,
            kelas: kelas,
            hari: hari,
            waktu: waktu,
            ruang: ruang
        }]);

    if (error) {
        alert("Gagal menambahkan jadwal: " + error.message);
        return;
    }

    this.reset();
    await muatDataDariSupabase();
    alert("Jadwal berhasil ditambahkan! 💗");
});

// EDIT JADWAL DI SUPABASE + KIRIM NOTIFIKASI
async function editJadwal(id) {
    const jadwal = jadwalKuliah.find(item => item.id === id);
    if (!jadwal) return;

    const hariBaru = prompt("Masukkan hari baru:", jadwal.hari);
    if (hariBaru === null || hariBaru.trim() === "") return;

    const waktuBaru = prompt("Masukkan waktu baru:", jadwal.waktu);
    if (waktuBaru === null || waktuBaru.trim() === "") return;

    const pesanPerubahan =
        `${jadwal.mataKuliah} (${jadwal.kelas}) berubah dari ${jadwal.hari}, ${jadwal.waktu} menjadi ${hariBaru.trim()}, ${waktuBaru.trim()}.`;

    const { error: updateError } = await supabaseClient
        .from("jadwal_kuliah")
        .update({
            hari: hariBaru.trim(),
            waktu: waktuBaru.trim()
        })
        .eq("id", id);

    if (updateError) {
        alert("Gagal memperbarui jadwal: " + updateError.message);
        return;
    }

    const { error: notifError } = await supabaseClient
        .from("notifikasi_jadwal")
        .insert([{ pesan: pesanPerubahan }]);

    if (notifError) {
        console.error("Gagal menyimpan notifikasi:", notifError.message);
    }

    await muatDataDariSupabase();
    alert("Jadwal berhasil diperbarui! 💗");
}

// HAPUS JADWAL DI SUPABASE
async function hapusJadwal(id) {
    const yakin = confirm("Yakin ingin menghapus jadwal ini?");
    if (!yakin) return;

    const { error } = await supabaseClient
        .from("jadwal_kuliah")
        .delete()
        .eq("id", id);

    if (error) {
        alert("Gagal menghapus jadwal: " + error.message);
        return;
    }

    await muatDataDariSupabase();
    alert("Jadwal berhasil dihapus! 💗");
}

// JAM DIGITAL LECORA 🎀
function perbaruiJam() {
    const sekarang = new Date();

    const jam = sekarang.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });

    const tanggal = sekarang.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    document.getElementById("jam-digital").textContent = jam;
    document.getElementById("tanggal-digital").textContent = tanggal;
}

perbaruiJam();
setInterval(perbaruiJam, 1000);

// KALENDER KULIAH LECORA 🎀
function tampilkanKalender() {
    const kalender = document.getElementById("kalender");
    const namaBulan = document.getElementById("nama-bulan");

    if (!kalender || !namaBulan) {
        return;
    }

    const sekarang = new Date();
    const tahun = sekarang.getFullYear();
    const bulan = sekarang.getMonth();

    namaBulan.textContent = sekarang.toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric"
    });

    const namaHari = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

    kalender.innerHTML = namaHari.map(hari =>
        `<div class="calendar-day-name">${hari}</div>`
    ).join("");

    const hariPertama = new Date(tahun, bulan, 1).getDay();
    const jumlahHari = new Date(tahun, bulan + 1, 0).getDate();

    for (let i = 0; i < hariPertama; i++) {
        kalender.innerHTML += `<div class="calendar-date empty"></div>`;
    }

    for (let tanggal = 1; tanggal <= jumlahHari; tanggal++) {
        const aktif = tanggal === sekarang.getDate() ? "today" : "";
        kalender.innerHTML += `
            <div class="calendar-date ${aktif}">${tanggal}</div>
        `;
    }
}

tampilkanKalender();

// ===================================
// LOGIN DAN DAFTAR AKUN LECORA 🎀
// ===================================

// DAFTAR MAHASISWA MPI 3E
const daftarMahasiswa = [
    "DELA PUTRI NUR ABDILAH",
    "VIENDRA PRATAMA KUSUMA",
    "SYEILA FASHA MAULIDIAH AULIA NIDA'AN KHOFIA",
    "VINA ANINDIA",
    "FAISAL KHOERUDIN",
    "AKBAR MAULANA",
    "MUHAMMAD AL-FAIZ",
    "RESA SITI AJAHRA",
    "FARRAH RIZKA RENNA FADILLAH",
    "NURANI RAHMAT DANI",
    "INDI FAHMATUN AMANAH",
    "AZIZAH",
    "TRIA WAROKA",
    "RAHMA FAUZIAWATI",
    "DELA FADILLA FAUZIAH",
    "IMAS NURHASANAH",
    "BUDI ARYA KUSUMA",
    "UUM UMNIATUNNISA",
    "SHOFIA DWI MAOLA",
    "DADANG DARNIYAH",
    "AUDIA PRAMUDITA",
    "FAUZIAH NURAULIA"
];

// DATA PENGGUNA YANG SEDANG LOGIN
let penggunaAktif = JSON.parse(localStorage.getItem("penggunaLecora")) || null;

// FUNGSI MEMBUKA DASHBOARD
function bukaDashboard(halaman) {
    localStorage.setItem(
        "penggunaLecora",
        JSON.stringify(penggunaAktif)
    );

    document.getElementById("halaman-login").style.display = "none";
    document.getElementById("halaman-daftar").style.display = "none";
    document.querySelector(".app").style.display = "flex";

    tampilkanHalaman(halaman);

    const sapaan = document.getElementById("sapaan-pengguna");
    if (sapaan && penggunaAktif) {
        sapaan.textContent = "Halo, " + penggunaAktif.nama + "! 🎀";
    }

    muatDataDariSupabase();
}

// LOGIN (CEK KE SUPABASE)
document.getElementById("form-login").addEventListener("submit", async function(e) {
    e.preventDefault();

    const email = document.getElementById("email-login").value.trim().toLowerCase();
    const password = document.getElementById("password-login").value;
    const role = document.getElementById("role-login").value;
    const tombolLogin = this.querySelector("button[type='submit']");

    if (role === "admin" && email === "admin@lecora.com" && password === "admin123") {
        penggunaAktif = {
            nama: "Administrator Lecora",
            email: email,
            role: "Admin"
        };
        bukaDashboard("admin");
        alert("Selamat datang, Admin! 💗");
        return;
    }

    if (role === "mahasiswa") {
        tombolLogin.disabled = true;
        tombolLogin.textContent = "MEMERIKSA AKUN...";

        const { data: akun, error } = await supabaseClient
            .from("akun_mahasiswa")
            .select("nama, email, password")
            .eq("email", email)
            .eq("password", password)
            .maybeSingle();

        tombolLogin.disabled = false;
        tombolLogin.textContent = "LOGIN 💗";

        if (error) {
            alert("Gagal terhubung ke server: " + error.message);
            return;
        }

        if (akun) {
            penggunaAktif = {
                nama: akun.nama,
                email: akun.email,
                role: "Mahasiswa"
            };
            bukaDashboard("mahasiswa");
            alert("Selamat datang, " + akun.nama + "! 💗");
            return;
        }
    }

    alert("Email atau password salah! Silakan coba lagi. 🌷");
});

// MENAMPILKAN DAFTAR NAMA MAHASISWA
const pilihanNama = document.getElementById("nama-daftar");

daftarMahasiswa.forEach(nama => {
    const pilihan = document.createElement("option");
    pilihan.value = nama;
    pilihan.textContent = nama;
    pilihanNama.appendChild(pilihan);
});

// PINDAH KE HALAMAN DAFTAR
function tampilkanDaftar() {
    const halamanLogin = document.getElementById("halaman-login");
    const halamanDaftar = document.getElementById("halaman-daftar");

    halamanLogin.style.display = "none";
    halamanDaftar.style.display = "flex";
    halamanDaftar.style.visibility = "visible";
    halamanDaftar.style.opacity = "1";

    return false;
}

// KEMBALI KE HALAMAN LOGIN
function tampilkanLogin() {
    document.getElementById("halaman-daftar").style.display = "none";
    document.getElementById("halaman-login").style.display = "flex";
}

// PROSES PENDAFTARAN MAHASISWA (SIMPAN KE SUPABASE)
document.getElementById("form-daftar").addEventListener("submit", async function(e) {
    e.preventDefault();

    const nama = document.getElementById("nama-daftar").value;
    const email = document.getElementById("email-daftar").value.trim().toLowerCase();
    const password = document.getElementById("password-daftar").value;
    const konfirmasi = document.getElementById("konfirmasi-password").value;
    const tombolDaftar = this.querySelector("button[type='submit']");

    if (password.length < 6) {
        alert("Password minimal 6 karakter!");
        return;
    }

    if (password !== konfirmasi) {
        alert("Konfirmasi password tidak cocok!");
        return;
    }

    tombolDaftar.disabled = true;
    tombolDaftar.textContent = "MENDAFTARKAN...";

    // Cek apakah nama atau email sudah terdaftar di Supabase
    const { data: sudahAda, error: cekError } = await supabaseClient
        .from("akun_mahasiswa")
        .select("id")
        .or(`nama.eq."${nama}",email.eq."${email}"`);

    if (cekError) {
        tombolDaftar.disabled = false;
        tombolDaftar.textContent = "DAFTAR 💗";
        alert("Gagal memeriksa data akun: " + cekError.message);
        return;
    }

    if (sudahAda && sudahAda.length > 0) {
        tombolDaftar.disabled = false;
        tombolDaftar.textContent = "DAFTAR 💗";
        alert("Nama mahasiswa atau email ini sudah terdaftar!");
        return;
    }

    // Simpan akun baru ke Supabase
    const { error: insertError } = await supabaseClient
        .from("akun_mahasiswa")
        .insert([{ nama: nama, email: email, password: password }]);

    tombolDaftar.disabled = false;
    tombolDaftar.textContent = "DAFTAR 💗";

    if (insertError) {
        alert("Pendaftaran gagal: " + insertError.message);
        return;
    }

    alert("Pendaftaran berhasil! Silakan login 💗");

    document.getElementById("form-daftar").reset();
    tampilkanLogin();
});

// MENAMPILKAN PROFIL PENGGUNA
function tampilkanProfil() {
    if (!penggunaAktif) return;

    document.getElementById("profil-nama").textContent =
        penggunaAktif.nama;

    document.getElementById("profil-email").textContent =
        penggunaAktif.email;

    document.getElementById("profil-role").textContent =
        penggunaAktif.role;

    document.getElementById("profil-keterangan").textContent =
        penggunaAktif.role === "Admin"
            ? "Pengelola Lecora"
            : "MPI 3E";

    tampilkanHalaman("profil");
}

// LOGOUT DARI LECORA
function logoutLecora() {
    const yakin = confirm("Yakin ingin keluar dari akun Lecora?");
    if (!yakin) return;

    penggunaAktif = null;
    localStorage.removeItem("penggunaLecora");

    document.querySelector(".app").style.display = "none";
    document.getElementById("halaman-login").style.display = "flex";

    document.getElementById("form-login").reset();
}

// EDIT PROFIL LECORA
function editProfil() {
    if (!penggunaAktif) return;

    const emailBaru = prompt("Masukkan email baru:", penggunaAktif.email);
    if (emailBaru === null || emailBaru.trim() === "") return;

    penggunaAktif.email = emailBaru.trim();
    localStorage.setItem("penggunaLecora", JSON.stringify(penggunaAktif));

    document.getElementById("profil-email").textContent =
        penggunaAktif.email;

    alert("Email berhasil diperbarui! 💗");
}

// MEMBUKA KEMBALI DASHBOARD SAAT HALAMAN DI-REFRESH
if (penggunaAktif) {
    const halamanTerakhir =
        penggunaAktif.role === "Admin" ? "admin" : "mahasiswa";

    bukaDashboard(halamanTerakhir);
}