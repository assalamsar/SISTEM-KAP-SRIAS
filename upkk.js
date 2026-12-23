/* SRIAS: Keputusan UPKK. Admin: tetapan skala/syarat, calon, keputusan, analisis, terbit, cetak. Ibu bapa: keputusan anak.
   Semua data dinamik dilepaskan (escape) sebelum dipaparkan. */
(function () {
  'use strict';
  const S = window.SRIAS;
  const api = S.api, notif = S.notif, esc = S.esc, $ = S.$;
  const st = { r: null, tahun: '', ubah: false };

  const peratus = function (a, b) { return b ? Math.round(a * 1000 / b) / 10 + '%' : '-'; };
  function badge(teks, kelas) { return '<span class="badge ' + kelas + '">' + esc(teks) + '</span>'; }
  function badgeKeputusan(k, gagal) {
    if (!k) return '<span class="teks-kecil">Belum lengkap</span>';
    if (k === 'Tidak Hadir' || k === 'Tarik Diri') return badge(k, 'b-peranan');
    return badge(k, k === gagal ? 'b-gantung' : 'b-aktif');
  }

  /* ===================== HALAMAN ADMIN ===================== */
  function muat(tahun) {
    if (st.ubah && tahun !== undefined) {
      return S.sahkan('Perubahan yang belum disimpan akan hilang. Teruskan?', { butang: 'Teruskan' }).then(function (ya) { if (ya) { st.ubah = false; muat(tahun); } else $('upkkTahun').value = st.tahun; });
    }
    api('upkkSenarai', { tahun: tahun || st.tahun || '' }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat', 8000);
      st.r = r; st.tahun = r.tahun; st.ubah = false;
      $('upkkTahun').innerHTML = r.tahunSenarai.map(function (t) { return '<option value="' + esc(t) + '">UPKK ' + esc(t) + '</option>'; }).join('');
      $('upkkTahun').value = r.tahun;
      $('upkkStatus').innerHTML = r.terbit ? badge('Diterbitkan', 'b-aktif') : badge('Draf (belum dilihat ibu bapa)', 'b-tunggu');
      $('btnUpkkTerbit').textContent = r.terbit ? 'Tarik Balik Penerbitan' : 'Terbitkan';
      $('btnUpkkTerbit').className = 'btn btn-sm ' + (r.terbit ? 'btn-outline' : 'btn-primary');
      $('btnUpkkSimpan').disabled = r.terbit;
      paparAnalisis(); paparJadual();
    });
  }

  function paparAnalisis() {
    const r = st.r, a = r.analisis;
    if (!a.daftar) { $('upkkAnalisis').innerHTML = ''; return; }
    const tile = function (t, v, k) { return '<div class="stat-card"><h4>' + esc(t) + '</h4><div class="val">' + esc(v) + '</div>' + (k ? '<small class="teks-kecil">' + esc(k) + '</small>' : '') + '</div>'; };
    let h = '<div class="grid-4" style="margin:14px 0;">' +
      tile('Calon Berdaftar', a.daftar, a.tidakHadir || a.tarikDiri ? (a.tidakHadir + ' tidak hadir, ' + a.tarikDiri + ' tarik diri') : '') +
      tile('Keputusan Lengkap', a.lengkap + ' / ' + a.calon, '') +
      tile('Lulus', a.lulus, '') +
      tile('Peratus Lulus', a.peratusLulus === null ? '-' : a.peratusLulus + '%', 'daripada keputusan lengkap') + '</div>';
    const kat = Object.keys(a.kategori);
    if (kat.length) h += '<div class="baris-btn" style="margin-bottom:12px;">' + kat.map(function (k) { return badge(k + ': ' + a.kategori[k] + ' (' + peratus(a.kategori[k], a.lengkap) + ')', k === r.syarat.gagal ? 'b-gantung' : 'b-aktif'); }).join(' ') + '</div>';
    h += '<div class="table-responsive"><table><thead><tr><th>Subjek</th>' + r.skala.map(function (g) { return '<th>' + esc(g.Nama_Gred) + '</th>'; }).join('') + '<th>TH</th><th>Lulus</th></tr></thead><tbody>' +
      r.subjek.map(function (s) {
        const x = a.subjek[s.Kod] || { gred: {}, ambil: 0, lulus: 0 };
        return '<tr><td><b>' + esc(s.Nama) + '</b></td>' + r.skala.map(function (g) { return '<td>' + (x.gred[g.Nama_Gred] || 0) + '</td>'; }).join('') + '<td>' + (x.gred.TH || 0) + '</td><td>' + x.lulus + ' / ' + x.ambil + ' (' + peratus(x.lulus, x.ambil) + ')</td></tr>';
      }).join('') + '</tbody></table></div>';
    $('upkkAnalisis').innerHTML = h;
  }

  function nilaiSel(n) { if (!n || !n.g) return ''; return n.m !== null && n.m !== undefined && n.m !== '' ? String(n.m) : n.g; }
  function paparJadual() {
    const r = st.r, kunci = r.terbit;
    $('upkkHead').innerHTML = '<tr><th>Bil</th><th class="kol-nama">Calon</th><th>No. Angka Giliran</th><th>No. Pusat</th><th>Status</th>' +
      r.subjek.map(function (s) { return '<th class="th-subjek" title="' + esc(s.Kod) + '">' + esc(s.Nama) + '</th>'; }).join('') + '<th>Bil. A</th><th>Keputusan</th><th></th></tr>';
    const senarai = r.calon;
    $('upkkBil').textContent = '(' + r.calon.length + ' calon)';
    const dis = kunci ? ' disabled' : '';
    $('upkkBody').innerHTML = senarai.map(function (c, i) {
      return '<tr data-id="' + esc(c.ID_Calon_UPKK) + '" data-cari="' + esc((c.Nama_Pelajar + ' ' + c.No_Angka_Giliran).toUpperCase()) + '"><td>' + (i + 1) + '</td><td class="kol-nama"><b>' + esc(c.Nama_Pelajar) + '</b><br><span class="teks-kecil">Tahun ' + esc(c.Darjah + ' ' + c.Kelas) + '</span></td>' +
        '<td><input class="form-control in-upkk-id up-angka" maxlength="20" value="' + esc(c.No_Angka_Giliran) + '"' + dis + ' aria-label="No. Angka Giliran"></td>' +
        '<td><input class="form-control in-upkk-id up-pusat" maxlength="20" value="' + esc(c.No_Pusat) + '"' + dis + ' aria-label="No. Pusat"></td>' +
        '<td><select class="form-control up-status"' + dis + ' aria-label="Status calon">' + ['Calon', 'Tidak Hadir', 'Tarik Diri'].map(function (s) { return '<option' + (s === c.Status_Calon ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td>' +
        r.subjek.map(function (s) { return '<td><input class="form-control in-upkk up-nilai" data-kod="' + esc(s.Kod) + '" list="senaraiGredUpkk" maxlength="6" value="' + esc(nilaiSel(c.Nilai[s.Kod])) + '"' + dis + (c.Status_Calon !== 'Calon' ? ' disabled' : '') + ' aria-label="' + esc(s.Nama) + '"></td>'; }).join('') +
        '<td>' + (c.Keputusan && c.Status_Calon === 'Calon' ? esc(c.Bilangan_A) : '-') + '</td><td>' + badgeKeputusan(c.Keputusan, r.syarat.gagal) + '</td>' +
        '<td>' + (kunci ? '' : '<button type="button" class="btn btn-outline btn-sm" data-aksi="upkk-padam" data-id="' + esc(c.ID_Calon_UPKK) + '" title="Padam calon">Padam</button>') + '</td></tr>';
    }).join('') || '<tr><td colspan="' + (8 + r.subjek.length) + '" class="kosong">' + ('Belum ada calon UPKK ' + esc(r.tahun) + '. Tekan <b>Daftar Calon</b> untuk mendaftar semua pelajar Darjah ' + esc(r.darjah) + '.') + '</td></tr>';
    let dl = document.getElementById('senaraiGredUpkk');
    if (!dl) { dl = document.createElement('datalist'); dl.id = 'senaraiGredUpkk'; document.body.appendChild(dl); }
    dl.innerHTML = r.skala.map(function (g) { return '<option value="' + esc(g.Nama_Gred) + '">'; }).join('') + '<option value="TH">';
    tapis();
  }
  function tapis() {
    const cari = ($('upkkCari').value || '').trim().toUpperCase();
    document.querySelectorAll('#upkkBody tr[data-id]').forEach(function (tr) { tr.style.display = !cari || tr.getAttribute('data-cari').indexOf(cari) > -1 ? '' : 'none'; });
  }

  function simpan() {
    const r = st.r; if (!r || r.terbit) return;
    const calon = [], kep = [];
    document.querySelectorAll('#upkkBody tr[data-id]').forEach(function (tr) {
      const id = tr.getAttribute('data-id');
      calon.push({ id: id, angka: tr.querySelector('.up-angka').value, pusat: tr.querySelector('.up-pusat').value, status: tr.querySelector('.up-status').value });
      const nilai = {};
      tr.querySelectorAll('.up-nilai').forEach(function (i) { nilai[i.getAttribute('data-kod')] = i.value.trim(); });
      kep.push({ id: id, nilai: nilai });
    });
    if (!calon.length) return notif('Tiada calon untuk disimpan.', 'ralat');
    api('upkkSimpanCalon', { baris: calon }).then(function (a) {
      if (!a.ok) return notif(a.mesej, 'ralat', 8000);
      api('upkkSimpanKeputusan', { baris: kep }).then(function (b) {
        notif(b.ok ? 'Maklumat calon dan keputusan disimpan.' : b.mesej, b.ok ? 'ok' : 'ralat', 8000);
        if (b.ok) { st.ubah = false; muat(); }
      });
    });
  }

  function daftar() {
    S.sahkan('Daftar semua pelajar aktif Darjah ' + (st.r ? st.r.darjah : '5') + ' yang belum berdaftar sebagai calon UPKK ' + st.tahun + '?', { butang: 'Daftar' }).then(function (ya) {
      if (!ya) return;
      api('upkkDaftarCalon', { tahun: st.tahun }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 8000); if (r.ok) muat(); });
    });
  }
  function padam(id) {
    const c = st.r.calon.find(function (x) { return x.ID_Calon_UPKK === id; });
    S.sahkan('Padam ' + (c ? c.Nama_Pelajar : 'calon ini') + ' daripada senarai calon UPKK ' + st.tahun + '? Keputusannya (jika ada) turut dipadam.', { butang: 'Padam', bahaya: true }).then(function (ya) {
      if (!ya) return;
      api('upkkPadamCalon', { id: id }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000); if (r.ok) muat(); });
    });
  }
  function terbit() {
    const r = st.r; if (!r) return;
    if (st.ubah) return notif('Simpan perubahan terlebih dahulu.', 'ralat');
    if (r.terbit) {
      return S.sahkan('Tarik balik penerbitan UPKK ' + r.tahun + '? Ibu bapa tidak lagi dapat melihat keputusan ini.', { butang: 'Tarik Balik', bahaya: true }).then(function (ya) {
        if (ya) api('upkkTerbit', { tahun: r.tahun, terbit: false }).then(function (x) { notif(x.mesej, x.ok ? 'ok' : 'ralat', 8000); if (x.ok) muat(); });
      });
    }
    const jalan = function (paksa) { api('upkkTerbit', { tahun: r.tahun, terbit: true, paksa: paksa }).then(function (x) {
      if (!x.ok && x.belum && !paksa) {
        return S.sahkan(x.mesej + ' Terbitkan juga? Calon yang belum lengkap akan dipaparkan sebagai "Belum lengkap" kepada ibu bapa.', { butang: 'Terbitkan Juga' }).then(function (ya) { if (ya) jalan(true); });
      }
      notif(x.mesej, x.ok ? 'ok' : 'ralat', 10000); if (x.ok) muat();
    }); };
    S.sahkan('Terbitkan keputusan UPKK ' + r.tahun + ' kepada ibu bapa? Selepas diterbitkan, keputusan dikunci daripada perubahan sehingga penerbitan ditarik balik.', { butang: 'Terbitkan' }).then(function (ya) { if (ya) jalan(false); });
  }

  /* ===================== TETAPAN ===================== */
  function barisSkala(g) {
    return '<tr><td><input class="form-control sk-nama" maxlength="10" value="' + esc(g.Nama_Gred || '') + '" style="min-width:70px;"></td>' +
      '<td><input type="number" class="form-control sk-min" min="0" max="100" step="0.01" value="' + esc(g.Markah_Min === undefined ? '' : g.Markah_Min) + '"></td>' +
      '<td><input class="form-control sk-ket" maxlength="40" value="' + esc(g.Keterangan || '') + '"></td>' +
      '<td style="text-align:center;"><input type="checkbox" class="sk-lulus"' + (g.Lulus === 'Ya' ? ' checked' : '') + ' aria-label="Lulus"></td>' +
      '<td><button type="button" class="btn btn-outline btn-sm" data-aksi="upkk-buang-baris">Buang</button></td></tr>';
  }
  function barisKategori(k) {
    return '<tr><td><input class="form-control kt-nama" maxlength="30" value="' + esc(k.Nama || '') + '"></td>' +
      '<td><input type="number" class="form-control kt-min" min="0" max="50" value="' + esc(k.MinA === undefined ? 0 : k.MinA) + '"></td>' +
      '<td style="text-align:center;"><input type="checkbox" class="kt-lulus"' + (k.MestiLulus !== false ? ' checked' : '') + ' aria-label="Mesti lulus"></td>' +
      '<td><button type="button" class="btn btn-outline btn-sm" data-aksi="upkk-buang-baris">Buang</button></td></tr>';
  }
  function isiGredA(pilih) {
    const nama = Array.from(document.querySelectorAll('#upkkSkalaBody .sk-nama')).map(function (i) { return i.value.trim(); }).filter(Boolean);
    $('upkkGredA').innerHTML = '<option value="">Gred tertinggi dalam skala</option>' + nama.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + '</option>'; }).join('');
    if (pilih !== undefined && nama.indexOf(pilih) > -1) $('upkkGredA').value = pilih;
  }
  function bukaTetapan() {
    api('upkkTetapan').then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      $('upkkSkalaBody').innerHTML = r.skala.map(barisSkala).join('');
      $('upkkKategoriBody').innerHTML = r.syarat.kategori.map(barisKategori).join('');
      $('upkkMinLulus').value = r.syarat.minLulus || 0;
      $('upkkGagal').value = r.syarat.gagal || 'Tidak Lulus';
      $('upkkDarjah').value = r.darjah || '5';
      isiGredA(r.syarat.gredA || '');
      $('upkkWajib').innerHTML = r.subjek.map(function (s) {
        return '<label class="kotak-setuju" style="display:inline-flex; margin:0 12px 6px 0;"><input type="checkbox" class="wj-kod" value="' + esc(s.Kod) + '"' + (r.syarat.wajib.indexOf(s.Kod) > -1 ? ' checked' : '') + '><span>' + esc(s.Nama) + '</span></label>';
      }).join('') || '<span class="teks-kecil">Tiada subjek UPKK aktif. Semak senarai subjek di Tetapan Peperiksaan.</span>';
      S.bukaModal('modalUpkk');
    });
  }
  function simpanTetapan() {
    const skala = Array.from(document.querySelectorAll('#upkkSkalaBody tr')).map(function (tr) {
      return { Nama_Gred: tr.querySelector('.sk-nama').value.trim(), Markah_Min: tr.querySelector('.sk-min').value, Keterangan: tr.querySelector('.sk-ket').value.trim(), Lulus: tr.querySelector('.sk-lulus').checked ? 'Ya' : 'Tidak' };
    }).filter(function (g) { return g.Nama_Gred || g.Markah_Min !== ''; });
    const kategori = Array.from(document.querySelectorAll('#upkkKategoriBody tr')).map(function (tr) {
      return { Nama: tr.querySelector('.kt-nama').value.trim(), MinA: tr.querySelector('.kt-min').value, MestiLulus: tr.querySelector('.kt-lulus').checked };
    }).filter(function (k) { return k.Nama; });
    const syarat = { minLulus: $('upkkMinLulus').value, gredA: $('upkkGredA').value, gagal: $('upkkGagal').value.trim(), kategori: kategori,
      wajib: Array.from(document.querySelectorAll('#upkkWajib .wj-kod:checked')).map(function (i) { return i.value; }) };
    api('upkkSimpanTetapan', { skala: skala, syarat: syarat, darjah: $('upkkDarjah').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 9000);
      if (r.ok) { S.tutupModal('modalUpkk'); st.ubah = false; muat(); }
    });
  }

  /* ===================== CETAK ===================== */
  function cetak() {
    const r = st.r; if (!r) return;
    if (!r.calon.length) return notif('Tiada calon untuk dicetak.', 'ralat');
    const a = r.analisis;
    const kat = Object.keys(a.kategori).map(function (k) { return esc(k) + ': <b>' + a.kategori[k] + '</b>'; }).join(' &nbsp;|&nbsp; ');
    const h = '<div class="halaman-a4 upkk-cetak"><div class="up-kepala"><h2>KEPUTUSAN UJIAN PENILAIAN KELAS KAFA (UPKK) ' + esc(r.tahun) + '</h2>' +
      '<p>' + esc(r.sekolah || '') + '</p>' +
      '<p class="teks-kecil">Calon: ' + a.daftar + ' | Keputusan lengkap: ' + a.lengkap + ' | Lulus: ' + a.lulus + ' (' + (a.peratusLulus === null ? '-' : a.peratusLulus + '%') + ')' + (kat ? ' | ' + kat : '') + '</p></div>' +
      '<table class="up-jadual"><thead><tr><th>Bil</th><th>Nama Calon</th><th>No. Angka Giliran</th>' + r.subjek.map(function (s) { return '<th>' + esc(s.Nama) + '</th>'; }).join('') + '<th>Bil. A</th><th>Keputusan</th></tr></thead><tbody>' +
      r.calon.map(function (c, i) {
        return '<tr><td>' + (i + 1) + '</td><td class="kiri">' + esc(c.Nama_Pelajar) + '</td><td>' + esc(c.No_Angka_Giliran || '-') + '</td>' +
          r.subjek.map(function (s) { const n = c.Nilai[s.Kod]; return '<td>' + (n && n.g ? esc(n.g) : '-') + '</td>'; }).join('') +
          '<td>' + (c.Keputusan && c.Status_Calon === 'Calon' ? esc(c.Bilangan_A) : '-') + '</td><td>' + esc(c.Keputusan || (c.Status_Calon !== 'Calon' ? c.Status_Calon : 'Belum lengkap')) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<h3 class="up-sub">Analisis Gred Mengikut Subjek</h3><table class="up-jadual"><thead><tr><th>Subjek</th>' + r.skala.map(function (g) { return '<th>' + esc(g.Nama_Gred) + '</th>'; }).join('') + '<th>TH</th><th>% Lulus</th></tr></thead><tbody>' +
      r.subjek.map(function (s) { const x = a.subjek[s.Kod] || { gred: {}, ambil: 0, lulus: 0 }; return '<tr><td class="kiri">' + esc(s.Nama) + '</td>' + r.skala.map(function (g) { return '<td>' + (x.gred[g.Nama_Gred] || 0) + '</td>'; }).join('') + '<td>' + (x.gred.TH || 0) + '</td><td>' + peratus(x.lulus, x.ambil) + '</td></tr>'; }).join('') +
      '</tbody></table></div>';
    S.cetak(h, 'Keputusan UPKK ' + r.tahun);
  }

  /* ===================== IBU BAPA ===================== */
  function muatSaya() {
    const kotak = $('kandunganUpkkSaya'); if (!kotak) return;
    kotak.innerHTML = '';
    api('upkkSaya', {}, true).then(function (r) {
      if (!r.ok || !r.data.length) return;
      kotak.innerHTML = r.data.map(function (a) {
        const kepala = '<div class="card-header"><h3>Keputusan UPKK ' + esc(a.Tahun) + ': ' + esc(a.Nama_Pelajar) + '</h3><span class="teks-kecil">' +
          (a.No_Angka_Giliran ? 'No. Angka Giliran: <b>' + esc(a.No_Angka_Giliran) + '</b>' : '') + (a.No_Pusat ? ' | No. Pusat: ' + esc(a.No_Pusat) : '') + '</span></div>';
        if (a.Ditahan) return '<div class="card">' + kepala + '<div class="kotak-nota"><b>Keputusan tidak dapat dipaparkan.</b><br>' + esc(a.Sebab) + '</div></div>';
        if (a.Status_Calon !== 'Calon') return '<div class="card">' + kepala + '<div class="kotak-info">Status calon: <b>' + esc(a.Status_Calon) + '</b></div></div>';
        return '<div class="card">' + kepala + '<div class="table-responsive"><table><thead><tr><th>Subjek</th><th>Gred</th><th>Keterangan</th></tr></thead><tbody>' +
          (a.Subjek.map(function (s) { return '<tr><td>' + esc(s.Nama) + '</td><td><b>' + esc(s.Gred) + '</b></td><td>' + esc(s.Keterangan) + '</td></tr>'; }).join('') || '<tr><td colspan="3" class="kosong">Keputusan belum lengkap.</td></tr>') +
          '</tbody></table></div><div class="kotak-info" style="margin-top:12px;">Bilangan A: <b>' + esc(a.Bilangan_A) + '</b>' + (a.Gred_Purata ? ' | Gred purata: <b>' + esc(a.Gred_Purata) + '</b>' : '') +
          ' | Keputusan keseluruhan: <b>' + esc(a.Keputusan || 'Belum lengkap') + '</b></div></div>';
      }).join('');
    });
  }

  /* ===================== PENDAFTARAN ===================== */
  S.halaman.Upkk = function () { muat(); };
  const asalKeputusanSaya = S.halaman.KeputusanSaya;
  S.halaman.KeputusanSaya = function () { if (asalKeputusanSaya) asalKeputusanSaya(); muatSaya(); };
  Object.assign(S.aksi, {
    'upkk-simpan': simpan, 'upkk-daftar': daftar, 'upkk-terbit': terbit, 'upkk-tetapan': bukaTetapan, 'upkk-cetak': cetak,
    'upkk-simpan-tetapan': simpanTetapan,
    'upkk-padam': function (el) { padam(el.getAttribute('data-id')); },
    'upkk-skala-tambah': function () { $('upkkSkalaBody').insertAdjacentHTML('beforeend', barisSkala({ Lulus: 'Ya' })); },
    'upkk-kategori-tambah': function () { $('upkkKategoriBody').insertAdjacentHTML('beforeend', barisKategori({ MinA: 0, MestiLulus: true })); },
    'upkk-buang-baris': function (el) { const tr = el.closest('tr'); if (tr) { tr.remove(); isiGredA($('upkkGredA').value); } }
  });
  $('upkkTahun').addEventListener('change', function () { muat(this.value); });
  $('upkkCari').addEventListener('input', tapis);
  $('upkkBody').addEventListener('input', function () { st.ubah = true; });
  $('upkkBody').addEventListener('change', function (e) {
    st.ubah = true;
    if (e.target.classList.contains('up-status')) {
      const tr = e.target.closest('tr'), aktif = e.target.value === 'Calon';
      tr.querySelectorAll('.up-nilai').forEach(function (i) { i.disabled = !aktif; });
    }
  });
  $('upkkSkalaBody').addEventListener('input', function (e) { if (e.target.classList.contains('sk-nama')) isiGredA($('upkkGredA').value); });
})();
