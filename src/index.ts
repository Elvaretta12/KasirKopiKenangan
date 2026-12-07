// ======================================================================
// PROGRAM KASIR KOPI KENANGAN (berbasis terminal / CLI)
// Pengembangan UAS Pemrograman Dasar - Kelas T1-D / Kelompok 1
// ======================================================================

/// <reference types="node" />

// Mengimpor modul "readline" bawaan Node.js supaya program bisa membaca ketikan dari keyboard
import * as readline from "readline";

// Membuat objek "rl" yang menghubungkan input (keyboard) dan output (layar terminal)
const rl = readline.createInterface({
  input: process.stdin,   // sumber input: keyboard
  output: process.stdout, // tujuan output: layar terminal
});

// ----------------------------------------------------------------------
// DEKLARASI TIPE DATA (INTERFACE) - JOBDESK: ELVARETTA
// ----------------------------------------------------------------------
// Struktur data untuk menyimpan setiap transaksi ke dalam array
interface Transaksi {
  id: string;
  namaPelanggan: string;
  kategori: number;       // 1 = Kopi, 2 = Non-Kopi, 3 = Makanan
  namaMenu: string;
  hargaSatuan: number;
  ukuran: number;         // 1 = Regular, 2 = Large, 3 = Jumbo
  jumlah: number;
  isMember: boolean;
  metodeBayar: number;    // 1 = Tunai, 2 = E-Wallet, 3 = Kartu Debit
  namaMetode: string;
  subtotal: number;
  persenDiskon: number;
  nilaiDiskon: number;
  pajak: number;
  biayaAdmin: number;
  totalBayar: number;
}

// Struktur hasil kembalian dari fungsi perhitungan transaksi
interface HasilHitung {
  namaMenu: string;
  hargaSatuan: number;
  namaMetode: string;
  subtotal: number;
  persenDiskon: number;
  nilaiDiskon: number;
  pajak: number;
  biayaAdmin: number;
  totalBayar: number;
}

// ----------------------------------------------------------------------
// DATA TETAP (const) & DATA AWAL / SEED (let) - JOBDESK: ELVARETTA
// ----------------------------------------------------------------------
const NAMA_TOKO: string = "KOPI KENANGAN";   // nama toko (tipe string)
const PAJAK_PERSEN: number = 10;             // pajak 10% (tipe number)
const BIAYA_ADMIN_DEBIT: number = 1000;      // biaya admin kartu debit
const TAMBAHAN_LARGE: number = 4000;         // tambahan harga ukuran Large
const TAMBAHAN_JUMBO: number = 8000;         // tambahan harga ukuran Jumbo

// Penyimpanan data transaksi di memori (Array of Object) dengan 5 data awal (seed)
let daftarTransaksi: Transaksi[] = [
  {
    id: "TRX-001",
    namaPelanggan: "Budi",
    kategori: 1,
    namaMenu: "Es Kopi Susu",
    hargaSatuan: 20000,
    ukuran: 1,
    jumlah: 3,
    isMember: true,
    metodeBayar: 1,
    namaMetode: "Tunai",
    subtotal: 60000,
    persenDiskon: 5,
    nilaiDiskon: 3000,
    pajak: 5700,
    biayaAdmin: 0,
    totalBayar: 62700,
  },
  {
    id: "TRX-002",
    namaPelanggan: "Siti",
    kategori: 2,
    namaMenu: "Matcha Latte",
    hargaSatuan: 28000,
    ukuran: 2,
    jumlah: 1,
    isMember: false,
    metodeBayar: 2,
    namaMetode: "E-Wallet",
    subtotal: 28000,
    persenDiskon: 2,
    nilaiDiskon: 560,
    pajak: 2744,
    biayaAdmin: 0,
    totalBayar: 30200,
  },
  {
    id: "TRX-003",
    namaPelanggan: "Andi",
    kategori: 3,
    namaMenu: "Roti Bakar Cokelat",
    hargaSatuan: 18000,
    ukuran: 1,
    jumlah: 2,
    isMember: true,
    metodeBayar: 3,
    namaMetode: "Kartu Debit",
    subtotal: 36000,
    persenDiskon: 0,
    nilaiDiskon: 0,
    pajak: 3600,
    biayaAdmin: 1000,
    totalBayar: 40600,
  },
  {
    id: "TRX-004",
    namaPelanggan: "Dewi",
    kategori: 1,
    namaMenu: "Es Kopi Susu",
    hargaSatuan: 28000,
    ukuran: 3,
    jumlah: 4,
    isMember: true,
    metodeBayar: 2,
    namaMetode: "E-Wallet",
    subtotal: 112000,
    persenDiskon: 17,
    nilaiDiskon: 19040,
    pajak: 9296,
    biayaAdmin: 0,
    totalBayar: 102300,
  },
  {
    id: "TRX-005",
    namaPelanggan: "Raka",
    kategori: 2,
    namaMenu: "Matcha Latte",
    hargaSatuan: 24000,
    ukuran: 1,
    jumlah: 2,
    isMember: false,
    metodeBayar: 1,
    namaMetode: "Tunai",
    subtotal: 48000,
    persenDiskon: 0,
    nilaiDiskon: 0,
    pajak: 4800,
    biayaAdmin: 0,
    totalBayar: 52800,
  },
];

// Penghitung ID otomatis (dimulai dari 6 karena TRX-001 s.d. TRX-005 sudah ada)
let counterId: number = 6;

// ----------------------------------------------------------------------
// FUNGSI BANTU & FUNGSI PERHITUNGAN UTS - JOBDESK: ELVARETTA
// ----------------------------------------------------------------------
// Fungsi bantu "tanya": menampilkan pertanyaan lalu MENUNGGU jawaban user
function tanya(pertanyaan: string): Promise<string> {
  return new Promise((selesai) => {
    rl.question(pertanyaan, (jawaban) => {
      selesai(jawaban.trim());
    });
  });
}

// Fungsi bantu "formatRupiah": mengubah angka 22000 menjadi teks "Rp 22.000"
function formatRupiah(angka: number): string {
  return "Rp " + angka.toLocaleString("id-ID");
}

// Fungsi "hitungRincianTransaksi": membungkus seluruh logika perhitungan dari UTS
// Menerima parameter input transaksi dan mengembalikan objek HasilHitung
function hitungRincianTransaksi(
  kategori: number,
  jumlah: number,
  isMember: boolean,
  ukuran: number,
  metodeBayar: number
): HasilHitung {
  let namaMenu: string = "";
  let hargaSatuan: number = 0;
  let persenDiskon: number = 0;

  // SWITCH #1 (tingkat 1): menentukan menu dan harga berdasarkan kategori
  switch (kategori) {
    case 1: // ----- kategori Kopi -----
      namaMenu = "Es Kopi Susu";
      hargaSatuan = 20000;

      // IF #1 (tingkat 2): promo kopi khusus member
      if (isMember) {
        // IF #2 (tingkat 3): promo berlaku jika beli minimal 3 gelas
        if (jumlah >= 3) {
          // SWITCH #2 (tingkat 4): besar diskon tergantung ukuran gelas
          switch (ukuran) {
            case 1:
              persenDiskon += 5; // tambah diskon 5%
              break;
            case 2:
              persenDiskon += 10; // tambah diskon 10%
              break;
            case 3:
              persenDiskon += 15; // tambah diskon 15%
              break;
            default:
              persenDiskon += 0;
              break;
          }
        }
      }
      break;

    case 2: // ----- kategori Non-Kopi -----
      namaMenu = "Matcha Latte";
      hargaSatuan = 24000;
      break;

    case 3: // ----- kategori Makanan -----
      namaMenu = "Roti Bakar Cokelat";
      hargaSatuan = 18000;
      break;

    default:
      namaMenu = "Tidak Diketahui";
      hargaSatuan = 0;
      break;
  }

  // IF #3: menambah harga sesuai ukuran (khusus minuman)
  if (kategori === 1 || kategori === 2) {
    if (ukuran === 2) {
      hargaSatuan += TAMBAHAN_LARGE; // compound +=
    } else if (ukuran === 3) {
      hargaSatuan += TAMBAHAN_JUMBO; // compound +=
    }
  }

  let namaMetode: string = "";
  let biayaAdmin: number = 0;

  // SWITCH #3: menentukan aturan berdasarkan metode pembayaran
  switch (metodeBayar) {
    case 1:
      namaMetode = "Tunai";
      break;
    case 2:
      namaMetode = "E-Wallet";
      persenDiskon += 2; // promo e-wallet: diskon bertambah 2%
      break;
    case 3:
      namaMetode = "Kartu Debit";
      biayaAdmin = BIAYA_ADMIN_DEBIT;
      break;
    default:
      namaMetode = "Tidak Diketahui";
      break;
  }

  // Perhitungan subtotal, diskon, pajak, dan pembulatan ke atas kelipatan 100
  const subtotal: number = hargaSatuan * jumlah; // operator *
  const nilaiDiskon: number = Math.round((subtotal * persenDiskon) / 100); // operator /

  let totalSetelahDiskon: number = subtotal;
  totalSetelahDiskon -= nilaiDiskon; // compound -=

  const pajak: number = Math.round((totalSetelahDiskon * PAJAK_PERSEN) / 100);

  let totalBayar: number = totalSetelahDiskon + pajak; // operator +
  totalBayar += biayaAdmin; // compound +=

  const sisaPembulatan: number = totalBayar % 100; // operator %
  // IF #4: pembulatan ke atas kelipatan 100
  if (sisaPembulatan !== 0) {
    totalBayar += 100 - sisaPembulatan; // operator -
  }

  return {
    namaMenu,
    hargaSatuan,
    namaMetode,
    subtotal,
    persenDiskon,
    nilaiDiskon,
    pajak,
    biayaAdmin,
    totalBayar,
  };
}

// ----------------------------------------------------------------------
// FUNGSI VALIDASI & EVALUASI TRANSAKSI - JOBDESK: SAPTA (PROGRESS 2)
// ----------------------------------------------------------------------
// Fungsi bertipe (parameter & return boolean) untuk mengecek kelayakan promo & validasi nilai transaksi
function cekValidasiDanPromo(
  jumlah: number,
  totalBayar: number,
  isMember: boolean,
  metodeBayar: number
): boolean {
  // Variabel sementara untuk simulasi perhitungan poin/nilai dengan compound operator
  let poinReward: number = jumlah;
  poinReward *= 10; // compound *= (setiap 1 item mendapat 10 poin dasar)

  // Seleksi kondisi majemuk (operator logika && dan perbandingan > / >=)
  if (isMember && totalBayar >= 50000 && metodeBayar !== 1) {
    poinReward /= 2; // compound /= (penyesuaian rasio poin khusus transaksi non-tunai)
    return poinReward > 0;
  } else if (!isMember && jumlah <= 0) {
    // Operator logika ! (negasi) dan perbandingan <=
    return false;
  }

  return totalBayar > 0;
}

// ----------------------------------------------------------------------
// BAGIAN FITUR CRUD & SEARCH (KERANGKA PROGRESS 2)
// ----------------------------------------------------------------------
function cetakStrukTransaksi(trx: Transaksi, judulStruk: string): void {
  console.log("\n------------------------------------------");
  console.log("       " + judulStruk);
  console.log("------------------------------------------");
  console.log("ID Transaksi   : " + trx.id);
  console.log("Pelanggan      : " + trx.namaPelanggan + (trx.isMember ? " (Member)" : " (Non-Member)"));
  console.log("Menu           : " + trx.namaMenu + " x" + trx.jumlah);
  console.log("Harga Satuan   : " + formatRupiah(trx.hargaSatuan));
  console.log("Subtotal       : " + formatRupiah(trx.subtotal));
  console.log("Diskon (" + trx.persenDiskon + "%)   : -" + formatRupiah(trx.nilaiDiskon));
  console.log("PPN (10%)      : +" + formatRupiah(trx.pajak));
  console.log("Biaya Admin    : +" + formatRupiah(trx.biayaAdmin));
  console.log("TOTAL BAYAR    : " + formatRupiah(trx.totalBayar));
  console.log("Metode Bayar   : " + trx.namaMetode);

  // Mengecek kelayakan bonus poin menggunakan fungsi cekValidasiDanPromo
  const dapatBonusPoin: boolean = cekValidasiDanPromo(
    trx.jumlah,
    trx.totalBayar,
    trx.isMember,
    trx.metodeBayar
  );
  if (dapatBonusPoin && trx.isMember && trx.totalBayar >= 50000){
    console.log("Status Promo : Selamat Anda Mendapat Double Poin Reward Member!")
  } else {
    console.log("Status Promo : Transaksi Reguler (Poin Standar).");
  }
  console.log("------------------------------------------");
}

// Fitur Create (Jobdesk: Elvaretta - Diimplementasikan penuh pada Progress 3)
async function tambahTransaksi(): Promise<void> {
  console.log("\n==========================================");
  console.log("         TAMBAH TRANSAKSI BARU");
  console.log("==========================================");

  // 1. Input Nama Pelanggan
  const namaPelanggan: string = await tanya("Nama Pelanggan              : ");
  if (namaPelanggan === "") {
    console.log("Nama pelanggan tidak boleh kosong! Transaksi dibatalkan.");
    return;
  }

  // 2. Input Kategori Menu
  console.log("Kategori: 1 = Kopi | 2 = Non-Kopi | 3 = Makanan");
  const kategori: number = Number(await tanya("Pilih Kategori (1-3)      : "));
  if (isNaN(kategori) || kategori < 1 || kategori > 3) {
    console.log("Kategori tidak valid! Transaksi dibatalkan.");
    return;
  }

  // 3. Input Ukuran (khusus minuman, makanan otomatis 1 = Regular)
  let ukuran: number = 1;
  if (kategori === 1 || kategori === 2) {
    console.log("Ukuran  : 1 = Regular | 2 = Large (+Rp 4.000) | 3 = Jumbo (+Rp 8.000)");
    ukuran = Number(await tanya("Pilih Ukuran (1-3)        : "));
    if (isNaN(ukuran) || ukuran < 1 || ukuran > 3) {
      console.log("Ukuran tidak valid! Transaksi dibatalkan.");
      return;
    }
  }

  // 4. Input Jumlah Beli
  const jumlah: number = Number(await tanya("Jumlah Beli               : "));
  if (isNaN(jumlah) || jumlah <= 0 || !Number.isInteger(jumlah)) {
    console.log("Jumlah beli harus berupa bilangan bulat minimal 1! Transaksi dibatalkan.");
    return;
  }

  // 5. Input Status Member
  const inputMember: string = (await tanya("Apakah Member? (y/n)      : ")).toLowerCase();
  if (inputMember !== "y" && inputMember !== "n") {
    console.log("Input member tidak valid (harus y atau n)! Transaksi dibatalkan.");
    return;
  }
  const isMember: boolean = inputMember === "y";

  // 6. Input Metode Pembayaran
  console.log("Metode  : 1 = Tunai | 2 = E-Wallet (Diskon +2%) | 3 = Kartu Debit (+Admin Rp 1.000)");
  const metodeBayar: number = Number(await tanya("Pilih Metode Bayar (1-3)  : "));
  if (isNaN(metodeBayar) || metodeBayar < 1 || metodeBayar > 3) {
    console.log("Metode pembayaran tidak valid! Transaksi dibatalkan.");
    return;
  }

  // Memanggil fungsi perhitungan logika bisnis UTS
  const hasil: HasilHitung = hitungRincianTransaksi(
    kategori,
    jumlah,
    isMember,
    ukuran,
    metodeBayar
  );

  // Membuat ID otomatis dengan format TRX-006, TRX-007, dst.
  const idBaru: string = "TRX-" + String(counterId).padStart(3, "0");
  counterId++;

  // Menyusun objek transaksi baru sesuai interface Transaksi
  const transaksiBaru: Transaksi = {
    id: idBaru,
    namaPelanggan,
    kategori,
    namaMenu: hasil.namaMenu,
    hargaSatuan: hasil.hargaSatuan,
    ukuran,
    jumlah,
    isMember,
    metodeBayar,
    namaMetode: hasil.namaMetode,
    subtotal: hasil.subtotal,
    persenDiskon: hasil.persenDiskon,
    nilaiDiskon: hasil.nilaiDiskon,
    pajak: hasil.pajak,
    biayaAdmin: hasil.biayaAdmin,
    totalBayar: hasil.totalBayar,
  };

  // Menyimpan ke dalam array daftarTransaksi
  daftarTransaksi.push(transaksiBaru);

  cetakStrukTransaksi(transaksiBaru, "STRUK TRANSAKSI BERHASIL DISIMPAN");
}

// Fitur Read Semua Data (Jobdesk: Rasya - Diimplementasikan penuh pada Progress 4)
function cetakHeaderTabelTransaksi() : void {
  console.log(
    "ID".padEnd(10) +
    "Pelanggan".padEnd(18) +
    "Menu".padEnd(20) +
    "Qty".padEnd(6) +
    "Metode".padEnd(15) +
    "Total Bayar"
  );
  console.log("----------------------------------------------------------");
}

function tampilSemuaData(): void {
  console.log("\n=====================================================================================");
  console.log("                           DAFTAR SELURUH TRANSAKSI");
  console.log("=====================================================================================");

  if (daftarTransaksi.length === 0) {
    console.log("Belum ada data transaksi yang tersimpan.");
    return;
  }

  cetakHeaderTabelTransaksi();

  let totalPendapatan = 0;

  for (let i = 0; i < daftarTransaksi.length; i++) {
    const trx = daftarTransaksi[i];
    const labelMember = trx.isMember ? " (M)" : "";
    const namaTampil = (trx.namaPelanggan + labelMember).slice(0, 16);
    const menuTampil = trx.namaMenu.slice(0, 18);

    console.log(
      trx.id.padEnd(10) +
      namaTampil.padEnd(18) +
      menuTampil.padEnd(20) +
      String(trx.jumlah).padEnd(6) +
      String(trx.metodeBayar).padEnd(15) + 
      formatRupiah(trx.totalBayar)
    );

    totalPendapatan += trx.totalBayar;
  }

  console.log("-------------------------------------------------------------------------------------");
  console.log(`Total Data Transaksi : ${daftarTransaksi.length} transaksi`);
  console.log(`Total Pendapatan     : ${formatRupiah(totalPendapatan)}`);
  console.log("=====================================================================================\n");
}
async function tampilDetailById(): Promise<void> {
  console.log("\n----------------------------------------");
  console.log("     LIHAT DETAIL TRANSAKSI BY ID");
  console.log("----------------------------------------");

  if (daftarTransaksi.length === 0) {
    console.log("Belum ada data transaksi yang tersimpan.");
    return;
  }

  const inputId = await tanya("Masukkan ID Transaksi (contoh: TRX-001) : ");
  const idDicari = inputId.trim().toUpperCase();

  if (idDicari === "") {
    console.log("[Error] ID Transaksi tidak boleh kosong!");
    return;
  }

  const transaksiDitemukan = daftarTransaksi.find((trx) => trx.id === idDicari);

  if (!transaksiDitemukan) {
    console.log(`[Info] Transaksi dengan ID "${idDicari}" tidak ditemukan.`);
    return;
  }

  cetakStrukTransaksi(transaksiDitemukan, "DETAIL TRANSAKSI");
}

// Helper mencari posisi (index) transaksi berdasarkan ID untuk Update & Delete
async function cariIndexTransaksiById(judulMenu: string): Promise<number> {
  console.log("\n---------------------------------------------");
  console.log(`            ${judulMenu}`);
  console.log("---------------------------------------------");

  if (daftarTransaksi.length === 0) {
    console.log("[Info] Belum ada data transaksi tersimpan.");
    return -1;
  }

  const inputId = await tanya("Masukkan ID Transaksi (contoh: TRX-001) : ");
  const idDicari = inputId.trim().toUpperCase();

  if (idDicari === "") {
    console.log("[Error] ID Transaksi tidak boleh kosong!");
    return -1;
  }

  const index = daftarTransaksi.findIndex((trx) => trx.id.toUpperCase() === idDicari);

  if (index === -1) {
    console.log(`[Info] Transaksi dengan ID "${idDicari}" tidak ditemukan.`);
    return -1;
  }

  return index;
}

// Fitur Update Data (Jobdesk: Rasya - Progress 5)
async function ubahTransaksi(): Promise<void> {
  const index = await cariIndexTransaksiById("UBAH TRANSAKSI (UPDATE)");
  if (index === -1) {
    return;
  }

  const trxLama = daftarTransaksi[index];
  const labelUkuran = (uk: number): string =>
    uk === 1 ? "Regular" : uk === 2 ? "Large" : "Jumbo";

  console.log("\n--- Data Saat Ini ---");
  console.log(`ID Transaksi  : ${trxLama.id}`);
  console.log(`Pelanggan     : ${trxLama.namaPelanggan} (${trxLama.isMember ? "Member" : "Non-Member"})`);
  console.log(`Menu          : ${trxLama.namaMenu} [${trxLama.kategori}]`);
  console.log(`Jumlah        : ${trxLama.jumlah}`);
  if (trxLama.kategori === 1 || trxLama.kategori === 2) {
    console.log(`Ukuran        : ${trxLama.ukuran} (${labelUkuran(trxLama.ukuran)})`);
  }
  console.log(`Metode Bayar  : ${trxLama.namaMetode}`);
  console.log(`Total Bayar   : ${formatRupiah(trxLama.totalBayar)}`);
  console.log("---------------------------------------------");
  console.log("(Tekan Enter tanpa mengisi jika tidak ingin mengubah kolom)\n");

  // 1. Input Jumlah Baru (Opsional)
  let jumlahBaru = trxLama.jumlah;
  while (true) {
    const inputJumlah = await tanya(`Jumlah baru [${trxLama.jumlah}] : `);
    if (inputJumlah.trim() === "") {
      break;
    }
    const angkaJumlah = Number(inputJumlah.trim());
    if (!Number.isInteger(angkaJumlah) || angkaJumlah <= 0) {
      console.log("[Error] Jumlah harus berupa angka bulat lebih dari 0!");
      continue;
    }
    jumlahBaru = angkaJumlah;
    break;
  }

  // 2. Input Ukuran Baru (Khusus Minuman, Opsional)
  let ukuranBaru = trxLama.ukuran;
  let hargaSatuanBaru = trxLama.hargaSatuan;
  if (trxLama.kategori === 1 || trxLama.kategori === 2) {
    console.log("Ukuran: 1 = Regular | 2 = Large (+Rp 4.000) | 3 = Jumbo (+Rp 8.000)");
    while (true) {
      const inputUkuran = await tanya(`Ukuran baru [${trxLama.ukuran} - ${labelUkuran(trxLama.ukuran)}] : `);
      if (inputUkuran.trim() === "") {
        break;
      }
      const angkaUkuran = Number(inputUkuran.trim());
      if (angkaUkuran !== 1 && angkaUkuran !== 2 && angkaUkuran !== 3) {
        console.log("[Error] Pilih ukuran 1, 2, atau 3!");
        continue;
      }
      ukuranBaru = angkaUkuran;
      break;
    }
  }

  // 3. Input Metode Bayar Baru (Opsional)
  let metodeBaru = trxLama.metodeBayar;
  console.log("Metode: 1 = Tunai | 2 = E-Wallet (Diskon +2%) | 3 = Kartu Debit (+Admin Rp 1.000)");
  while (true) {
    const inputMetode = await tanya(`Metode bayar baru [${trxLama.metodeBayar}] : `);
    if (inputMetode.trim() === "") {
      break;
    }
    const angkaMetode = Number(inputMetode.trim());
    if (angkaMetode === 1) {
      metodeBaru = 1;
      break;
    } else if (angkaMetode === 2) {
      metodeBaru = 2;
      break;
    } else if (angkaMetode === 3) {
      metodeBaru = 3;
      break;
    } else {
      console.log("[Error] Pilih metode bayar 1, 2, atau 3!");
    }
  }

  // 4. Hitung ulang rincian & total bayar terbaru
  const hasilHitung = hitungRincianTransaksi(
    trxLama.kategori,
    jumlahBaru,
    trxLama.isMember,
    ukuranBaru,
    metodeBaru
  );
  hargaSatuanBaru = hasilHitung.hargaSatuan;

  // 5. Simpan pembaruan ke array daftarTransaksi
  daftarTransaksi[index] = {
    ...trxLama,
    ukuran: ukuranBaru,
    hargaSatuan: hargaSatuanBaru,
    jumlah: jumlahBaru,
    metodeBayar: metodeBaru,
    namaMetode: hasilHitung.namaMetode,
    subtotal: hasilHitung.subtotal,
    persenDiskon: hasilHitung.persenDiskon,
    nilaiDiskon: hasilHitung.nilaiDiskon,
    pajak: hasilHitung.pajak,
    biayaAdmin: hasilHitung.biayaAdmin,
    totalBayar: hasilHitung.totalBayar,
  };

  console.log(`\n[Sukses] Transaksi ${trxLama.id} berhasil diperbarui!`);
  cetakStrukTransaksi(daftarTransaksi[index], "STRUK TRANSAKSI SETELAH UPDATE");
}

// Fitur Delete Data (Jobdesk: Sapta - Progress 5)
async function hapusTransaksi(): Promise<void> {
  const index = await cariIndexTransaksiById("HAPUS TRANSAKSI (DELETE)");
  if (index === -1) {
    return;
  }

  const target = daftarTransaksi[index];

  console.log("\n--- Ringkasan Transaksi yang Akan Dihapus ---");
  console.log(`ID Transaksi  : ${target.id}`);
  console.log(`Pelanggan     : ${target.namaPelanggan} (${target.isMember ? "Member" : "Non-Member"})`);
  console.log(`Menu          : ${target.namaMenu} x${target.jumlah}`);
  console.log(`Metode Bayar  : ${target.metodeBayar}`);
  console.log(`Total Bayar   : ${formatRupiah(target.totalBayar)}`);
  console.log("---------------------------------------------");

  while (true) {
    const konfirmasi = await tanya("Yakin ingin menghapus transaksi ini? (Y/N) : ");
    const jawaban = konfirmasi.trim().toUpperCase();

    if (jawaban === "Y") {
      const [terhapus] = daftarTransaksi.splice(index, 1);
      console.log(`\n[Sukses] Transaksi ${terhapus.id} (${terhapus.namaPelanggan}) berhasil dihapus.`);
      console.log(`Sisa data transaksi saat ini: ${daftarTransaksi.length} transaksi.`);
      break;
    } else if (jawaban === "N") {
      console.log("\n[Batal] Penghapusan transaksi dibatalkan. Data tetap tersimpan.");
      break;
    } else {
      console.log("[Error] Masukkan huruf Y untuk Ya atau N untuk Tidak!");
    }
  }
}

// Helper mencetak tabel hasil pencarian transaksi (Jobdesk: Elvaretta - Progress 6)
function cetakHasilPencarian(hasil: Transaksi[], keteranganFilter: string): void {
  console.log("\n=====================================================================================");
  console.log(`   HASIL PENCARIAN TRANSAKSI (${keteranganFilter})`);
  console.log("=====================================================================================");

  if (hasil.length === 0) {
    console.log("[Info] Tidak ada transaksi yang sesuai dengan kriteria pencarian.");
    console.log("=====================================================================================\n");
    return;
  }

  cetakHeaderTabelTransaksi();

  let totalNilai = 0;
  for (let i = 0; i < hasil.length; i++) {
    const trx = hasil[i];
    const labelMember = trx.isMember ? " (M)" : "";
    const namaTampil = (trx.namaPelanggan + labelMember).slice(0, 16);
    const menuTampil = trx.namaMenu.slice(0, 18);

    console.log(
      trx.id.padEnd(10) +
      namaTampil.padEnd(18) +
      menuTampil.padEnd(20) +
      String(trx.jumlah).padEnd(6) +
      trx.namaMetode.padEnd(15) +
      formatRupiah(trx.totalBayar)
    );

    totalNilai += trx.totalBayar;
  }

  console.log("-------------------------------------------------------------------------------------");
  console.log(`Ditemukan            : ${hasil.length} transaksi`);
  console.log(`Total Nominal Hasil  : ${formatRupiah(totalNilai)}`);
  console.log("=====================================================================================\n");
}

// Fitur Search Data Lengkap (Jobdesk: Rasya & Sapta - Progress 6)
async function cariTransaksi(): Promise<void> {
  console.log("\n---------------------------------------------");
  console.log("         CARI TRANSAKSI (SEARCH)");
  console.log("---------------------------------------------");

  if (daftarTransaksi.length === 0) {
    console.log("[Info] Belum ada data transaksi yang tersimpan.");
    return;
  }

  console.log("Mode Pencarian:");
  console.log("1. Cari berdasarkan Kata Kunci (Nama Pelanggan / Menu)");
  console.log("2. Filter berdasarkan Kategori Menu (Kopi / Non-Kopi / Makanan)");
  console.log("3. Filter berdasarkan Status Member (Member / Non-Member)");
  console.log("4. Pencarian Kombinasi (Kata Kunci + Filter Kategori)");
  console.log("5. Filter berdasarkan Metode Pembayaran (Tunai / E-Wallet / Kartu Debit)");

  const pilihanCari = await tanya("Pilih mode pencarian (1-5) : ");

  if (pilihanCari === "1") {
    const keyword = (await tanya("Masukkan kata kunci (nama pelanggan / menu) : ")).toLowerCase();
    if (keyword === "") {
      console.log("[Error] Kata kunci pencarian tidak boleh kosong!");
      return;
    }

    const hasil = daftarTransaksi.filter(
      (trx) =>
        trx.namaPelanggan.toLowerCase().includes(keyword) ||
        trx.namaMenu.toLowerCase().includes(keyword)
    );
    cetakHasilPencarian(hasil, `Kata Kunci: "${keyword}"`);

  } else if (pilihanCari === "2") {
    console.log("Kategori: 1 = Kopi | 2 = Non-Kopi | 3 = Makanan");
    const kat = Number(await tanya("Pilih Kategori (1-3) : "));
    if (kat !== 1 && kat !== 2 && kat !== 3) {
      console.log("[Error] Pilihan kategori tidak valid!");
      return;
    }

    const namaKat = kat === 1 ? "Kopi" : kat === 2 ? "Non-Kopi" : "Makanan";
    const hasil = daftarTransaksi.filter((trx) => trx.kategori === kat);
    cetakHasilPencarian(hasil, `Kategori: ${namaKat}`);

  } else if (pilihanCari === "3") {
    const status = (await tanya("Filter status member? (y = Member / n = Non-Member) : ")).toLowerCase();
    if (status !== "y" && status !== "n") {
      console.log("[Error] Masukkan huruf y atau n!");
      return;
    }

    const targetMember = status === "y";
    const hasil = daftarTransaksi.filter((trx) => trx.isMember === targetMember);
    cetakHasilPencarian(hasil, targetMember ? "Status: Member" : "Status: Non-Member");

  } else if (pilihanCari === "4") {
    const keyword = (await tanya("Masukkan kata kunci pelanggan/menu (kosongkan jika semua) : ")).toLowerCase();
    console.log("Kategori: 0 = Semua | 1 = Kopi | 2 = Non-Kopi | 3 = Makanan");
    const kat = Number(await tanya("Pilih Filter Kategori (0-3) : "));
    if (isNaN(kat) || kat < 0 || kat > 3) {
      console.log("[Error] Pilihan kategori tidak valid!");
      return;
    }

    const hasil = daftarTransaksi.filter((trx) => {
      const cocokKeyword =
        keyword === "" ||
        trx.namaPelanggan.toLowerCase().includes(keyword) ||
        trx.namaMenu.toLowerCase().includes(keyword);
      const cocokKategori = kat === 0 || trx.kategori === kat;
      return cocokKeyword && cocokKategori;
    });

    const labelKat = kat === 0 ? "Semua Kategori" : kat === 1 ? "Kopi" : kat === 2 ? "Non-Kopi" : "Makanan";
    cetakHasilPencarian(hasil, `Kata Kunci: "${keyword || "-"}" + ${labelKat}`);

  } else if (pilihanCari === "5") {
    console.log("Metode: 1 = Tunai | 2 = E-Wallet | 3 = Kartu Debit");
    const metode = Number(await tanya("Pilih Metode Pembayaran (1-3) : "));
    if (metode !== 1 && metode !== 2 && metode !== 3) {
      console.log("[Error] Pilihan metode pembayaran tidak valid!");
      return;
    }

    const namaMetode = metode === 1 ? "Tunai" : metode === 2 ? "E-Wallet" : "Kartu Debit";
    const hasil = daftarTransaksi.filter((trx) => trx.metodeBayar === metode);
    cetakHasilPencarian(hasil, `Metode Bayar: ${namaMetode}`);

  } else {
    console.log("[Error] Pilihan mode pencarian tidak valid!");
  }
}

// ----------------------------------------------------------------------
// MENU UTAMA BERULANG (LOOP) - JOBDESK: ELVARETTA (PROGRESS 2)
// ----------------------------------------------------------------------
async function main(): Promise<void> {
  // Variabel boolean untuk mengontrol perulangan menu utama
  let programBerjalan: boolean = true;

  // Perulangan while: menu terus tampil sampai user memilih 0 (Keluar)
  while (programBerjalan) {
    console.log("\n==========================================");
    console.log("        SELAMAT DATANG DI " + NAMA_TOKO);
    console.log("==========================================");
    console.log("1. Tambah Transaksi Baru (Create)");
    console.log("2. Lihat Semua Transaksi (Read)");
    console.log("3. Lihat Detail Transaksi by ID (Read)");
    console.log("4. Ubah Transaksi (Update)");
    console.log("5. Hapus Transaksi (Delete)");
    console.log("6. Cari Transaksi (Search)");
    console.log("0. Keluar Program");
    console.log("==========================================");

    const inputMenu: string = await tanya("Pilih menu (0-6) : ");
    const pilihanMenu: number = Number(inputMenu);

    // IF #5: validasi input menu (tidak boleh kosong, bukan NaN, dan harus 0-6)
    if (inputMenu === "" || isNaN(pilihanMenu) || pilihanMenu < 0 || pilihanMenu > 6) {
      console.log("Pilihan tidak valid! Silakan masukkan angka 0 sampai 6.");
      continue; // kembali ke awal perulangan while
    }

    // SWITCH #4: mengarahkan eksekusi sesuai menu yang dipilih
    switch (pilihanMenu) {
      case 1:
        await tambahTransaksi();
        break;
      case 2:
        tampilSemuaData();
        break;
      case 3:
        await tampilDetailById();
        break;
      case 4:
        await ubahTransaksi();
        break;
      case 5:
        await hapusTransaksi();
        break;
      case 6:
        await cariTransaksi();
        break;
      case 0:
        console.log("\n==========================================");
        console.log("   Terima kasih, sampai jumpa kembali!");
        console.log("==========================================");
        programBerjalan = false; // menghentikan perulangan while
        break;
      default:
        console.log("Pilihan menu tidak tersedia.");
        break;
    }
  }

  rl.close(); // menutup pembacaan input karena program selesai
}

// Memanggil fungsi main agar program mulai berjalan
main();