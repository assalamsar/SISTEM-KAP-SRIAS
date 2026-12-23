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
    const sel = $('prKelas'), p = S.senaraiPantas('senaraiKelas');
    let dimuat = false;
    const isi = function (r, akhir) {
      if (!r.ok) { if (akhir) { notif(r.mesej, 'ralat'); if (sel.disabled) sel.innerHTML = '<option value="">Gagal dimuatkan</option>'; } return; }
      st.kelas = r.data;
      const v = sel.value;
      sel.disabled = false;
      sel.innerHTML = r.data.map(function (k) { return '<option value="' + esc(k.Kunci) + '">Tahun ' + esc(k.Kunci) + ' (' + esc(k.Bil) + ' pelajar)</option>'; }).join('');
      if (v && r.data.some(function (k) { return k.Kunci === v; })) sel.value = v;
      if (!r.data.length) { if (akhir) $('kandunganPrestasi').innerHTML = '<div class="kosong-blok">Tiada kelas. Admin perlu menetapkan Kelas Seliaan anda.</div>'; }
      else if (!dimuat) { dimuat = true; muatKelas(); }
    };
    if (p.segera) isi(p.segera, false);
    else if (!sel.options.length || sel.disabled) { sel.innerHTML = '<option value="">Memuatkan...</option>'; sel.disabled = true; }
    p.segar.then(function (r) { isi(r, true); });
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

  /* ===================== BUKU REKOD (CETAKAN A4) — reka bentuk v3.9.3 ===================== */
  const SUBJEK_REKOD = [
    ['AS', 'Amali Solat', 'عملي صلاة'], ['PCHI', 'Penghayatan Cara Hidup Islam (PCHI)', 'ڤڠحياتن چارا هيدوڤ اسلام (PCHI)'], ['AQ', 'Al-Quran', 'القراءن'],
    ['IB', 'Ibadah', 'عبادة'], ['AK', 'Akidah', 'عقيدة'], ['LQ', 'Bahasa Arab', 'اللغة العربية'], ['AKH', 'Akhlak', 'أخلاق'], ['SR', 'Sirah', 'سيرة'], ['AD', 'Adab', 'ادب']];
  /* Gambar templat cetakan dibenamkan dalam gambar-cetak.js (window.SRIAS_GAMBAR); dimuat apabila perlu. */
  const KULIT_W = 885, KULIT_H = 1259;
  let janjiGambar = null;
  function muatGambar() {
    if (window.SRIAS_GAMBAR) return Promise.resolve(window.SRIAS_GAMBAR);
    if (janjiGambar) return janjiGambar;
    janjiGambar = new Promise(function (ok, gagal) {
      const sc = document.createElement('script');
      sc.src = 'gambar-cetak.js?v=3.9.5';
      sc.onload = function () { window.SRIAS_GAMBAR ? ok(window.SRIAS_GAMBAR) : gagal(new Error('kosong')); };
      sc.onerror = function () { janjiGambar = null; gagal(new Error('tiada')); };
      document.head.appendChild(sc);
    });
    return janjiGambar;
  }
  const muatKulit = muatGambar;
  /* Kedudukan petak dalam gambar kulit depan (piksel gambar). */
  function petak(x1, y1, x2, y2) {
    return 'left:' + (x1 / KULIT_W * 100).toFixed(2) + '%;top:' + (y1 / KULIT_H * 100).toFixed(2) + '%;width:' + ((x2 - x1) / KULIT_W * 100).toFixed(2) + '%;height:' + ((y2 - y1) / KULIT_H * 100).toFixed(2) + '%;';
  }
  function halamanKulit(m, rekod, kulit) {
    /* Sejarah kelas daripada rekod peperiksaan + kelas semasa (maksimum 5 baris). */
    const kelas = [], ada = {};
    (rekod || []).concat([{ Darjah: m.Darjah, Kelas: m.Kelas }]).forEach(function (r) {
      const k = String(r.Darjah || '') + '|' + String(r.Kelas || '');
      if (!r.Darjah || ada[k]) return; ada[k] = true; kelas.push({ Darjah: r.Darjah, Kelas: r.Kelas || '' });
    });
    const semasa = String(m.Darjah) + '|' + String(m.Kelas || '');
    const ROW = [[814, 872], [873, 930], [932, 989], [990, 1047], [1049, 1106]];
    let isi = '<div class="kl-isi kl-nama" style="' + petak(125, 606, 601, 673) + '">' + esc(m.Nama_Pelajar) + '</div>' +
      '<div class="kl-isi" style="' + petak(125, 678, 601, 745) + '">' + esc(m.No_MyKid) + '</div>';
    kelas.slice(-5).forEach(function (k, i) {
      const y = ROW[i];
      isi += '<div class="kl-isi" style="' + petak(605, y[0], 763, y[1]) + '">' + esc(k.Darjah) + '</div>' +
        '<div class="kl-isi kl-kelas" style="' + petak(488, y[0], 601, y[1]) + '">' + esc(k.Kelas) + '</div>' +
        '<div class="kl-isi kl-kecil" style="' + petak(125, y[0], 484, y[1]) + '">' + ((String(k.Darjah) + '|' + String(k.Kelas)) === semasa ? esc(m.Guru_Kelas) : '') + '</div>';
    });
    return '<div class="halaman-a4 buku-rekod kulit-penuh"><div class="kulit-bingkai"><img class="kulit-latar" src="' + kulit.depan.src + '" alt="Muka hadapan Buku Rekod Prestasi Murid">' + isi + '</div></div>';
  }
  function halamanBelakang(kulit) {
    return '<div class="halaman-a4 buku-rekod kulit-penuh"><div class="kulit-bingkai"><img class="kulit-latar" src="' + kulit.belakang.src + '" alt="Muka belakang Buku Rekod Prestasi Murid"></div></div>';
  }
  const OMBAK_ATAS = '<svg class="ombak ombak-atas" viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H600V70C520 20 440 10 360 50S180 150 90 120 0 90 0 90Z" fill="#dedede"/><path d="M0 0H600V30C500 0 430 30 340 70S160 130 60 100 0 60 0 60Z" fill="#ececec"/></svg>';
  const OMBAK_BAWAH = '<svg class="ombak ombak-bawah" viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 220H600V20C540 80 470 120 380 120S200 60 110 110 0 200 0 200Z" fill="#e3e3e3"/><path d="M0 220H600V110C520 150 450 175 350 170S170 140 80 175 0 220 0 220Z" fill="#d6d6d6"/></svg>';
  function halamanMaklumat(m) {
    /* Pecah alamat kepada 3 baris ikut perkataan (tidak memotong perkataan). */
    const al = ['', '', ''];
    String(m.Alamat || '').toUpperCase().split(/\s+/).filter(Boolean).forEach(function (w) {
      let i = 0; while (i < 2 && al[i] && (al[i] + ' ' + w).length > 32) i++;
      if (i === 0 && al[1]) i = al[2] ? 2 : 1; if (i === 1 && al[2]) i = 2;
      al[i] = al[i] ? al[i] + ' ' + w : w;
    });
    const v = function (n) { return '<bdi dir="ltr">' + esc(n) + '</bdi>'; };
    const b = function (label, nilai) { return '<tr><th>' + label + '</th><td><span class="titik2">:</span>' + v(nilai) + '</td></tr>'; };
    return '<div class="halaman-a4 buku-rekod maklumat-baru">' + OMBAK_ATAS + OMBAK_BAWAH + '<div class="mb-isi">' +
      '<div class="foto-murid-baru"></div><h3 class="mb-tajuk" lang="ar" dir="rtl">معلومت موريد</h3>' +
      '<table class="mb-jadual" dir="rtl"><tbody>' +
      b('نام موريد', m.Nama_Pelajar) + b('نومبور <span class="rumi">MYKID</span>', m.No_MyKid) + b('تاريخ لاهير', tarikhPanjang(m.Tarikh_Lahir)) +
      '<tr><th rowspan="3" class="atas">علامت</th><td><span class="titik2">:</span>' + v(al[0]) + '</td></tr><tr><td class="ruang">' + v(al[1]) + '</td></tr><tr><td class="ruang">' + v(al[2]) + '</td></tr>' +
      b('نام باڤ / ڤنجاڬ', m.Nama_Bapa || m.Nama_Penjaga) + b('نام ايبو / ڤنجاڬ', m.Nama_Ibu) + b('نومبور تيليفون', m.No_Tel_Penjaga) +
      '</tbody></table></div></div>';
  }
  function halamanRekod(m, rek) {
    const peta = {};
    rek.Subjek.forEach(function (s) { peta[String(s.Kod).replace(/^UPKK-/, '')] = s; });
    const guna = {}, senarai = [];
    SUBJEK_REKOD.forEach(function (b) { const s = peta[b[0]]; if (s) guna[b[0]] = true; senarai.push({ nama: b[2], s: s }); });
    Object.keys(peta).filter(function (k) { return !guna[k]; }).forEach(function (k) { senarai.push({ nama: peta[k].Nama, s: peta[k], rumi: true }); });
    const nBaris = senarai.length + 4; /* kepala + subjek + 3 jumlah */
    const ulasan = '<td class="rk-ulasan" rowspan="' + nBaris + '"><div class="rk-label">اولسن ڬورو :</div><div class="rk-ulasan-teks" dir="ltr">' + esc(rek.Ulasan || '') + '</div>' +
      '<div class="rk-titik">' + new Array(10).join('<i></i>') + '</div></td>';
    let baris = '<tr class="rk-kepala"><th colspan="2">مات ڤلاجرن</th><th>مرکه</th><th>ڬريد</th>' + ulasan + '</tr>';
    senarai.forEach(function (x, i) {
      baris += '<tr class="rk-subjek"><td class="rk-bil">' + (i + 1) + '</td><td class="rk-nama"' + (x.rumi ? ' dir="ltr"' : '') + '>' + esc(x.nama) + '</td><td class="c">' + (x.s ? esc(x.s.Markah) : '') + '</td><td class="c"><b>' + (x.s ? esc(x.s.Gred) : '') + '</b></td></tr>';
    });
    const peratus = rek.Purata === null || rek.Purata === undefined || isNaN(Number(rek.Purata)) ? '' : Math.round(Number(rek.Purata)) + '%' + (rek.Gred ? ' (' + esc(rek.Gred) + ')' : '');
    baris += '<tr class="rk-jumlah"><td colspan="2" class="rk-label-baris">جوملە مرکه</td><td colspan="2" class="c" dir="ltr"><b>' + (rek.JumlahPenuh ? n0(rek.Jumlah) + ' / ' + n0(rek.JumlahPenuh) : '') + '</b></td></tr>' +
      '<tr class="rk-jumlah"><td colspan="2" class="rk-label-baris">ڤراتوس</td><td colspan="2" class="c" dir="ltr"><b>' + peratus + '</b></td></tr>' +
      '<tr class="rk-jumlah"><td colspan="2" class="rk-label-baris">كدودوقن دالم كلس</td><td colspan="2" class="c" dir="ltr"><b>' + (rek.Kedudukan ? esc(rek.Kedudukan) + ' / ' + esc(rek.JumlahPelajar) : '') + '</b></td></tr>';
    const keputusan = rek.Lulus === true ? 'LULUS' : rek.Lulus === false ? 'PERLU BIMBINGAN' : '';
    baris += '<tr class="rk-keputusan"><td colspan="2" class="rk-label-baris">كڤوتوسن</td><td colspan="3" class="c" dir="ltr"><b>' + keputusan + '</b></td></tr>' +
      '<tr class="rk-tt"><td colspan="2" class="rk-label-baris">تنداتاڠن ڬورو كلس</td><td colspan="3"></td></tr>' +
      '<tr class="rk-tt"><td colspan="2" class="rk-label-baris">تنداتاڠن كتوا ڬورو</td><td colspan="3"></td></tr>' +
      '<tr class="rk-tt"><td colspan="2" class="rk-label-baris">تنداتاڠن واريث</td><td colspan="3"></td></tr>';
    const tarikh = rek.Tarikh_Mula ? tarikhPanjang(rek.Tarikh_Mula).replace(/^\d+\s/, '') : String(rek.Tahun);
    const bulanTahun = tarikh + (new RegExp(String(rek.Tahun)).test(String(tarikh)) ? '' : ' ' + rek.Tahun);
    return '<div class="halaman-a4 buku-rekod rekod-baru"><h3 class="rk-tajuk" lang="ar" dir="rtl">ريكود ڤريستاسي موريد</h3>' +
      '<table class="rk-jadual" dir="rtl"><colgroup><col style="width:7.6%"><col style="width:42.4%"><col style="width:9%"><col style="width:7%"><col style="width:34%"></colgroup><tbody>' +
      '<tr class="rk-atas"><td colspan="2"><div class="rk-label">كڤوتوسن ڤڤريقساٴن :</div><div class="rk-nilai" dir="ltr">' + esc(rek.Peperiksaan) + (rek.Status_Sesi && rek.Status_Sesi !== 'Diterbitkan' ? ' (sementara)' : '') + '</div></td>' +
      '<td colspan="3"><div class="rk-label">بولن / تاهون :</div><div class="rk-nilai" dir="ltr">' + esc(bulanTahun) + '</div></td></tr>' +
      baris + '</tbody></table><div class="rk-kaki" dir="ltr">' + esc(m.Nama_Pelajar) + ' &middot; ' + esc(rek.Darjah || m.Darjah) + ' ' + esc(rek.Kelas || m.Kelas || '') + '</div></div>';
  }
  function cetakBuku(ids) {
    Promise.all([api('dataRekodMurid', { ids: ids }), muatKulit().catch(function () { return null; })]).then(function (hasil) {
      const r = hasil[0], kulit = hasil[1];
      if (!r.ok) return notif(r.mesej, 'ralat', 8000);
      if (!kulit) notif('Gambar kulit Buku Rekod tidak dijumpai. Pastikan fail gambar-cetak.js dimuat naik ke GitHub (folder yang sama dengan index.html).', 'ralat', 10000);
      let h = '';
      r.data.forEach(function (d) {
        h += (kulit ? halamanKulit(d.murid, d.rekod, kulit) : '') + halamanMaklumat(d.murid);
        if (!d.rekod.length) h += '<div class="halaman-a4 buku-rekod rekod-baru"><div class="kosong-blok">Belum ada keputusan peperiksaan untuk ' + esc(d.murid.Nama_Pelajar) + '.</div></div>';
        d.rekod.forEach(function (rek) { h += halamanRekod(d.murid, rek); });
        if (kulit) h += halamanBelakang(kulit);
      });
      S.cetak(h, 'Buku Rekod Prestasi Murid (' + r.data.length + ' pelajar)');
    });
  }
  function cetakSemua() {
    if (!st.data || !st.data.pelajar.length) return notif('Papar kelas terlebih dahulu.', 'ralat');
    cetakBuku(st.data.pelajar.map(function (p) { return p.ID_Pelajar; }).slice(0, 40));
  }

  S.muatGambarCetak = muatGambar;
  S.bukuRekod = { halamanRekod: halamanRekod, halamanKulit: halamanKulit, halamanMaklumat: halamanMaklumat, halamanBelakang: halamanBelakang };
  S.halaman.Prestasi = muatHalaman;
  Object.assign(S.aksi, {
    'pr-muat': muatKelas, 'pr-lihat': function (el) { lihat(el.getAttribute('data-id')); },
    'pr-buku': function (el) { cetakBuku([el.getAttribute('data-id')]); }, 'pr-cetak-semua': cetakSemua
  });
  $('prKelas').addEventListener('change', muatKelas);
})();
