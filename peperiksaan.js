/**
 * ============================================================================
 * SRIAS - FASA 5: PEPERIKSAAN, GRED DAN SLIP
 * Fail: Peperiksaan.gs  (fail skrip kelima dalam projek Apps Script)
 *
 * - Admin: sesi peperiksaan, subjek, skala gred (nama gred dan markah minimum ditetapkan sendiri).
 * - Guru dan Admin: kemasukan markah (guru hanya bagi kelas seliaan).
 * - Slip peperiksaan: Admin, guru kelas, dan ibu bapa (selepas diterbitkan dan tidak ditahan).
 * Gred dikira daripada skala; apabila sesi Dikunci atau Diterbitkan, skala disalin (snapshot)
 * supaya perubahan skala kemudian tidak mengubah slip yang telah dikeluarkan.
 * ============================================================================
 */

const STATUS_SESI = { BUKA: 'Buka Kemasukan', KUNCI: 'Dikunci', TERBIT: 'Diterbitkan' };
const SKALA_LALAI = [
  { Nama_Gred: 'A', Markah_Min: 80, Keterangan: 'Cemerlang', Lulus: 'Ya' },
  { Nama_Gred: 'B', Markah_Min: 65, Keterangan: 'Kepujian', Lulus: 'Ya' },
  { Nama_Gred: 'C', Markah_Min: 50, Keterangan: 'Baik', Lulus: 'Ya' },
  { Nama_Gred: 'D', Markah_Min: 40, Keterangan: 'Memuaskan', Lulus: 'Ya' },
  { Nama_Gred: 'E', Markah_Min: 0, Keterangan: 'Perlu Bimbingan', Lulus: 'Tidak' }
];
const HAD_SLIP = 80;
const HAD_SKALA = 12;

function jalankanTindakanPeperiksaan_(t, token, d) {
  switch (t) {
    case 'senaraiSesi':       return apiSenaraiSesi(token);
    case 'simpanSesi':        return apiSimpanSesi(token, d);
    case 'tukarStatusSesi':   return apiTukarStatusSesi(token, d);
    case 'padamSesi':         return apiPadamSesi(token, d);
    case 'senaraiSubjek':     return apiSenaraiSubjek(token);
    case 'simpanSubjek':      return apiSimpanSubjek(token, d);
    case 'padamSubjek':       return apiPadamSubjek(token, d);
    case 'ambilSkala':        return apiAmbilSkala(token);
    case 'simpanSkala':       return apiSimpanSkala(token, d);
    case 'senaraiKelas':      return apiSenaraiKelas(token);
    case 'ambilMarkah':       return apiAmbilMarkah(token, d);
    case 'simpanMarkah':      return apiSimpanMarkah(token, d);
    case 'dataSlip':          return apiDataSlip(token, d);
    case 'jadualMarkah':      return apiJadualMarkah(token, d);
    default:                  return undefined;
  }
}

/* ===== Utiliti ===== */
function kunciKelas_(darjah, kelas) { return normNama_(String(darjah == null ? '' : darjah) + ' ' + String(kelas == null ? '' : kelas)); }

/** Pegawai (Admin atau Guru). Kelas seliaan dibaca semula daripada pangkalan data supaya perubahan Admin terus berkuat kuasa. */
function pegawai_(token) {
  const s = sahkanSesi_(token, ['Admin', 'Guru']);
  const u = bacaJadual_('Pengguna').find(function (x) { return x.ID_Pengguna === s.ID_Pengguna; });
  return { ID_Pengguna: s.ID_Pengguna, Peranan: s.Peranan, Kelas_Seliaan: u ? String(u.Kelas_Seliaan || '') : '' };
}

function kelasBoleh_(p, darjah, kelas) {
  if (p.Peranan === 'Admin') return true;
  const s = normNama_(p.Kelas_Seliaan);
  return s === 'SEMUA' || (s !== '' && s === kunciKelas_(darjah, kelas));
}

function darjahTerlibat_(sesiRow, darjah) {
  const s = normNama_(sesiRow.Darjah_Terlibat || 'SEMUA');
  return s === 'SEMUA' || s === '' || s.split(/[,;]/).map(function (x) { return x.trim(); }).indexOf(normNama_(darjah)) > -1;
}

function bacaSkala_() {
  const rows = bacaJadual_('Skala_Gred').map(function (r) {
    return { Nama_Gred: String(r.Nama_Gred), Markah_Min: Number(r.Markah_Min), Keterangan: String(r.Keterangan || ''), Lulus: r.Lulus === 'Ya' ? 'Ya' : 'Tidak' };
  }).filter(function (r) { return r.Nama_Gred !== '' && isFinite(r.Markah_Min); });
  rows.sort(function (a, b) { return b.Markah_Min - a.Markah_Min; });
  return rows.length ? rows : SKALA_LALAI.slice();
}

function skalaSesi_(sesiRow) {
  if (sesiRow && sesiRow.Skala_JSON) {
    try { const j = JSON.parse(sesiRow.Skala_JSON); if (Array.isArray(j) && j.length) { j.sort(function (a, b) { return b.Markah_Min - a.Markah_Min; }); return j; } } catch (e) { /* guna skala semasa */ }
  }
  return bacaSkala_();
}

function gredDaripada_(markah, skala) {
  for (let i = 0; i < skala.length; i++) { if (markah >= skala[i].Markah_Min - 1e-9) return skala[i]; }
  return skala[skala.length - 1];
}

/** purata = peratus (markah / markah penuh x 100). Bagi markah penuh 100, sama dengan purata biasa. Subjek gred sahaja (teks) tidak dikira. */
function penuhSesi_(sesiRow) { const n = Number(sesiRow && sesiRow.Markah_Penuh); return n > 0 ? n : 100; }
function jumlahPurata_(peta, penuh) {
  penuh = penuh > 0 ? penuh : 100;
  let j = 0, n = 0;
  Object.keys(peta).forEach(function (k) { if (typeof peta[k] === 'number') { j += peta[k]; n++; } });
  return { jumlah: r2_(j), purata: n ? r2_(j / (n * penuh) * 100) : null, bil: n, penuh: n * penuh };
}

function parsMarkah_(m) {
  try { const o = JSON.parse(m.Markah_Subjek_JSON || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
}

/** Konteks bacaan (satu kali bagi setiap permintaan). */
function konteksPeperiksaan_() {
  return {
    pelajar: bacaJadual_('Pelajar').filter(function (p) { return p.Status_Pelajar === 'Aktif'; }),
    markah: bacaJadual_('Markah_Peperiksaan'),
    subjek: pemetaan_(bacaJadual_('Subjek_KAFA'), 'Kod_Subjek'),
    senaraiSubjek: bacaJadual_('Subjek_KAFA'),
    cache: {}
  };
}

/** Ringkasan satu kelas bagi satu sesi: markah, jumlah, purata, gred dan kedudukan. */
function ringkasKelas_(k, sesiRow, darjah, kelas) {
  const kunci = sesiRow.ID_Sesi_Exam + '|' + kunciKelas_(darjah, kelas);
  if (k.cache[kunci]) return k.cache[kunci];
  const skala = skalaSesi_(sesiRow);
  const markahPeta = {};
  k.markah.forEach(function (m) { if (m.ID_Sesi_Exam === sesiRow.ID_Sesi_Exam) markahPeta[m.ID_Pelajar] = m; });
  const senarai = k.pelajar.filter(function (p) { return kunciKelas_(p.Darjah, p.Kelas) === kunciKelas_(darjah, kelas); }).map(function (p) {
    const m = markahPeta[p.ID_Pelajar];
    const peta = m ? parsMarkah_(m) : {};
    const jp = jumlahPurata_(peta, penuhSesi_(sesiRow));
    const g = jp.purata === null ? null : gredDaripada_(jp.purata, skala);
    return { ID_Pelajar: p.ID_Pelajar, No_Matrik: String(p.No_Matrik), Nama_Pelajar: p.Nama_Pelajar, Darjah: String(p.Darjah), Kelas: p.Kelas || '',
      markah: peta, ulasan: m ? String(m.Ulasan_Guru || '') : '', ada: !!m, jumlah: jp.jumlah, purata: jp.purata, jumlahPenuh: jp.penuh,
      gred: g ? g.Nama_Gred : '', keterangan: g ? g.Keterangan : '', lulus: g ? g.Lulus === 'Ya' : null, kedudukan: null };
  }).sort(function (a, b) { return a.Nama_Pelajar < b.Nama_Pelajar ? -1 : 1; });
  const ranking = senarai.filter(function (s) { return s.purata !== null; }).sort(function (a, b) { return b.purata - a.purata; });
  ranking.forEach(function (s, i) { s.kedudukan = i > 0 && ranking[i - 1].purata === s.purata ? ranking[i - 1].kedudukan : i + 1; });
  const hasil = { senarai: senarai, bilBerkedudukan: ranking.length, skala: skala };
  k.cache[kunci] = hasil;
  return hasil;
}

function bangunSlip_(k, sesiRow, pelajarRow) {
  const kls = ringkasKelas_(k, sesiRow, pelajarRow.Darjah, pelajarRow.Kelas);
  const s = kls.senarai.find(function (x) { return x.ID_Pelajar === pelajarRow.ID_Pelajar; });
  if (!s || !s.ada || !Object.keys(s.markah).length) return null;
  const urutan = k.senaraiSubjek.map(function (x) { return x.Kod_Subjek; });
  const kod = Object.keys(s.markah).sort(function (a, b) { return urutan.indexOf(a) - urutan.indexOf(b); });
  return {
    ID_Pelajar: s.ID_Pelajar, Nama_Pelajar: s.Nama_Pelajar, No_Matrik: s.No_Matrik, Darjah: s.Darjah, Kelas: s.Kelas,
    ID_Sesi: sesiRow.ID_Sesi_Exam, Peperiksaan: sesiRow.Nama_Peperiksaan, Tahun: sesiRow.Tahun,
    Subjek: kod.map(function (c) {
      const v = s.markah[c], penuh = penuhSesi_(sesiRow);
      const gredSahaja = typeof v === 'string' && v !== 'TH';
      const g = typeof v === 'number' ? gredDaripada_(v / penuh * 100, kls.skala) : (gredSahaja ? kls.skala.find(function (x) { return x.Nama_Gred === v; }) : null);
      return { Kod: c, Nama: k.subjek[c] ? k.subjek[c].Nama_Subjek : c, Jawi: k.subjek[c] ? String(k.subjek[c].Nama_Jawi || '') : '',
        Markah: gredSahaja ? '-' : v, Gred: g ? g.Nama_Gred : (gredSahaja ? v : 'TH'), Keterangan: g ? g.Keterangan : 'Tidak Hadir', Lulus: g ? g.Lulus === 'Ya' : null };
    }),
    MarkahPenuh: penuhSesi_(sesiRow), JumlahPenuh: s.jumlahPenuh, Guru_Kelas: guruKelas_(pelajarRow.Darjah, pelajarRow.Kelas),
    Jumlah: s.jumlah, Purata: s.purata, Gred: s.gred, Keterangan: s.keterangan, Lulus: s.lulus, Kedudukan: s.kedudukan, JumlahPelajar: kls.bilBerkedudukan,
    Ulasan: s.ulasan, Skala: kls.skala
  };
}

/** Isi skala gred lalai jika helaian kosong. */
function semaiSkala_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Skala_Gred');
  if (sheet && sheet.getLastRow() < 2) {
    tambahBanyakBaris_(sheet, SKALA_LALAI.map(function (b, i) { return { ID_Gred: 'GRD-' + pad_(i + 1, 2), Nama_Gred: b.Nama_Gred, Markah_Min: b.Markah_Min, Keterangan: b.Keterangan, Lulus: b.Lulus }; }));
  }
}

/* ===== SKALA GRED ===== */
function apiAmbilSkala(token) {
  pegawai_(token);
  return { ok: true, data: bacaSkala_() };
}

function apiSimpanSkala(token, d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sesi = sahkanSesi_(token, ['Admin']);
    const masuk = Array.isArray(d.data) ? d.data : [];
    if (!masuk.length || masuk.length > HAD_SKALA) return { ok: false, mesej: 'Skala mesti mempunyai 1 hingga ' + HAD_SKALA + ' gred.' };
    const nama = {}, min = {}, baris = [];
    for (let i = 0; i < masuk.length; i++) {
      const n = String(masuk[i].Nama_Gred || '').trim().substring(0, 25), m = Number(masuk[i].Markah_Min);
      if (!n) return { ok: false, mesej: 'Baris ' + (i + 1) + ': nama gred diperlukan.' };
      if (!isFinite(m) || m < 0 || m > 100) return { ok: false, mesej: 'Baris ' + (i + 1) + ': markah minimum mestilah antara 0 dan 100.' };
      if (nama[n.toLowerCase()]) return { ok: false, mesej: 'Nama gred "' + n + '" digunakan lebih daripada sekali.' };
      if (min[m]) return { ok: false, mesej: 'Markah minimum ' + m + ' digunakan lebih daripada sekali.' };
      nama[n.toLowerCase()] = true; min[m] = true;
      baris.push({ Nama_Gred: n, Markah_Min: r2_(m), Keterangan: String(masuk[i].Keterangan || '').trim().substring(0, 40), Lulus: masuk[i].Lulus === 'Ya' || masuk[i].Lulus === true ? 'Ya' : 'Tidak' });
    }
    if (!min[0]) return { ok: false, mesej: 'Mesti ada satu gred dengan markah minimum 0 supaya semua markah mempunyai gred.' };
    baris.sort(function (a, b) { return b.Markah_Min - a.Markah_Min; });
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Skala_Gred');
    const akhir = sheet.getLastRow();
    if (akhir > 1) sheet.getRange(2, 1, akhir - 1, sheet.getLastColumn()).clearContent();
    tambahBanyakBaris_(sheet, baris.map(function (b, i) { return { ID_Gred: 'GRD-' + pad_(i + 1, 2), Nama_Gred: b.Nama_Gred, Markah_Min: b.Markah_Min, Keterangan: b.Keterangan, Lulus: b.Lulus }; }));
    catatAudit_(sesi.ID_Pengguna, sesi.Peranan, 'Peperiksaan', 'Kemaskini Skala Gred', '-', baris.map(function (b) { return b.Nama_Gred + '>=' + b.Markah_Min; }).join(', ').substring(0, 200));
    return { ok: true, mesej: 'Skala gred disimpan. Sesi yang telah Dikunci atau Diterbitkan kekal menggunakan skala asalnya.' };
  } finally {
    lock.releaseLock();
  }
}

/* ===== SESI PEPERIKSAAN ===== */
function apiSenaraiSesi(token) {
  pegawai_(token);
  const bil = {};
  bacaJadual_('Markah_Peperiksaan').forEach(function (m) { bil[m.ID_Sesi_Exam] = (bil[m.ID_Sesi_Exam] || 0) + 1; });
  return { ok: true, data: bacaJadual_('Sesi_Peperiksaan').map(function (s) {
    return { ID_Sesi_Exam: s.ID_Sesi_Exam, Tahun: s.Tahun, Nama_Peperiksaan: s.Nama_Peperiksaan, Darjah_Terlibat: String(s.Darjah_Terlibat || 'SEMUA'),
      Tarikh_Mula: teksTarikh_(s.Tarikh_Mula), Tarikh_Tamat: teksTarikh_(s.Tarikh_Tamat), Status_Kunci: s.Status_Kunci || STATUS_SESI.BUKA, Markah_Penuh: penuhSesi_(s), Ada_Skala: !!s.Skala_JSON, Bil_Markah: bil[s.ID_Sesi_Exam] || 0 };
  }) };
}

function apiSimpanSesi(token, d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sesi = sahkanSesi_(token, ['Admin']);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sesi_Peperiksaan');
    const senarai = bacaJadual_('Sesi_Peperiksaan');
    const nama = normNama_(d.Nama_Peperiksaan), tahun = parseInt(d.Tahun, 10);
    let darjah = normNama_(d.Darjah_Terlibat || 'SEMUA');
    if (darjah !== 'SEMUA') darjah = darjah.split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean).join(', ') || 'SEMUA';
    const penuh = Number(d.Markah_Penuh || 100);
    if (!(penuh >= 1 && penuh <= 100)) return { ok: false, mesej: 'Markah penuh mestilah antara 1 hingga 100.' };
    const mula = String(d.Tarikh_Mula || ''), tamat = String(d.Tarikh_Tamat || '');
    if (nama.length < 3) return { ok: false, mesej: 'Nama peperiksaan adalah wajib.' };
    if (!(tahun >= 2000 && tahun <= 2100)) return { ok: false, mesej: 'Tahun tidak sah.' };
    if ((mula && !tarikhSah_(mula)) || (tamat && !tarikhSah_(tamat))) return { ok: false, mesej: 'Tarikh tidak sah.' };
    if (d.ID_Sesi_Exam) {
      const r = senarai.find(function (x) { return x.ID_Sesi_Exam === d.ID_Sesi_Exam; });
      if (!r) return { ok: false, mesej: 'Sesi tidak ditemui.' };
      tulisMedan_(sheet, r._rowIndex, { Tahun: tahun, Nama_Peperiksaan: nama, Darjah_Terlibat: darjah, Tarikh_Mula: mula, Tarikh_Tamat: tamat, Markah_Penuh: penuh });
      catatAudit_(sesi.ID_Pengguna, sesi.Peranan, 'Peperiksaan', 'Kemaskini Sesi', r.ID_Sesi_Exam, nama);
      return { ok: true, mesej: 'Sesi peperiksaan dikemaskini.' };
    }
    const id = 'EXM-' + pad_(nomborBerikut_(senarai, 'ID_Sesi_Exam', 'EXM-'), 3);
    tambahBaris_(sheet, { ID_Sesi_Exam: id, Tahun: tahun, Nama_Peperiksaan: nama, Darjah_Terlibat: darjah, Tarikh_Mula: mula, Tarikh_Tamat: tamat, Status_Kunci: STATUS_SESI.BUKA, Skala_JSON: '', Markah_Penuh: penuh });
    catatAudit_(sesi.ID_Pengguna, sesi.Peranan, 'Peperiksaan', 'Tambah Sesi', id, nama);
    return { ok: true, mesej: 'Sesi ' + id + ' ditambah dan dibuka untuk kemasukan markah.' };
  } finally {
    lock.releaseLock();
  }
}

function apiTukarStatusSesi(token, d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sesi = sahkanSesi_(token, ['Admin']);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sesi_Peperiksaan');
    const r = bacaJadual_('Sesi_Peperiksaan').find(function (x) { return x.ID_Sesi_Exam === d.id; });
    if (!r) return { ok: false, mesej: 'Sesi tidak ditemui.' };
    if ([STATUS_SESI.BUKA, STATUS_SESI.KUNCI, STATUS_SESI.TERBIT].indexOf(d.status) === -1) return { ok: false, mesej: 'Status tidak sah.' };
    if (d.status === STATUS_SESI.TERBIT) {
      const ada = bacaJadual_('Markah_Peperiksaan').some(function (m) { return m.ID_Sesi_Exam === r.ID_Sesi_Exam; });
      if (!ada) return { ok: false, mesej: 'Tiada markah dimasukkan lagi bagi sesi ini, jadi tidak boleh diterbitkan.' };
    }
    // Skala disalin apabila Dikunci atau Diterbitkan; dikosongkan apabila dibuka semula
    const skalaJSON = d.status === STATUS_SESI.BUKA ? '' : (r.Skala_JSON || JSON.stringify(bacaSkala_()));
    tulisMedan_(sheet, r._rowIndex, { Status_Kunci: d.status, Skala_JSON: skalaJSON });
    catatAudit_(sesi.ID_Pengguna, sesi.Peranan, 'Peperiksaan', 'Tukar Status Sesi', r.ID_Sesi_Exam, r.Status_Kunci + ' > ' + d.status);
    return { ok: true, mesej: 'Status sesi ' + r.ID_Sesi_Exam + ' ditukar kepada ' + d.status + '.' };
  } finally {
    lock.releaseLock();
  }
}

function apiPadamSesi(token, d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const sesi = sahkanSesi_(token, ['Admin']);
    const r = bacaJadual_('Sesi_Peperiksaan').find(function (x) { return x.ID_Sesi_Exam === d.id; });
    if (!r) return { ok: false, mesej: 'Sesi tidak ditemui.' };
    if (r.Status_Kunci === STATUS_SESI.TERBIT) return { ok: false, mesej: 'Sesi yang telah Diterbitkan tidak boleh dipadam. Tukar status kepada Dikunci dahulu jika benar-benar perlu.' };
    const bilMarkah = padamBarisMedan_('Markah_Peperiksaan', 'ID_Sesi_Exam', [r.ID_Sesi_Exam]);
    padamBarisMedan_('Sesi_Peperiksaan', 'ID_Sesi_Exam', [r.ID_Sesi_Exam]);
    catatAudit_(sesi.ID_Pengguna, sesi.Peranan, 'Peperiksaan', 'Padam Sesi', r.ID_Sesi_Exam, r.Nama_Peperiksaan + ' (' + bilMarkah + ' rekod markah)');
    return { ok: true, mesej: 'Sesi dan ' + bilMarkah + ' rekod markah dipadam.' };
  } finally {
    lock.releaseLock();
  }
}

/* ===== SUBJEK ===== */
function apiSenaraiSubjek(token) {
  pegawai_(token);
  return { ok: true, data: bacaJadual_('Subjek_KAFA').map(function (s) { return { Kod_Subjek: s.Kod_Subjek, Nama_Subjek: s.Nama_Subjek, Kategori: s.Kategori, Status: s.Status, Nama_Jawi: String(s.Nama_Jawi || ''), Jenis_Nilai: s.Jenis_Nilai === 'Gred' ? 'Gred' : 'Markah' }; }) };
}

function apiSimpanSubjek(token, d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sesi = sahkanSesi_(token, ['Admin']);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Subjek_KAFA');
    const senarai = bacaJadual_('Subjek_KAFA');
    const kod = normNama_(d.Kod_Subjek).replace(/\s+/g, '-'), nama = String(d.Nama_Subjek || '').trim().substring(0, 60);
    if (!/^[A-Z0-9-]{2,12}$/.test(kod)) return { ok: false, mesej: 'Kod subjek 2 hingga 12 aksara (huruf besar, nombor, sengkang).' };
    if (nama.length < 3) return { ok: false, mesej: 'Nama subjek adalah wajib.' };
    const jawi = String(d.Nama_Jawi || '').replace(/[\u0000-\u001f]/g, ' ').trim().substring(0, 40), jenisNilai = d.Jenis_Nilai === 'Gred' ? 'Gred' : 'Markah';
    const kategori = d.Kategori === 'UPKK' ? 'UPKK' : 'Dalaman', status = d.Status === 'Tidak Aktif' ? 'Tidak Aktif' : 'Aktif';
    const sedia = senarai.find(function (s) { return s.Kod_Subjek === kod; });
    if (d.baharu) {
      if (sedia) return { ok: false, mesej: 'Kod subjek ini sudah wujud.' };
      tambahBaris_(sheet, { Kod_Subjek: kod, Nama_Subjek: nama, Kategori: kategori, Status: status, Nama_Jawi: jawi, Jenis_Nilai: jenisNilai });
      catatAudit_(sesi.ID_Pengguna, sesi.Peranan, 'Peperiksaan', 'Tambah Subjek', kod, nama);
      return { ok: true, mesej: 'Subjek ditambah.' };
    }
    if (!sedia) return { ok: false, mesej: 'Subjek tidak ditemui.' };
    tulisMedan_(sheet, sedia._rowIndex, { Nama_Subjek: nama, Kategori: kategori, Status: status, Nama_Jawi: jawi, Jenis_Nilai: jenisNilai });
    catatAudit_(sesi.ID_Pengguna, sesi.Peranan, 'Peperiksaan', 'Kemaskini Subjek', kod, nama);
    return { ok: true, mesej: 'Subjek dikemaskini.' };
  } finally {
    lock.releaseLock();
  }
}

function apiPadamSubjek(token, d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sesi = sahkanSesi_(token, ['Admin']);
    const kod = String(d.kod || '');
    const digunakan = bacaJadual_('Markah_Peperiksaan').some(function (m) { return Object.prototype.hasOwnProperty.call(parsMarkah_(m), kod); });
    if (digunakan) return { ok: false, mesej: 'Subjek ini telah digunakan dalam rekod markah. Tukar statusnya kepada Tidak Aktif sebagai ganti.' };
    const n = padamBarisMedan_('Subjek_KAFA', 'Kod_Subjek', [kod]);
    if (!n) return { ok: false, mesej: 'Subjek tidak ditemui.' };
    catatAudit_(sesi.ID_Pengguna, sesi.Peranan, 'Peperiksaan', 'Padam Subjek', kod, '');
    return { ok: true, mesej: 'Subjek dipadam.' };
  } finally {
    lock.releaseLock();
  }
}

/* ===== KELAS & MARKAH ===== */
function apiSenaraiKelas(token) {
  const p = pegawai_(token);
  const peta = {};
  bacaJadual_('Pelajar').forEach(function (x) {
    if (x.Status_Pelajar !== 'Aktif') return;
    const k = kunciKelas_(x.Darjah, x.Kelas);
    if (!peta[k]) peta[k] = { Kunci: k, Darjah: String(x.Darjah), Kelas: x.Kelas || '', Bil: 0 };
    peta[k].Bil++;
  });
  bacaJadual_('Senarai_Kelas').forEach(function (m) {
    if (m.Status === 'Tidak Aktif') return;
    const k = kunciKelas_(m.Darjah, m.Nama_Kelas);
    if (!peta[k]) peta[k] = { Kunci: k, Darjah: String(m.Darjah), Kelas: m.Nama_Kelas || '', Bil: 0 };
  });
  const data = Object.keys(peta).sort().map(function (k) { return peta[k]; }).filter(function (k) { return kelasBoleh_(p, k.Darjah, k.Kelas); });
  return { ok: true, data: data };
}

function muatSesiKelas_(p, d) {
  const sesiRow = bacaJadual_('Sesi_Peperiksaan').find(function (x) { return x.ID_Sesi_Exam === d.sesi; });
  if (!sesiRow) return { ralat: 'Sesi peperiksaan tidak ditemui.' };
  if (!kelasBoleh_(p, d.darjah, d.kelas)) return { ralat: 'AKSES_DITOLAK: Anda hanya boleh mengurus kelas seliaan anda.' };
  if (!darjahTerlibat_(sesiRow, d.darjah)) return { ralat: 'Darjah ini tidak terlibat dalam sesi peperiksaan tersebut.' };
  return { sesiRow: sesiRow };
}

function subjekAktif_() {
  return bacaJadual_('Subjek_KAFA').filter(function (s) { return s.Kategori === 'Dalaman' && s.Status === 'Aktif'; }).map(function (s) { return { Kod: s.Kod_Subjek, Nama: s.Nama_Subjek, Jenis: s.Jenis_Nilai === 'Gred' ? 'Gred' : 'Markah' }; });
}

function apiAmbilMarkah(token, d) {
  const p = pegawai_(token);
  const x = muatSesiKelas_(p, d);
  if (x.ralat) return { ok: false, mesej: x.ralat };
  const k = konteksPeperiksaan_();
  const kls = ringkasKelas_(k, x.sesiRow, d.darjah, d.kelas);
  return {
    ok: true,
    sesi: { ID_Sesi_Exam: x.sesiRow.ID_Sesi_Exam, Nama_Peperiksaan: x.sesiRow.Nama_Peperiksaan, Tahun: x.sesiRow.Tahun, Markah_Penuh: penuhSesi_(x.sesiRow), Status_Kunci: x.sesiRow.Status_Kunci || STATUS_SESI.BUKA },
    boleh_edit: (x.sesiRow.Status_Kunci || STATUS_SESI.BUKA) === STATUS_SESI.BUKA,
    subjek: subjekAktif_(), skala: kls.skala, pelajar: kls.senarai
  };
}

function apiSimpanMarkah(token, d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const p = pegawai_(token);
    const x = muatSesiKelas_(p, d);
    if (x.ralat) return { ok: false, mesej: x.ralat };
    if ((x.sesiRow.Status_Kunci || STATUS_SESI.BUKA) !== STATUS_SESI.BUKA) return { ok: false, mesej: 'Sesi ini telah Dikunci atau Diterbitkan. Minta Admin membukanya semula untuk pindaan.' };
    const baris = Array.isArray(d.rows) ? d.rows : [];
    if (!baris.length || baris.length > 120) return { ok: false, mesej: 'Data markah tidak sah.' };
    const pelajar = pemetaan_(bacaJadual_('Pelajar').filter(function (s) { return s.Status_Pelajar === 'Aktif' && kunciKelas_(s.Darjah, s.Kelas) === kunciKelas_(d.darjah, d.kelas); }), 'ID_Pelajar');
    const kodSah = {}, penuh = penuhSesi_(x.sesiRow), skalaSah = skalaSesi_(x.sesiRow).map(function (g) { return g.Nama_Gred; });
    subjekAktif_().forEach(function (s) { kodSah[s.Kod] = s.Jenis; });
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Markah_Peperiksaan');
    const semua = bacaJadual_('Markah_Peperiksaan');
    const sedia = {};
    semua.forEach(function (m) { if (m.ID_Sesi_Exam === x.sesiRow.ID_Sesi_Exam) sedia[m.ID_Pelajar] = m; });
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    let seq = nomborBerikut_(semua, 'ID_Markah', 'MRK-');
    const baharu = [];
    let kemas = 0;
    for (let i = 0; i < baris.length; i++) {
      const rw = baris[i], ps = pelajar[rw.ID_Pelajar];
      if (!ps) return { ok: false, mesej: 'Pelajar ' + String(rw.ID_Pelajar).substring(0, 20) + ' bukan dalam kelas ini.' };
      const peta = {};
      const m = rw.markah && typeof rw.markah === 'object' ? rw.markah : {};
      const kunci = Object.keys(m);
      for (let j = 0; j < kunci.length; j++) {
        const kod = kunci[j], v = m[kod];
        if (!kodSah[kod]) return { ok: false, mesej: 'Subjek ' + String(kod).substring(0, 15) + ' tidak aktif atau tidak wujud.' };
        if (v === '' || v === null || v === undefined) continue;
        if (String(v).trim().toUpperCase() === 'TH') { peta[kod] = 'TH'; continue; }
        if (kodSah[kod] === 'Gred') {
          const gg = String(v).trim();
          if (skalaSah.indexOf(gg) === -1) return { ok: false, mesej: 'Gred bagi ' + ps.Nama_Pelajar + ' (' + kod + ') mestilah salah satu: ' + skalaSah.join(', ') + ' atau TH.' };
          peta[kod] = gg; continue;
        }
        const n = Number(v);
        if (!isFinite(n) || n < 0 || n > penuh) return { ok: false, mesej: 'Markah bagi ' + ps.Nama_Pelajar + ' (' + kod + ') mestilah antara 0 hingga ' + penuh + ' atau TH (tidak hadir).' };
        peta[kod] = r2_(n);
      }
      const ulasan = String(rw.ulasan || '').replace(/[\u0000-\u001f]/g, ' ').trim().substring(0, 200);
      const jp = jumlahPurata_(peta, penuh);
      const ex = sedia[rw.ID_Pelajar];
      if (!ex && !Object.keys(peta).length && !ulasan) continue;
      const obj = { ID_Markah: ex ? ex.ID_Markah : 'MRK-' + pad_(seq++, 6), ID_Sesi_Exam: x.sesiRow.ID_Sesi_Exam, ID_Pelajar: rw.ID_Pelajar, Darjah: String(ps.Darjah), Kelas: ps.Kelas || '',
        Markah_Subjek_JSON: JSON.stringify(peta), Jumlah_Markah: jp.jumlah, Purata: jp.purata === null ? '' : jp.purata, Kedudukan_Kelas: '', Ulasan_Guru: ulasan, Dikemaskini_Oleh: p.ID_Pengguna };
      if (ex) { sheet.getRange(ex._rowIndex, 1, 1, headers.length).setValues([selamatBaris_(headers.map(function (h) { return obj[h] === undefined ? '' : obj[h]; }))]); kemas++; }   // lindungi Ulasan_Guru daripada suntikan formula
      else baharu.push(obj);
    }
    tambahBanyakBaris_(sheet, baharu);
    catatAudit_(p.ID_Pengguna, p.Peranan, 'Peperiksaan', 'Simpan Markah', x.sesiRow.ID_Sesi_Exam, kunciKelas_(d.darjah, d.kelas) + ': ' + (baharu.length + kemas) + ' pelajar');
    const k = konteksPeperiksaan_();
    const kls = ringkasKelas_(k, x.sesiRow, d.darjah, d.kelas);
    return { ok: true, mesej: 'Markah disimpan (' + (baharu.length + kemas) + ' pelajar).', pelajar: kls.senarai };
  } finally {
    lock.releaseLock();
  }
}

/* ===== SLIP ===== */
function apiDataSlip(token, d) {
  const s = sahkanSesi_(token, []);
  const ids = (Array.isArray(d.ids) ? d.ids : []).map(String);
  if (!ids.length || ids.length > HAD_SLIP) return { ok: false, mesej: 'Pilih 1 hingga ' + HAD_SLIP + ' pelajar.' };
  const sesiRow = bacaJadual_('Sesi_Peperiksaan').find(function (x) { return x.ID_Sesi_Exam === d.sesi; });
  if (!sesiRow) return { ok: false, mesej: 'Sesi peperiksaan tidak ditemui.' };
  let pegawai = null;
  if (s.Peranan === 'Admin' || s.Peranan === 'Guru') pegawai = pegawai_(token);
  const k = konteksPeperiksaan_();
  const semuaPelajar = pemetaan_(bacaJadual_('Pelajar'), 'ID_Pelajar');
  const cfg = konfigTahanan_(), tunggak = tunggakanPelajar_();
  const slip = [], tiada = [];
  for (let i = 0; i < ids.length; i++) {
    const ps = semuaPelajar[ids[i]];
    if (!ps) return { ok: false, mesej: 'Pelajar tidak ditemui.' };
    if (pegawai) {
      if (!kelasBoleh_(pegawai, ps.Darjah, ps.Kelas)) return { ok: false, mesej: 'AKSES_DITOLAK: Anda hanya boleh mencetak slip bagi kelas seliaan anda.' };
    } else {
      if (ps.ID_IbuBapa !== s.ID_Pengguna) return { ok: false, mesej: 'AKSES_DITOLAK: Slip ini bukan untuk anak anda.' };
      if ((sesiRow.Status_Kunci || '') !== STATUS_SESI.TERBIT) return { ok: false, mesej: 'Keputusan belum diterbitkan.' };
      const th = statusTahanan_(ps, cfg, tunggak);
      if (th.ditahan) return { ok: false, mesej: th.sebab };
    }
    const b = bangunSlip_(k, sesiRow, ps);
    if (b) slip.push(b); else tiada.push(ps.Nama_Pelajar);
  }
  if (!slip.length) return { ok: false, mesej: 'Tiada markah untuk dicetak bagi pelajar yang dipilih.' };
  return { ok: true, slip: slip, tiadaMarkah: tiada, sekolah: { nama: tetapanBaca_('NAMA_SEKOLAH', APP_CONFIG.NAMA_SEKOLAH), alamat: tetapanBaca_('ALAMAT_SEKOLAH', '') },
    status: sesiRow.Status_Kunci || STATUS_SESI.BUKA, tarikhCetak: tarikhHariIni_() };
}

/* ===== JADUAL MARKAH KESELURUHAN (MENGIKUT DARJAH) =====
 * Semua markah pelajar bagi satu darjah dalam satu sesi, dipecahkan mengikut kelas, dengan:
 *  - kedudukan dalam kelas  (x / bilangan pelajar berkedudukan dalam kelas)
 *  - kedudukan dalam darjah (x / bilangan pelajar berkedudukan dalam darjah, semua kelas)
 * Pelajar berkedudukan = pelajar aktif yang mempunyai sekurang-kurangnya satu markah nombor.
 * Markah sama menerima kedudukan yang sama (contoh 1, 2, 2, 4), seperti slip peperiksaan.
 * Admin: semua kelas dalam darjah. Guru: hanya kelas seliaan (kedudukan darjah tetap dikira daripada semua kelas).
 */
function apiJadualMarkah(token, d) {
  const p = pegawai_(token);
  d = d || {};
  const darjah = normNama_(d.darjah);
  if (!darjah) return { ok: false, mesej: 'Pilih darjah.' };
  const sesiRow = bacaJadual_('Sesi_Peperiksaan').find(function (x) { return x.ID_Sesi_Exam === d.sesi; });
  if (!sesiRow) return { ok: false, mesej: 'Sesi peperiksaan tidak ditemui.' };
  if (!darjahTerlibat_(sesiRow, darjah)) return { ok: false, mesej: 'Darjah ' + darjah + ' tidak terlibat dalam sesi peperiksaan ini.' };
  const k = konteksPeperiksaan_();
  const namaKelas = {};
  k.pelajar.forEach(function (x) { if (normNama_(x.Darjah) === darjah) namaKelas[normNama_(x.Kelas)] = x.Kelas || ''; });
  const semuaKelas = Object.keys(namaKelas).sort();
  const dibenar = semuaKelas.filter(function (n) { return kelasBoleh_(p, darjah, namaKelas[n]); });
  if (!semuaKelas.length) return { ok: false, mesej: 'Tiada pelajar aktif dalam Darjah ' + darjah + '.' };
  if (!dibenar.length) return { ok: false, mesej: 'AKSES_DITOLAK: Anda hanya boleh melihat markah kelas seliaan anda.' };
  if (d.kelas && dibenar.indexOf(normNama_(d.kelas)) === -1) return { ok: false, mesej: 'AKSES_DITOLAK: Anda hanya boleh melihat markah kelas seliaan anda.' };

  // Ringkasan setiap kelas (kedudukan kelas dikira dalam ringkasKelas_)
  const kelasData = semuaKelas.map(function (n) { return { n: n, nama: namaKelas[n], r: ringkasKelas_(k, sesiRow, darjah, namaKelas[n]) }; });
  // Kedudukan darjah: gabung semua kelas
  const semua = [];
  kelasData.forEach(function (kd) { kd.r.senarai.forEach(function (s) { semua.push(s); }); });
  const rankD = semua.filter(function (s) { return s.purata !== null; }).sort(function (a, b) { return b.purata - a.purata; });
  const kedD = {};
  rankD.forEach(function (s, i) { kedD[s.ID_Pelajar] = i > 0 && rankD[i - 1].purata === s.purata ? kedD[rankD[i - 1].ID_Pelajar] : i + 1; });

  // Subjek: subjek dalaman aktif, ditambah kod lain yang ada dalam markah sesi ini
  const subjek = subjekAktif_();
  const adaKod = {};
  subjek.forEach(function (x) { adaKod[x.Kod] = true; });
  semua.forEach(function (s) {
    Object.keys(s.markah).forEach(function (c) {
      if (adaKod[c]) return;
      adaKod[c] = true;
      subjek.push({ Kod: c, Nama: k.subjek[c] ? k.subjek[c].Nama_Subjek : c, Jenis: k.subjek[c] && k.subjek[c].Jenis_Nilai === 'Gred' ? 'Gred' : 'Markah' });
    });
  });

  const skala = skalaSesi_(sesiRow);
  const statistik = function (senarai) {
    const ada = senarai.filter(function (s) { return s.purata !== null; });
    const lulus = ada.filter(function (s) { return s.lulus === true; }).length;
    const gred = {};
    skala.forEach(function (g) { gred[g.Nama_Gred] = 0; });
    ada.forEach(function (s) { if (gred[s.gred] !== undefined) gred[s.gred]++; });
    return { bilPelajar: senarai.length, bilBerkedudukan: ada.length, lulus: lulus,
      purata: ada.length ? r2_(ada.reduce(function (j, s) { return j + s.purata; }, 0) / ada.length) : null,
      tertinggi: ada.length ? ada.reduce(function (m, s) { return Math.max(m, s.purata); }, -1) : null, gred: gred };
  };
  const baris = function (s) {
    return { ID_Pelajar: s.ID_Pelajar, No_Matrik: s.No_Matrik, Nama_Pelajar: s.Nama_Pelajar, Kelas: s.Kelas, markah: s.markah,
      jumlah: s.jumlah, jumlahPenuh: s.jumlahPenuh, purata: s.purata, gred: s.gred, lulus: s.lulus,
      kedudukanKelas: s.kedudukan, kedudukanDarjah: s.purata === null ? null : kedD[s.ID_Pelajar] };
  };
  const pilih = d.kelas ? [normNama_(d.kelas)] : dibenar;
  const kelas = kelasData.filter(function (kd) { return pilih.indexOf(kd.n) > -1; }).map(function (kd) {
    return { Kunci: kunciKelas_(darjah, kd.nama), Kelas: kd.nama, Guru_Kelas: guruKelas_(darjah, kd.nama),
      statistik: statistik(kd.r.senarai), pelajar: kd.r.senarai.map(baris) };
  });
  catatAudit_(p.ID_Pengguna, p.Peranan, 'Peperiksaan', 'Jadual Markah', sesiRow.ID_Sesi_Exam, 'Darjah ' + darjah + (d.kelas ? ' ' + normNama_(d.kelas) : ''));
  return {
    ok: true,
    sesi: { ID_Sesi_Exam: sesiRow.ID_Sesi_Exam, Nama_Peperiksaan: sesiRow.Nama_Peperiksaan, Tahun: sesiRow.Tahun, Markah_Penuh: penuhSesi_(sesiRow), Status_Kunci: sesiRow.Status_Kunci || STATUS_SESI.BUKA },
    darjah: darjah, subjek: subjek, skala: skala, kelas: kelas,
    darjahStatistik: statistik(semua), bilKelasDarjah: semuaKelas.length, semuaKelasDipapar: kelas.length === semuaKelas.length,
    sekolah: tetapanBaca_('NAMA_SEKOLAH', APP_CONFIG.NAMA_SEKOLAH), tarikhCetak: tarikhHariIni_()
  };
}
