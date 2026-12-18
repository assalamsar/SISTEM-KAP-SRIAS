/* SRIAS: Prestasi Pelajar dan Buku Rekod Prestasi Murid (paparan). Semua data dinamik dilepaskan (escape). */
(function () {
  'use strict';
  const S = window.SRIAS;
  const api = S.api, notif = S.notif, esc = S.esc, $ = S.$, kosong = S.jadualKosong;
  const BULAN = ['', 'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const st = { kelas: [], data: null, ibuBapa: false };
  const n0 = function (n) { return n === null || n === undefined || n === '' || isNaN(Number(n)) ? '-' : String(Math.round(Number(n) * 10) / 10); };
  function logoSumber() { const i = document.querySelector('.sidebar-logo img'); return (i && i.src) || 'logo.png'; }
  function tarikhPanjang(s) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? parseInt(m[3], 10) + ' ' + BULAN[parseInt(m[2], 10)] + ' ' + m[1] : String(s || ''); }
  function warnaGred(g) { return g === 'A' ? 'g-a' : g === 'B' ? 'g-b' : g === 'C' ? 'g-c' : g ? 'g-d' : ''; }

  /* ===================== GRAF SVG ===================== */
  function grafTren(rekod) {
    const pts = rekod.filter(function (r) { return r.Purata !== null && r.Purata !== undefined; });
    if (!pts.length) return '<div class="kosong-blok">Belum ada keputusan peperiksaan.</div>';
    const W = 420, H = 170, L = 34, R = 14, T = 14, B = 36;
    const x = function (i) { return pts.length === 1 ? (L + (W - L - R) / 2) : L + i * (W - L - R) / (pts.length - 1); };
    const y = function (v) { return T + (H - T - B) * (1 - Math.max(0, Math.min(100, v)) / 100); };
    let h = '<svg class="graf-tren" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Graf peratus keputusan peperiksaan"><defs><linearGradient id="gtA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8340b3" stop-opacity=".35"/><stop offset="1" stop-color="#8340b3" stop-opacity="0"/></linearGradient></defs>';
    [0, 25, 50, 75, 100].forEach(function (v) { h += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="graf-garis"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" class="graf-teks" text-anchor="end">' + v + '</text>'; });
    const garis = pts.map(function (p, i) { return x(i) + ',' + y(p.Purata); }).join(' ');
    if (pts.length > 1) h += '<polygon points="' + L + ',' + y(0) + ' ' + garis + ' ' + x(pts.length - 1) + ',' + y(0) + '" fill="url(#gtA)"/><polyline points="' + garis + '" class="graf-laluan"/>';
    pts.forEach(function (p, i) {
      h += '<circle cx="' + x(i) + '" cy="' + y(p.Purata) + '" r="5" class="graf-titik"><title>' + esc(p.Peperiksaan + ' ' + p.Tahun + ': ' + n0(p.Purata) + '%') + '</title></circle><text x="' + x(i) + '" y="' + (y(p.Purata) - 10) + '" class="graf-nilai" text-anchor="middle">' + n0(p.Purata) + '</text>' +
        '<text x="' + x(i) + '" y="' + (H - 16) + '" class="graf-teks" text-anchor="middle">' + esc(String(p.Peperiksaan).replace(/PEPERIKSAAN\s*/i, '').substring(0, 12)) + '</text><text x="' + x(i) + '" y="' + (H - 4) + '" class="graf-teks" text-anchor="middle">' + esc(p.Tahun) + '</text>';
    });
    return h + '</svg>';
  }
  function palangSubjek(rek) {
    const penuh = rek.MarkahPenuh || 100;
    return '<div class="palang-senarai">' + rek.Subjek.map(function (s) {
      const num = typeof s.Markah === 'number';
      const pct = num ? Math.round(s.Markah / penuh * 100) : null;
      return '<div class="palang-baris"><span class="palang-nama">' + esc(s.Nama) + '</span><div class="palang"><i style="width:' + (pct === null ? 0 : pct) + '%" class="' + warnaGred(s.Gred) + '"></i></div><b>' + (num ? esc(s.Markah) : '-') + '</b><span class="lencana-gred ' + warnaGred(s.Gred) + '">' + esc(s.Gred) + '</span></div>';
    }).join('') + '</div>';
  }
  function kadMurid(nama, sub, rekod, tindakan) {
    const akhir = rekod.length ? rekod[rekod.length - 1] : null;
    return '<div class="card kad-prestasi"><div class="card-header"><div><h3>' + esc(nama) + '</h3><span class="teks-kecil">' + esc(sub) + '</span></div><div class="baris-btn">' + tindakan + '</div></div>' +
      (akhir ? '<div class="stats-grid mini"><div class="stat-card"><h4>Peratus Terkini</h4><div class="val">' + n0(akhir.Purata) + '%</div></div><div class="stat-card"><h4>Gred</h4><div class="val"><span class="lencana-gred besar ' + warnaGred(akhir.Gred) + '">' + esc(akhir.Gred || '-') + '</span></div></div><div class="stat-card"><h4>Kedudukan</h4><div class="val">' + (akhir.Kedudukan ? esc(akhir.Kedudukan) + '<small> / ' + esc(akhir.JumlahPelajar) + '</small>' : '-') + '</div></div></div>' : '') +
      '<div class="dwi-lajur"><div><h4 class="tajuk-kecil">Perkembangan Peratus</h4>' + grafTren(rekod) + '</div><div><h4 class="tajuk-kecil">' + (akhir ? esc(akhir.Peperiksaan + ' ' + akhir.Tahun) : 'Markah Subjek') + '</h4>' + (akhir ? palangSubjek(akhir) : '<div class="kosong-blok">-</div>') + '</div></div></div>';
  }

  /* ===================== PAPARAN ===================== */
  function muatHalaman() {
    const u = S.STATE.pengguna;
    st.ibuBapa = u && u.Peranan === 'IbuBapa';
    $('kadPilihPrestasi').style.display = st.ibuBapa ? 'none' : 'block';
    $('kandunganPrestasi').innerHTML = '';
    if (st.ibuBapa) return muatAnak();
    api('senaraiKelas', {}, true).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.kelas = r.data;
      const v = $('prKelas').value;
      $('prKelas').innerHTML = r.data.map(function (k) { return '<option value="' + esc(k.Kunci) + '">Tahun ' + esc(k.Kunci) + ' (' + esc(k.Bil) + ' pelajar)</option>'; }).join('');
      if (v) $('prKelas').value = v;
      if (!r.data.length) $('kandunganPrestasi').innerHTML = '<div class="kosong-blok">Tiada kelas. Admin perlu menetapkan Kelas Seliaan anda.</div>';
      else muatKelas();
    });
  }
  function muatKelas() {
    const k = st.kelas.find(function (x) { return x.Kunci === $('prKelas').value; });
    if (!k) return;
    api('ringkasPrestasi', { darjah: k.Darjah, kelas: k.Kelas }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.data = r;
      $('kandunganPrestasi').innerHTML = '<div class="card"><div class="card-header"><h3>Tahun ' + esc(k.Kunci) + '</h3><span class="teks-kecil">' + r.pelajar.length + ' pelajar</span></div><div class="table-responsive"><table><thead><tr><th>Pelajar</th><th>Peperiksaan Terkini</th><th>Peratus</th><th>Gred</th><th>Kedudukan</th><th>Perkembangan</th><th>Tindakan</th></tr></thead><tbody>' +
        (r.pelajar.map(function (p) {
          const a = p.rekod.length ? p.rekod[p.rekod.length - 1] : null;
          return '<tr><td><b>' + esc(p.Nama_Pelajar) + '</b><br><span class="teks-kecil">' + esc(p.No_Matrik) + '</span></td><td>' + (a ? esc(a.Peperiksaan + ' ' + a.Tahun) : '<span class="teks-kecil">Belum ada</span>') + '</td><td>' + (a ? '<b>' + n0(a.Purata) + '%</b>' : '-') + '</td><td>' + (a ? '<span class="lencana-gred ' + warnaGred(a.Gred) + '">' + esc(a.Gred) + '</span>' : '-') + '</td><td>' + (a && a.Kedudukan ? esc(a.Kedudukan) + '/' + esc(a.JumlahPelajar) : '-') + '</td><td>' + mini(p.rekod) + '</td>' +
            '<td><div class="baris-btn"><button type="button" class="btn btn-outline btn-sm" data-aksi="pr-lihat" data-id="' + esc(p.ID_Pelajar) + '">Lihat</button><button type="button" class="btn btn-primary btn-sm" data-aksi="pr-buku" data-id="' + esc(p.ID_Pelajar) + '">Buku Rekod</button></div></td></tr>';
        }).join('') || kosong(7, 'Tiada pelajar dalam kelas ini.')) + '</tbody></table></div></div><div id="perincianPrestasi"></div>';
    });
  }
  function mini(rekod) {
    const p = rekod.filter(function (r) { return r.Purata !== null; });
    if (p.length < 2) return '<span class="teks-kecil">-</span>';
    const W = 90, H = 26, x = function (i) { return 2 + i * (W - 4) / (p.length - 1); }, y = function (v) { return 2 + (H - 4) * (1 - v / 100); };
    return '<svg class="mini-garis" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><polyline points="' + p.map(function (r, i) { return x(i) + ',' + y(r.Purata); }).join(' ') + '"/></svg>';
  }
  function lihat(id) {
    const p = st.data && st.data.pelajar.find(function (x) { return x.ID_Pelajar === id; });
    if (!p) return;
    $('perincianPrestasi').innerHTML = kadMurid(p.Nama_Pelajar, p.No_Matrik, p.rekod, '<button type="button" class="btn btn-primary btn-sm" data-aksi="pr-buku" data-id="' + esc(p.ID_Pelajar) + '">Buku Rekod (A4)</button>');
    $('perincianPrestasi').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function muatAnak() {
    api('prestasiAnak').then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      $('kandunganPrestasi').innerHTML = r.anak.map(function (a) {
        if (a.Ditahan) return '<div class="card"><div class="card-header"><h3>' + esc(a.Nama_Pelajar) + '</h3></div><div class="kotak-nota"><b>Keputusan tidak dapat dipaparkan.</b><br>' + esc(a.Sebab) + '</div></div>';
        const sub = a.Status_Pelajar === 'Tamat' ? 'Tamat sekolah (kelas terakhir: Tahun ' + a.Darjah + ' ' + a.Kelas + ')' : a.Status_Pelajar === 'Berpindah' ? 'Berpindah sekolah (kelas terakhir: Tahun ' + a.Darjah + ' ' + a.Kelas + ')' : 'Tahun ' + a.Darjah + ' ' + a.Kelas;
        return kadMurid(a.Nama_Pelajar, sub, a.rekod, '<button type="button" class="btn btn-primary btn-sm" data-aksi="pr-buku" data-id="' + esc(a.ID_Pelajar) + '">Cetak Buku Rekod</button>');
      }).join('') || '<div class="card"><div class="kotak-nota">Tiada anak dipautkan kepada akaun anda. Sila hubungi pejabat sekolah.</div></div>';
    });
  }

  /* ===================== BUKU REKOD (CETAKAN A4) ===================== */
  const SUBJEK_REKOD = [
    ['AQ', 'Tilawah Al-Quran', 'تلاوة القرآن'], ['AK', 'Akidah', 'عقيدة'], ['SR', 'Sirah', 'سيرة'], ['AD', 'Adab', 'أدب'], ['JW', 'Jawi dan Khat', 'جاوي دان خط'],
    ['LQ', 'Bahasa Arab', 'بهاس عرب'], ['IB', 'Ibadah', 'عبادة'], ['PCHI', 'Penghayatan Cara Hidup Islam (PCHI)', 'PCHI'], ['AS', 'Amali Solat', 'عملي صلاة']];
  function kepalaRekod(sekolah) {
    return '<div class="kepala-rasmi kecil"><img class="rs-logo" src="' + esc(logoSumber()) + '" alt="Logo"><div class="kepala-teks"><div class="jawi-tajuk" lang="ar" dir="rtl">سكولة رندة إسلام السلام</div><div class="nama-latin">' + esc(sekolah.nama) + '</div></div></div>';
  }
  function halamanKulit(m, sekolah) {
    const baris = []; for (let i = 0; i < 4; i++) baris.push('<tr><td>' + (i === 0 ? esc(m.Darjah) : '') + '</td><td>' + (i === 0 ? esc(m.Kelas) : '') + '</td><td>' + (i === 0 ? esc(m.Guru_Kelas) : '') + '</td></tr>');
    return '<div class="halaman-a4 buku-rekod kulit">' + kepalaRekod(sekolah) + '<div class="kulit-tengah"><div class="jawi-besar" lang="ar" dir="rtl">ريكود ڤريستاسي مورید</div><h2>BUKU REKOD PRESTASI MURID</h2><p>KAFA Sekolah Rendah Islam As Salam</p></div>' +
      '<div class="medan-rekod"><div><label>Nama Murid</label><span>' + esc(m.Nama_Pelajar) + '</span></div><div><label>No. MyKid</label><span>' + esc(m.No_MyKid) + '</span></div></div>' +
      '<table class="jadual-hitam kulit-jadual"><thead><tr><th>Tahun</th><th>Kelas</th><th>Guru Kelas</th></tr></thead><tbody>' + baris.join('') + '</tbody></table></div>';
  }
  function halamanMaklumat(m, sekolah) {
    const alamat = String(m.Alamat || '').toUpperCase();
    return '<div class="halaman-a4 buku-rekod maklumat">' + kepalaRekod(sekolah) + '<div class="foto-murid"><span>Gambar</span></div><h3 class="tajuk-garis"><span lang="ar">معلومت مورید</span><br><small>MAKLUMAT MURID</small></h3>' +
      '<table class="jadual-hitam maklumat-jadual"><tbody><tr><th>Nama Murid</th><td>' + esc(m.Nama_Pelajar) + '</td></tr><tr><th>Nombor MyKid</th><td>' + esc(m.No_MyKid) + '</td></tr><tr><th>Tarikh Lahir</th><td>' + esc(tarikhPanjang(m.Tarikh_Lahir)) + '</td></tr>' +
      '<tr><th rowspan="3">Alamat</th><td>' + esc(alamat.substring(0, 70)) + '</td></tr><tr><td>' + esc(alamat.substring(70, 140)) + '</td></tr><tr><td>' + esc(alamat.substring(140)) + '</td></tr>' +
      '<tr><th>Nama Bapa / Penjaga</th><td>' + esc(m.Nama_Bapa || m.Nama_Penjaga) + '</td></tr><tr><th>Nama Ibu / Penjaga</th><td>' + esc(m.Nama_Ibu) + '</td></tr><tr><th>Nombor Telefon</th><td>' + esc(m.No_Tel_Penjaga) + '</td></tr></tbody></table></div>';
  }
  function halamanRekod(m, rek, sekolah) {
    const peta = {};
    rek.Subjek.forEach(function (s) { peta[String(s.Kod).replace(/^UPKK-/, '')] = s; });
    const guna = {};
    const baris = SUBJEK_REKOD.map(function (b, i) {
      const s = peta[b[0]]; if (s) guna[b[0]] = true;
      return '<tr><td class="c">' + (i + 1) + '</td><td><b>' + esc(b[1]) + '</b> <span class="jawi-kecil" lang="ar">' + esc(b[2]) + '</span></td><td class="c">' + (s ? esc(s.Markah) : '') + '</td><td class="c"><b>' + (s ? esc(s.Gred) : '') + '</b></td><td class="titik">' + (i === 0 && rek.Ulasan ? esc(rek.Ulasan) : '') + '</td></tr>';
    });
    Object.keys(peta).filter(function (k) { return !guna[k]; }).forEach(function (k, j) {
      const s = peta[k];
      baris.push('<tr><td class="c">' + (SUBJEK_REKOD.length + j + 1) + '</td><td><b>' + esc(s.Nama) + '</b></td><td class="c">' + esc(s.Markah) + '</td><td class="c"><b>' + esc(s.Gred) + '</b></td><td class="titik"></td></tr>');
    });
    const tarikh = rek.Tarikh_Mula ? tarikhPanjang(rek.Tarikh_Mula).replace(/^\d+\s/, '') : String(rek.Tahun);
    const keputusan = rek.Lulus === true ? 'LULUS' : rek.Lulus === false ? 'PERLU BIMBINGAN' : '';
    return '<div class="halaman-a4 buku-rekod rekod">' + kepalaRekod(sekolah) + '<h3 class="tajuk-garis"><span lang="ar">ريكود ڤريستاسي مورید</span><br><small>REKOD PRESTASI MURID - ' + esc(m.Nama_Pelajar) + '</small></h3>' +
      '<div class="medan-dua"><div><label>Keputusan Peperiksaan :</label><b>' + esc(rek.Peperiksaan) + (rek.Status_Sesi !== 'Diterbitkan' ? ' (sementara)' : '') + '</b></div><div><label>Bulan / Tahun :</label><b>' + esc(tarikh) + (new RegExp(String(rek.Tahun)).test(String(tarikh)) ? '' : ' ' + esc(rek.Tahun)) + '</b></div></div>' +
      '<table class="jadual-hitam rekod-jadual"><thead><tr><th style="width:6%;">Bil</th><th>Mata Pelajaran</th><th style="width:11%;">Markah (' + esc(rek.MarkahPenuh) + ')</th><th style="width:9%;">Gred</th><th style="width:30%;">Ulasan Guru</th></tr></thead><tbody>' + baris.join('') + '</tbody>' +
      '<tfoot><tr><td></td><td><b>Jumlah Markah</b></td><td colspan="3" class="c"><b>' + (rek.JumlahPenuh ? n0(rek.Jumlah) + ' / ' + n0(rek.JumlahPenuh) : '-') + '</b></td></tr>' +
      '<tr><td></td><td><b>Peratus</b></td><td colspan="3" class="c"><b>' + (rek.Purata === null || rek.Purata === undefined || isNaN(Number(rek.Purata)) ? '-' : Math.round(Number(rek.Purata)) + ' %') + '</b>&nbsp;&nbsp; Gred: <b>' + esc(rek.Gred || '-') + '</b></td></tr>' +
      '<tr><td></td><td><b>Kedudukan dalam Kelas</b></td><td colspan="3" class="c"><b>' + (rek.Kedudukan ? esc(rek.Kedudukan) + ' / ' + esc(rek.JumlahPelajar) : '-') + '</b></td></tr>' +
      '<tr><td></td><td><b>Keputusan</b></td><td colspan="3" class="c"><b>' + keputusan + '</b></td></tr></tfoot></table>' +
      '<div class="kotak-tt"><div><span>Tandatangan Guru Kelas</span></div><div><span>Tandatangan Ketua Guru</span></div><div><span>Tandatangan Waris</span></div></div></div>';
  }
  function cetakBuku(ids) {
    api('dataRekodMurid', { ids: ids }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat', 8000);
      let h = '';
      r.data.forEach(function (d) {
        h += halamanKulit(d.murid, r.sekolah) + halamanMaklumat(d.murid, r.sekolah);
        if (!d.rekod.length) h += '<div class="halaman-a4 buku-rekod rekod"><div class="kosong-blok">Belum ada keputusan peperiksaan untuk ' + esc(d.murid.Nama_Pelajar) + '.</div></div>';
        d.rekod.forEach(function (rek) { h += halamanRekod(d.murid, rek, r.sekolah); });
      });
      S.cetak(h, 'Buku Rekod Prestasi Murid (' + r.data.length + ' pelajar)');
    });
  }
  function cetakSemua() {
    if (!st.data || !st.data.pelajar.length) return notif('Papar kelas terlebih dahulu.', 'ralat');
    cetakBuku(st.data.pelajar.map(function (p) { return p.ID_Pelajar; }).slice(0, 40));
  }

  S.halaman.Prestasi = muatHalaman;
  Object.assign(S.aksi, {
    'pr-muat': muatKelas, 'pr-lihat': function (el) { lihat(el.getAttribute('data-id')); },
    'pr-buku': function (el) { cetakBuku([el.getAttribute('data-id')]); }, 'pr-cetak-semua': cetakSemua
  });
  $('prKelas').addEventListener('change', muatKelas);
})();
