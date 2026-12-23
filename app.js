/* SRIAS: logik paparan. Semua data dinamik dilepaskan (escape) sebelum dipaparkan (perlindungan XSS). */
(function () {
  'use strict';
  window.SRIAS = window.SRIAS || { halaman: {}, aksi: {} };
  const esc = window.KANDUNGAN.esc;
  const CFG = window.SRIAS_CONFIG || {};
  const $ = function (id) { return document.getElementById(id); };

  const STATE = { halaman: null, denyut: null, timerDenyut: null, token: '', pengguna: null, info: null, senaraiPengguna: [], tapis: 'semua', bahasa: 'ms', sandaranAuto: false, tamatMasa: null, dataSaya: null };

  /* ===== IKON (SVG garis, formal) ===== */
  const IKON = {
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M16 7l3 3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    wallet: '<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5L17 22l-5-3-5 3 1.5-8.5"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    trend: '<path d="M3 17l6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
    school: '<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6M12 9v.01"/>'
  };
  function ikon(n) { return '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true">' + (IKON[n] || '') + '</svg>'; }
  function isiIkon(root) {
    (root || document).querySelectorAll('[data-ikon]').forEach(function (el) { el.innerHTML = ikon(el.getAttribute('data-ikon')); el.style.display = 'inline-flex'; });
  }

  /* ===== API: GitHub Pages (fetch) atau Apps Script (google.script.run) ===== */
  /* Senarai yang kerap dipakai (sesi peperiksaan, kelas) disimpan sementara dalam memori pelayar.
     Paparan diisi serta-merta daripada simpanan, kemudian dikemas kini dengan data terkini daripada pelayan. */
  const SIMPANAN = {}, SEDANG = {};
  function senaraiPantas(tindakan) {
    const kunci = STATE.token + '|' + tindakan;
    if (!SEDANG[kunci]) {
      SEDANG[kunci] = api(tindakan, {}, true).then(function (r) { delete SEDANG[kunci]; if (r && r.ok) SIMPANAN[kunci] = r; return r; });
    }
    return { segera: SIMPANAN[kunci] || null, segar: SEDANG[kunci] };
  }
  function lupakanSenarai(tindakan) { Object.keys(SIMPANAN).forEach(function (k) { if (!tindakan || k.slice(-tindakan.length - 1) === '|' + tindakan) delete SIMPANAN[k]; }); }
  window.SRIAS.senaraiPantas = senaraiPantas; window.SRIAS.lupakanSenarai = lupakanSenarai;
  function api(tindakan, data, tanpaLoader) {
    if (!tanpaLoader) setLoading(true);
    const req = { tindakan: tindakan, token: STATE.token, data: data || {} };
    const sudah = function (res) {
      if (!tanpaLoader) setLoading(false);
      if (res && res.ok === false && /SESI_TAMAT/.test(res.mesej || '')) {
        paksaLogout('Sesi anda telah tamat. Sila log masuk semula.');
      }
      return res;
    };
    const gagal = function (err) {
      if (!tanpaLoader) setLoading(false);
      return { ok: false, mesej: 'Pelayan tidak memberi jawapan yang sah. Semak: (1) URL Web App dalam config.js, (2) akses Web App ialah Anyone, (3) versi terkini Code.gs telah di-deploy (buka URL Web App dengan ?status=1), dan (4) sambungan internet anda.' + (err && err.message ? ' [' + err.message + ']' : '') };
    };
    if (window.google && window.google.script && window.google.script.run) {
      return new Promise(function (resolve) {
        window.google.script.run.withSuccessHandler(function (r) { resolve(sudah(r)); })
          .withFailureHandler(function (e) { resolve(gagal(e)); }).apiPanggil(JSON.stringify(req));
      });
    }
    if (!CFG.API_URL || CFG.API_URL.indexOf('https://script.google.com') !== 0) {
      if (!tanpaLoader) setLoading(false);
      return Promise.resolve({ ok: false, mesej: 'Konfigurasi belum lengkap: tetapkan API_URL dalam config.js.' });
    }
    return fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(sudah).catch(function (e) { return gagal(e); });
  }

  /* ===== UTILITI UI ===== */
  function setLoading(a) { $('loader').style.display = a ? 'flex' : 'none'; }
  function notif(mesej, jenis, ms) {
    const d = document.createElement('div');
    d.className = 'toast ' + (jenis === 'ralat' ? 'ralat' : 'ok');
    d.textContent = mesej;
    d.title = 'Klik untuk menutup';
    d.addEventListener('click', function () { d.remove(); });
    $('notifikasi').appendChild(d);
    setTimeout(function () { d.remove(); }, ms || 5200);
  }
  function amaran(id, mesej) { const e = $(id); if (!mesej) { e.style.display = 'none'; return; } e.textContent = mesej; e.style.display = 'block'; }
  function bukaModal(id) { $(id).style.display = 'flex'; }
  function tutupModal(id) { $(id).style.display = 'none'; }
  function badgeStatus(s) {
    const k = s === 'Aktif' ? 'b-aktif' : (s === 'Menunggu Kelulusan' || s === 'Baharu' || s === 'Dalam Proses') ? 'b-tunggu' : (s === 'Selesai') ? 'b-aktif' : 'b-gantung';
    return '<span class="badge ' + k + '">' + esc(s) + '</span>';
  }
  function kekuatan(el, nilai) {
    let k = 0;
    if (nilai.length >= 8) k++;
    if (/[A-Z]/.test(nilai) && /[a-z]/.test(nilai)) k++;
    if (/[0-9]/.test(nilai)) k++;
    if (/[^A-Za-z0-9]/.test(nilai) || nilai.length >= 12) k++;
    el.className = 'kekuatan' + (nilai ? ' k' + k : '');
  }
  function digit(s) { return String(s || '').replace(/[^0-9]/g, ''); }
  function sahKL(s) { return s.length >= 8 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /[0-9]/.test(s); }

  /* ===== DIALOG DALAM HALAMAN (menggantikan confirm/prompt pelayar yang boleh disekat) ===== */
  let dialogSemasa = null;
  function dialog(o) {
    if (dialogSemasa) { const lama = dialogSemasa; dialogSemasa = null; lama({ ya: false, nilai: '' }); }
    return new Promise(function (resolve) {
      const m = $('modalSahkan'), inp = $('sahInput'), ya = $('sahYa'), batal = $('sahBatal');
      $('sahTajuk').textContent = o.tajuk || 'Pengesahan'; $('sahMesej').textContent = o.mesej || '';
      $('sahBlokInput').style.display = o.input ? 'block' : 'none';
      if (o.input) { $('sahLabel').textContent = o.input.label || ''; inp.value = o.input.nilai || ''; inp.placeholder = o.input.placeholder || ''; inp.type = o.input.rahsia ? 'password' : 'text'; inp.classList.remove('ralat'); }
      ya.textContent = o.butang || 'Ya'; ya.className = 'btn ' + (o.bahaya ? 'btn-merah' : 'btn-primary');
      const tutup = function (hasil) { if (dialogSemasa === tutup) dialogSemasa = null; m.style.display = 'none'; ya.onclick = null; batal.onclick = null; inp.onkeydown = null; resolve(hasil); };
      dialogSemasa = tutup;
      ya.onclick = function () {
        if (o.input && o.input.wajib && !inp.value.trim()) { inp.classList.add('ralat'); inp.focus(); return; }
        tutup({ ya: true, nilai: inp.value.trim() });
      };
      batal.onclick = function () { tutup({ ya: false, nilai: '' }); };
      inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); ya.click(); } };
      m.style.display = 'flex';
      setTimeout(function () { (o.input ? inp : ya).focus(); }, 30);
    });
  }
  function sahkan(mesej, opsi) { return dialog(Object.assign({ mesej: mesej }, opsi || {})).then(function (r) { return r.ya; }); }
  function tanya(mesej, opsi) { return dialog(Object.assign({ mesej: mesej, input: { label: (opsi && opsi.label) || '', nilai: (opsi && opsi.nilai) || '', wajib: !opsi || opsi.wajib !== false } }, opsi || {})).then(function (r) { return r.ya ? r.nilai : null; }); }
  function cetak(html, tajuk) {
    $('tajukCetak').textContent = tajuk || 'Cetak';
    $('cetakKandungan').innerHTML = html;
    bukaModal('modalCetak');
    $('modalCetak').querySelector('.modal-box').scrollTop = 0;
  }

  /* ===== LATAR 3D ===== */
  function binaAdegan() {
    const dunia = $('dunia');
    dunia.innerHTML = '';
    const kecil = window.innerWidth < 700;
    const R = function (a, b) { return a + Math.random() * (b - a); };
    const kamera = document.createElement('div'); kamera.className = 'kamera'; dunia.appendChild(kamera);
    const tambah = function (html, kelas, gaya) {
      const d = document.createElement('div'); d.className = kelas; if (gaya) d.style.cssText = gaya; d.innerHTML = html || ''; kamera.appendChild(d); return d;
    };

    // Cahaya latar (kedalaman)
    tambah('', 'cahaya', '--l:18%;--a:30%;--c:var(--cahaya1)');
    tambah('', 'cahaya', '--l:84%;--a:62%;--c:var(--cahaya2)');
    // Grid lantai bergerak
    tambah('', 'lantai');

    // Prisma oktagon: rujukan geometri Islam. apotem = sisi / (2 tan 22.5 darjah)
    const prisma = function (x, y, z, sisi, tinggi, saat, songsang, opasiti, cincin) {
      const ap = (sisi / (2 * Math.tan(Math.PI / 8))).toFixed(1);
      let muka = '';
      for (let i = 0; i < 8; i++) muka += '<div class="sisi" style="--i:' + i + '"></div>';
      const dm = (sisi * 3.1).toFixed(0);
      tambah('<div class="putar">' + muka + '</div>' + (cincin ? '<div class="cincin" style="--dm:' + dm + 'px;--d:' + (saat * 0.7).toFixed(0) + 's"></div>' : ''),
        'prisma' + (songsang ? ' songsang' : ''),
        '--x:' + x + '%;--y:' + y + '%;--z:' + z + 'px;--a:' + sisi + 'px;--h:' + tinggi + 'px;--ap:' + ap + 'px;--d:' + saat + 's;--o:' + opasiti);
    };
    prisma(50, 44, -260, 250, 640, 70, false, 1, true);     // utama, di belakang kad log masuk
    if (!kecil) {
      prisma(14, 60, -420, 130, 340, 52, true, 0.85, false); // kiri
      prisma(87, 36, -380, 150, 400, 60, false, 0.85, true); // kanan
    }

    // Panel kaca terapung (lambang dokumen / pentadbiran)
    const bilPanel = kecil ? 5 : 9;
    for (let i = 0; i < bilPanel; i++) {
      const kiri = i % 2 === 0, w = R(130, 250);
      tambah('', 'panel', '--l:' + (kiri ? R(2, 24) : R(66, 90)).toFixed(1) + '%;--a:' + R(8, 78).toFixed(1) + '%;--w:' + w.toFixed(0) + 'px;--h:' + (w * R(0.55, 0.75)).toFixed(0) + 'px;--z:' + R(-520, 120).toFixed(0) + 'px;--rx:' + R(-16, 16).toFixed(0) + 'deg;--ry:' + R(-26, 26).toFixed(0) + 'deg;--d:' + R(7, 13).toFixed(1) + 's;--t:-' + R(0, 10).toFixed(1) + 's');
    }

    // Debu cahaya halus naik perlahan
    for (let i = 0; i < (kecil ? 12 : 26); i++) {
      tambah('', 'debu', '--l:' + R(0, 100).toFixed(1) + '%;--sz:' + R(2, 4.2).toFixed(1) + 'px;--d:' + R(18, 36).toFixed(0) + 's;--t:-' + R(0, 36).toFixed(0) + 's;--dx:' + R(-60, 60).toFixed(0) + 'px;--z:' + R(-380, 180).toFixed(0) + 'px');
    }
    // Sapuan cahaya halus
    tambah('', 'kilat');

    if (window.matchMedia('(hover: hover)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.addEventListener('pointermove', function (e) {
        const x = e.clientX / window.innerWidth - .5, y = e.clientY / window.innerHeight - .5;
        dunia.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        dunia.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
      }, { passive: true });
    }
  }
  function modAdegan(m) { $('adegan').className = 'mod-' + m; }

  function pasangTilt(selector, maks, root) {
    if (!window.matchMedia('(hover: hover)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    (root || document).addEventListener('pointermove', function (e) {
      const el = e.target.closest && e.target.closest(selector);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = 'perspective(900px) rotateX(' + (-y * maks).toFixed(2) + 'deg) rotateY(' + (x * maks).toFixed(2) + 'deg)';
    });
    (root || document).addEventListener('pointerout', function (e) {
      const el = e.target.closest && e.target.closest(selector);
      if (el && !el.contains(e.relatedTarget)) el.style.transform = '';
    });
  }

  /* ===== KAKI HALAMAN & MODAL MAKLUMAT ===== */
  function binaKaki() {
    const v = STATE.info ? STATE.info.versi : '(tiada sambungan ke pelayan)';
    const html = '<div class="pautan">' +
      '<button type="button" data-aksi="buka-info" data-info="privasi">Data Privasi</button>' +
      '<button type="button" data-aksi="buka-info" data-info="terma">Terma &amp; Syarat</button>' +
      '<button type="button" data-aksi="buka-info" data-info="faq">Soalan Lazim (FAQ)</button>' +
      '<button type="button" data-aksi="buka-info" data-info="versi">Versi Sistem ' + esc(v) + '</button></div>' +
      '<div>Hak Cipta &copy; ' + new Date().getFullYear() + ' Sekolah Rendah Islam As Salam. Hak cipta terpelihara. Dilindungi di bawah Akta Perlindungan Data Peribadi 2010.</div>';
    $('kakiLogin').innerHTML = html; $('kakiPortal').innerHTML = html;
  }
  function paparInfo(jenis) {
    const K = window.KANDUNGAN, info = STATE.info || {};
    const tajuk = { privasi: 'Notis Privasi dan Perlindungan Data Peribadi (PDPA 2010)', terma: 'Terma dan Syarat Penggunaan', faq: 'Soalan Lazim (FAQ)', versi: 'Versi Sistem' }[jenis];
    $('tajukInfo').textContent = tajuk;
    $('pilihBahasa').style.display = jenis === 'privasi' ? 'flex' : 'none';
    let h = '';
    if (jenis === 'privasi') h = STATE.bahasa === 'en' ? K.privasiEN(info) : K.privasiMS(info);
    else if (jenis === 'terma') h = K.terma(info);
    else if (jenis === 'faq') h = K.faq();
    else h = K.versi(info);
    $('kandunganInfo').innerHTML = h;
    $('modalInfo').dataset.jenis = jenis;
    bukaModal('modalInfo');
    $('modalInfo').querySelector('.modal-box').scrollTop = 0;
  }
  function muatMaklumatAwam() {
    return api('maklumatAwam', {}, true).then(function (r) {
      if (r && r.ok) STATE.info = r;
      binaKaki();
    });
  }

  /* ===== LOG MASUK / DAFTAR ===== */
  function tabAuth(mod) {
    const daftar = mod === 'daftar';
    $('panelLogin').style.display = daftar ? 'none' : 'block';
    $('panelDaftar').style.display = daftar ? 'block' : 'none';
    $('tabLogin').classList.toggle('aktif', !daftar);
    $('tabDaftar').classList.toggle('aktif', daftar);
    $('kadLogin').classList.toggle('lebar', daftar);
    if (daftar) { STATE.mulaDaftar = Date.now(); }
  }

  function prosesLogin(e) {
    e.preventDefault();
    amaran('loginAlert', '');
    const identiti = $('loginIdentiti').value.trim(), kl = $('loginPassword').value;
    if (!identiti || !kl) { amaran('loginAlert', 'Sila masukkan ID Pengguna dan Kata Laluan.'); return; }
    api('login', { identiti: identiti, kataLaluan: kl }).then(function (res) {
      $('loginPassword').value = '';
      if (!res.ok) { amaran('loginAlert', res.mesej); return; }
      STATE.token = res.token; STATE.pengguna = res.pengguna;
      sessionStorage.setItem('SRIAS_TOKEN', res.token);
      sessionStorage.setItem('SRIAS_USER', JSON.stringify(res.pengguna));
      mulakanPortal();
    });
  }

  function prosesDaftar(e) {
    e.preventDefault();
    amaran('daftarAlert', '');
    const peranan = $('dfPeranan').value;
    const d = {
      Peranan: peranan,
      Nama_Penuh: $('dfNama').value.trim().toUpperCase(),
      Nama_Pengguna: $('dfID').value.trim().toUpperCase(), No_Telefon: digit($('dfTel').value),
      Emel: $('dfEmel').value.trim().toLowerCase(),
      Nama_Pelajar: $('dfNamaPelajar').value.trim().toUpperCase(), Darjah_Pelajar: $('dfDarjah').value.trim().toUpperCase(),
      Kata_Laluan: $('dfKL').value, Sahkan_Kata_Laluan: $('dfKL2').value,
      Persetujuan_PDPA: $('dfSetuju').checked,
      laman_web: $('dfUmpan').value,
      masaIsiSaat: Math.round((Date.now() - (STATE.mulaDaftar || Date.now())) / 1000)
    };
    let ralat = '';
    if (d.Nama_Penuh.length < 3) ralat = 'Sila masukkan nama penuh.';
    else if (!/^[A-Z0-9][A-Z0-9._-]{3,19}$/.test(d.Nama_Pengguna)) ralat = 'ID Pengguna mestilah 4 hingga 20 aksara: huruf, nombor, titik, garis bawah atau sengkang.';
    else if (d.No_Telefon.length < 9) ralat = 'No. telefon tidak sah.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.Emel)) ralat = 'Format alamat emel tidak sah.';
    else if (peranan === 'IbuBapa' && d.Nama_Pelajar.length < 3) { ralat = 'Sila masukkan nama pelajar di bawah jagaan anda.'; selarasBorangDaftar(); }
    else if (!sahKL(d.Kata_Laluan)) ralat = 'Kata laluan mestilah sekurang-kurangnya 8 aksara dengan huruf besar, huruf kecil dan nombor.';
    else if (d.Kata_Laluan !== d.Sahkan_Kata_Laluan) ralat = 'Pengesahan kata laluan tidak sepadan.';
    else if (!d.Persetujuan_PDPA) ralat = 'Anda mesti bersetuju dengan Notis Privasi (PDPA 2010) untuk meneruskan.';
    if (ralat) { amaran('daftarAlert', ralat); $('kadLogin').scrollIntoView({ block: 'nearest' }); return; }

    api('daftar', d).then(function (res) {
      if (!res.ok) { amaran('daftarAlert', res.mesej); return; }
      $('borangDaftar').reset();
      kekuatan($('dfKekuatan'), '');
      tabAuth('login');
      notif(res.mesej, 'ok', 9000);
    });
  }

  function prosesLogout() {
    const t = STATE.token;
    if (!t) { paksaLogout(); return; }
    api('logout', {}).then(function () { paksaLogout(); });
  }
  function paksaLogout(mesej) {
    lupakanSenarai();
    STATE.token = ''; STATE.pengguna = null;
    sessionStorage.removeItem('SRIAS_TOKEN'); sessionStorage.removeItem('SRIAS_USER');
    clearTimeout(STATE.tamatMasa); hentiDenyut();
    document.querySelectorAll('.modal-backdrop').forEach(function (m) { m.style.display = 'none'; });
    $('portalUtama').style.display = 'none';
    $('skrinLogin').style.display = 'flex';
    modAdegan('login');
    tabAuth('login');
    if (mesej) notif(mesej, 'ralat');
  }

  /* Auto log keluar apabila tidak aktif */
  function tetapTamatMasa() {
    clearTimeout(STATE.tamatMasa);
    if (!STATE.token) return;
    const minit = Number(CFG.IDLE_LOGOUT_MINIT) || 20;
    STATE.tamatMasa = setTimeout(function () {
      api('logout', {}, true).then(function () { paksaLogout('Anda dilog keluar secara automatik kerana tidak aktif.'); });
    }, minit * 60000);
  }

  /* ===== PORTAL ===== */
  function mulakanPortal() {
    $('skrinLogin').style.display = 'none';
    $('portalUtama').style.display = 'block';
    modAdegan('dalam');
    const u = STATE.pengguna;
    $('namaPenggunaTopbar').textContent = u.Nama_Penuh;
    $('paparPerananSidebar').textContent = 'PORTAL ' + ({ IbuBapa: 'IBU BAPA', Guru: 'GURU', Admin: 'ADMIN' }[u.Peranan] || '');
    binaMenu(u);
    tetapTamatMasa();
    mulaDenyut();
    if (u.WajibTukarKL) {
      bukaHalaman('Profil', 'Profil dan Privasi');
      notif('Anda menggunakan kata laluan sementara. Sila tukar kata laluan sebelum meneruskan.', 'ralat', 9000);
      return;
    }
    if (u.PerluSetujuNotis) bukaModal('modalSetuju');
    bukaHalaman('Dashboard', 'Papan Pemuka');
  }

  function navItem(kod, tajuk, ik, jenis, lencana) {
    return '<button type="button" class="nav-item" data-aksi="nav" data-jenis="' + jenis + '" data-kod="' + esc(kod) + '" data-tajuk="' + esc(tajuk) + '">' + ikon(ik) + '<span>' + esc(tajuk) + '</span>' + (lencana ? '<span class="lencana" id="lenc' + esc(kod) + '"></span>' : '') + '</button>';
  }
  function kumpulanNav(id, tajuk, ik, item) {
    return '<div class="nav-kumpulan" data-kumpulan="' + id + '"><button type="button" class="nav-kepala" data-aksi="nav-kumpulan" data-id="' + id + '" aria-expanded="false">' + ikon(ik) +
      '<span class="nav-tajuk">' + esc(tajuk) + '</span><span class="lencana-kump"></span><span class="chevron">' + ikon('chevron') + '</span></button><div class="nav-isi">' + item.join('') + '</div></div>';
  }
  /* Susunan menu: Menu Utama, Pelajar, Guru, Yuran, Peperiksaan, Pentadbiran, Akaun. Kumpulan dibuka apabila ditekan. */
  function binaMenu(u) {
    let h = '<div class="nav-label">Menu Utama</div>' + navItem('Dashboard', 'Papan Pemuka', 'grid', 'halaman');
    const K = [];
    if (u.Peranan === 'Admin') {
      K.push(kumpulanNav('pelajar', 'Pelajar', 'users', [
        navItem('Pelajar', 'Pengurusan Pelajar', 'users', 'halaman'), navItem('Kelas', 'Senarai Kelas', 'school', 'halaman'), navItem('NaikKelas', 'Naik Kelas Akhir Tahun', 'trend', 'halaman')]));
      K.push(kumpulanNav('guru', 'Guru', 'user', [navItem('Guru', 'Maklumat Guru', 'user', 'halaman')]));
      K.push(kumpulanNav('yuran', 'Yuran', 'wallet', [
        navItem('JenisYuran', 'Senarai Yuran', 'sliders', 'halaman'), navItem('Bil', 'Bil Yuran', 'file', 'halaman'), navItem('Bayaran', 'Pengesahan Bayaran', 'wallet', 'halaman', true),
        navItem('LaporanYuran', 'Laporan Tunggakan', 'chart', 'halaman'), navItem('Peringatan', 'Peringatan WhatsApp', 'chat', 'halaman'), navItem('BukuTunai', 'Buku Tunai', 'book', 'halaman')]));
      K.push(kumpulanNav('exam', 'Peperiksaan', 'book', [
        navItem('Markah', 'Kemasukan Markah', 'edit', 'halaman'), navItem('SlipExam', 'Slip dan Keputusan', 'file', 'halaman'), navItem('JadualMarkah', 'Markah Keseluruhan', 'chart', 'halaman'), navItem('Prestasi', 'Prestasi Pelajar', 'trend', 'halaman'),
        navItem('TetapanExam', 'Tetapan Peperiksaan', 'sliders', 'halaman'), navItem('TahanKeputusan', 'Tahanan Keputusan', 'lock', 'halaman'), navItem('Upkk', 'Keputusan UPKK', 'award', 'halaman')]));
      K.push(kumpulanNav('admin', 'Pentadbiran', 'shield', [
        navItem('Pengguna', 'Pengurusan Pengguna', 'users', 'halaman', true), navItem('Audit', 'Log Audit Sistem', 'shield', 'halaman'),
        navItem('Sandaran', 'Sandaran Data', 'db', 'halaman'), navItem('Tetapan', 'Tetapan Sistem', 'sliders', 'halaman')]));
    } else if (u.Peranan === 'Guru') {
      K.push(kumpulanNav('pelajar', 'Pelajar', 'users', [navItem('Pelajar', 'Daftar dan Urus Pelajar', 'users', 'halaman')]));
      K.push(kumpulanNav('exam', 'Peperiksaan', 'book', [navItem('Markah', 'Kemasukan Markah', 'edit', 'halaman'), navItem('SlipExam', 'Slip dan Keputusan', 'file', 'halaman'), navItem('JadualMarkah', 'Markah Keseluruhan', 'chart', 'halaman'), navItem('Prestasi', 'Prestasi Pelajar', 'trend', 'halaman'), navItem('x6', 'Analisis Kelas', 'chart', 'akan')]));
      const bendahari = !!(u.Akses_Modul && u.Akses_Modul.kewangan === true);
      K.push(kumpulanNav('yuran', 'Yuran', 'wallet', bendahari ? [
        navItem('Kutipan', 'Kutipan Yuran', 'wallet', 'halaman'), navItem('Bayaran', 'Pengesahan Bayaran', 'file', 'halaman', true), navItem('BukuTunai', 'Buku Tunai', 'book', 'halaman')]
        : [navItem('Kutipan', 'Kutipan Tunai Kelas', 'wallet', 'halaman')]));
    } else {
      K.push(kumpulanNav('yuran', 'Yuran', 'wallet', [navItem('YuranSaya', 'Yuran dan Resit', 'file', 'halaman')]));
      K.push(kumpulanNav('exam', 'Peperiksaan', 'book', [navItem('KeputusanSaya', 'Keputusan Anak', 'award', 'halaman'), navItem('Prestasi', 'Prestasi Anak', 'trend', 'halaman')]));
    }
    K.push(kumpulanNav('akaun', 'Akaun', 'user', [navItem('Profil', 'Profil dan Privasi', 'key', 'halaman')]));
    $('menuNavigasi').innerHTML = h + K.join('');
    kiraLencanaKump();
    if (STATE.pemerhatiNav) STATE.pemerhatiNav.disconnect();
    if (window.MutationObserver) { STATE.pemerhatiNav = new MutationObserver(kiraLencanaKump); STATE.pemerhatiNav.observe($('menuNavigasi'), { subtree: true, childList: true, characterData: true }); }
  }
  function kiraLencanaKump() {
    document.querySelectorAll('.nav-kumpulan').forEach(function (k) {
      let jum = 0;
      k.querySelectorAll('.lencana').forEach(function (l) { jum += parseInt(l.textContent, 10) || 0; });
      const e = k.querySelector('.lencana-kump'), v = jum > 0 ? String(jum) : '';
      if (e.textContent !== v) e.textContent = v;
    });
  }
  function tetapKumpulan(terbuka) {
    document.querySelectorAll('.nav-kumpulan').forEach(function (k) {
      const buka = k === terbuka;
      k.classList.toggle('buka', buka);
      k.querySelector('.nav-kepala').setAttribute('aria-expanded', buka ? 'true' : 'false');
    });
  }
  function toggleKumpulan(id) {
    const k = document.querySelector('.nav-kumpulan[data-kumpulan="' + id + '"]');
    if (!k) return;
    tetapKumpulan(k.classList.contains('buka') ? null : k);
  }

  function setNav(kod) {
    let aktif = null;
    document.querySelectorAll('.nav-item').forEach(function (i) { const a = i.getAttribute('data-kod') === kod; i.classList.toggle('active', a); if (a) aktif = i; });
    tetapKumpulan(aktif ? aktif.closest('.nav-kumpulan') : null);
    if (window.innerWidth <= 860) $('sidebar').classList.remove('open');
  }

  function bukaHalaman(kod, tajuk) {
    if (STATE.pengguna && STATE.pengguna.WajibTukarKL && kod !== 'Profil') {
      notif('Sila tukar kata laluan sementara anda terlebih dahulu.', 'ralat'); kod = 'Profil'; tajuk = 'Profil dan Privasi';
    }
    setNav(kod);
    STATE.halaman = { kod: kod, tajuk: tajuk };
    $('tajukHalaman').textContent = tajuk;
    document.querySelectorAll('.halaman-sek').forEach(function (s) { s.style.display = 'none'; });
    $('sec' + kod).style.display = 'block';
    window.scrollTo(0, 0);
    ({ Dashboard: muatDashboard, Pengguna: muatPengguna, Audit: muatAudit, Sandaran: muatSandaran, Tetapan: muatTetapan, Profil: paparProfil }[kod] || window.SRIAS.halaman[kod] || function () {})();
  }
  function bukaAkanDatang(tajuk, kod) {
    setNav(kod);
    STATE.halaman = { kod: kod, tajuk: tajuk, akan: true };
    $('tajukHalaman').textContent = tajuk;
    document.querySelectorAll('.halaman-sek').forEach(function (s) { s.style.display = 'none'; });
    $('tajukModulAkanDatang').textContent = tajuk;
    $('secFasaAkanDatang').style.display = 'block';
  }

  /* ===== SEGAR SEMULA & DENYUT (Admin menerima kemas kini pantas) ===== */
  function tandaMasaSegar() {
    const d = new Date(), p = function (n) { return ('0' + n).slice(-2); };
    $('masaSegar').textContent = 'Dikemas kini ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function segarSemula(senyap) {
    const h = STATE.halaman;
    if (!h || !STATE.token) return;
    const btn = $('btnSegar');
    btn.classList.add('berputar'); setTimeout(function () { btn.classList.remove('berputar'); }, 900);
    const y = window.scrollY;
    if (h.akan) bukaAkanDatang(h.tajuk, h.kod); else bukaHalaman(h.kod, h.tajuk);
    setTimeout(function () { window.scrollTo(0, y); }, 500);
    tandaMasaSegar();
    if (!senyap) notif('Data dimuat semula.', 'ok', 1800);
  }
  const HALAMAN_BERKAITAN = { pendaftaranMenunggu: 'Pengguna', bayaranMenunggu: 'Bayaran' };
  const TEKS_DENYUT = { pendaftaranMenunggu: 'pendaftaran baharu menunggu kelulusan', bayaranMenunggu: 'bayaran baharu menunggu pengesahan' };
  function kemaskiniLencana(d) {
    [['lencPengguna', d.pendaftaranMenunggu], ['lencBayaran', d.bayaranMenunggu]].forEach(function (x) { const e = $(x[0]); if (e) e.textContent = x[1] > 0 ? x[1] : ''; });
  }
  function denyut() {
    if (!STATE.token || !STATE.pengguna || STATE.pengguna.Peranan !== 'Admin' || document.visibilityState !== 'visible') return;
    api('denyut', {}, true).then(function (r) {
      if (!r || !r.ok) return;
      kemaskiniLencana(r);
      const lama = STATE.denyut; STATE.denyut = r;
      if (!lama) return;
      let perluSegar = false;
      Object.keys(TEKS_DENYUT).forEach(function (k) {
        if (r[k] > lama[k]) {
          notif((r[k] - lama[k]) + ' ' + TEKS_DENYUT[k] + '.', 'ok', 7000);
          if (STATE.halaman && (STATE.halaman.kod === HALAMAN_BERKAITAN[k] || STATE.halaman.kod === 'Dashboard')) perluSegar = true;
        }
      });
      if (perluSegar) segarSemula(true);
    });
  }
  function mulaDenyut() {
    hentiDenyut(); STATE.denyut = null;
    if (STATE.pengguna && STATE.pengguna.Peranan === 'Admin') { denyut(); STATE.timerDenyut = setInterval(denyut, 45000); }
  }
  function hentiDenyut() { if (STATE.timerDenyut) clearInterval(STATE.timerDenyut); STATE.timerDenyut = null; }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') denyut(); });

  /* ===== DASHBOARD ===== */
  function kad(tajuk, nilai, amar) { return '<div class="stat-card"><h4>' + esc(tajuk) + '</h4><div class="val' + (amar ? ' amaran' : '') + '">' + esc(nilai) + '</div></div>'; }
  function jadualKosong(n, msg) { return '<tr><td colspan="' + n + '" class="kosong">' + esc(msg) + '</td></tr>'; }

  /* ===== DASHBOARD: salam, visual teknologi, graf ===== */
  const SVG_NS_HERO = '<svg class="hero-jaringan" viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="hgA" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
    '<g class="hj-garis"><path d="M40 160 L150 90 L270 130 L380 50 L500 110 L580 60"/><path d="M150 90 L200 190 L330 170 L270 130"/><path d="M380 50 L430 160 L500 110"/><path d="M60 40 L150 90"/><path d="M330 170 L430 160"/></g>' +
    '<g class="hj-titik"><circle cx="40" cy="160" r="4"/><circle cx="150" cy="90" r="6"/><circle cx="270" cy="130" r="5"/><circle cx="380" cy="50" r="7"/><circle cx="500" cy="110" r="5"/><circle cx="580" cy="60" r="4"/><circle cx="200" cy="190" r="4"/><circle cx="330" cy="170" r="5"/><circle cx="430" cy="160" r="4"/><circle cx="60" cy="40" r="3"/></g>' +
    '<circle class="hj-denyut" cx="380" cy="50" r="10"/><circle class="hj-denyut d2" cx="150" cy="90" r="9"/></svg>';
  function tarikhHero() {
    const d = new Date(), o = { timeZone: 'Asia/Kuala_Lumpur' };
    let m = '', h = '';
    try { m = d.toLocaleDateString('ms-MY', Object.assign({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, o)); } catch (e) { m = d.toDateString(); }
    try { h = d.toLocaleDateString('ms-MY-u-ca-islamic', Object.assign({ day: 'numeric', month: 'long', year: 'numeric' }, o)); } catch (e) { h = ''; }
    return m + (h ? ' | ' + h + (/H$/.test(h) ? '' : ' H') : '');
  }
  function ucapanMasa() {
    const j = parseInt(new Date().toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Kuala_Lumpur' }), 10);
    return j < 12 ? 'Selamat pagi' : j < 15 ? 'Selamat tengah hari' : j < 19 ? 'Selamat petang' : 'Selamat malam';
  }
  function hero(u, peranan, sesiSek) {
    const gelaran = peranan === 'IbuBapa' ? 'Encik / Puan' : 'Ustaz / Ustazah';
    const label = { Admin: 'Pentadbir Sekolah', Guru: 'Guru', IbuBapa: 'Ibu Bapa / Penjaga' }[peranan];
    return '<div class="hero">' + SVG_NS_HERO + '<div class="hero-isi"><div class="hero-salam">Assalamualaikum</div><h2 class="hero-gelaran">' + gelaran + '</h2><div class="hero-nama">' + esc(u.Nama_Penuh) + '</div>' +
      '<p class="hero-sapa">' + ucapanMasa() + '. Semoga urusan anda dipermudahkan hari ini.</p>' +
      '<div class="hero-cip"><span>' + esc(label) + '</span><span>Sesi ' + esc(sesiSek || '') + '</span><span id="heroJam"></span></div><div class="hero-tarikh">' + esc(tarikhHero()) + '</div></div>' +
      '<div class="hero-orb" aria-hidden="true"><i></i><i></i><i></i></div></div>';
  }
  function mulaJam() {
    if (STATE.timerJam) clearInterval(STATE.timerJam);
    const kemas = function () {
      const e = $('heroJam');
      if (!e) { clearInterval(STATE.timerJam); STATE.timerJam = null; return; }
      e.textContent = new Date().toLocaleTimeString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };
    kemas(); STATE.timerJam = setInterval(kemas, 1000);
  }
  function kadAngka(tajuk, nilai, ik, opsi) {
    opsi = opsi || {};
    const n = Number(nilai);
    return '<div class="stat-card ' + (opsi.nada || '') + '"><div class="stat-ikon">' + ikon(ik) + '</div><h4>' + esc(tajuk) + '</h4><div class="val' + (opsi.amaran ? ' amaran' : '') + '" data-naik="' + (isFinite(n) ? n : '') + '" data-awalan="' + esc(opsi.awalan || '') + '" data-perpuluhan="' + (opsi.perpuluhan || 0) + '">' + esc((opsi.awalan || '') + nilai) + '</div></div>';
  }
  function animasiAngka(akar) {
    akar.querySelectorAll('[data-naik]').forEach(function (e) {
      const sasaran = parseFloat(e.getAttribute('data-naik'));
      if (!isFinite(sasaran) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const awalan = e.getAttribute('data-awalan') || '', dp = parseInt(e.getAttribute('data-perpuluhan'), 10) || 0, mula = performance.now(), tempoh = 900;
      (function langkah(t) {
        const p = Math.min(1, (t - mula) / tempoh), v = sasaran * (1 - Math.pow(1 - p, 3));
        e.textContent = awalan + v.toFixed(dp);
        if (p < 1) requestAnimationFrame(langkah);
      })(mula);
    });
  }
  function donut(bahagian, tengah, sub) {
    const jum = bahagian.reduce(function (a, b) { return a + b.v; }, 0), R = 52, C = 2 * Math.PI * R;
    let off = 0, h = '<svg class="donut" viewBox="0 0 140 140" role="img" aria-label="' + esc(sub) + '"><circle cx="70" cy="70" r="' + R + '" class="donut-latar"/>';
    if (jum > 0) bahagian.forEach(function (b) {
      const len = b.v / jum * C;
      h += '<circle cx="70" cy="70" r="' + R + '" class="donut-bahagian ' + b.k + '" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '"><title>' + esc(b.l + ': ' + b.v) + '</title></circle>';
      off += len;
    });
    return h + '<text x="70" y="68" text-anchor="middle" class="donut-tengah">' + esc(tengah) + '</text><text x="70" y="86" text-anchor="middle" class="donut-sub">' + esc(sub) + '</text></svg>' +
      '<div class="legenda">' + bahagian.map(function (b) { return '<span><i class="' + b.k + '"></i>' + esc(b.l) + ' <b>' + esc(b.t !== undefined ? b.t : b.v) + '</b></span>'; }).join('') + '</div>';
  }
  function carta(senarai, unit, kelas) {
    const maks = Math.max.apply(null, senarai.map(function (x) { return x.v; }).concat([1]));
    return '<div class="carta-palang ' + (kelas || '') + '">' + senarai.map(function (x, i) {
      return '<div class="cp-lajur"><span class="cp-nilai">' + esc(unit ? unit + Math.round(x.v) : x.v) + '</span><div class="cp-bar"><i style="height:' + Math.max(4, x.v / maks * 100) + '%; animation-delay:' + (i * 70) + 'ms"></i></div><span class="cp-label">' + esc(x.l) + '</span></div>';
    }).join('') + '</div>';
  }
  function pintas(senarai) {
    return '<div class="pintasan">' + senarai.map(function (p) {
      return '<button type="button" class="pintas" data-aksi="nav" data-jenis="halaman" data-kod="' + esc(p[0]) + '" data-tajuk="' + esc(p[1]) + '"><span class="pintas-ikon">' + ikon(p[2]) + '</span><span>' + esc(p[1]) + '</span></button>';
    }).join('') + '</div>';
  }
  function muatDashboard() {
    /* Pramuat senarai peperiksaan dan kelas supaya halaman Peperiksaan dibuka tanpa menunggu. */
    if (STATE.pengguna && (STATE.pengguna.Peranan === 'Admin' || STATE.pengguna.Peranan === 'Guru')) setTimeout(function () { senaraiPantas('senaraiSesi'); senaraiPantas('senaraiKelas'); }, 800);
    api('dashboard').then(function (res) {
      if (!res.ok) { notif(res.mesej, 'ralat'); return; }
      const b = $('kandunganDashboard'), s = res.statistik, u = STATE.pengguna, g = res.grafik || {};
      let h = hero(u, res.peranan, res.sesiSekolah);
      if (res.peranan === 'Admin') {
        const dikutip = Number(s.jumlahKutipanYuran), tunggak = Number(s.jumlahTunggakan), jumBil = dikutip + tunggak;
        h += pintas([['Pelajar', 'Pelajar', 'users'], ['Bayaran', 'Sahkan Bayaran', 'wallet'], ['Bil', 'Bil Yuran', 'file'], ['Pengguna', 'Pengguna', 'shield'], ['Prestasi', 'Prestasi Pelajar', 'trend']]) +
          '<div class="stats-grid">' +
          kadAngka('Pelajar Aktif', s.jumlahPelajar, 'users') + kadAngka('Guru Aktif', s.jumlahGuru, 'user') +
          kadAngka('Pendaftaran Menunggu', s.pendaftaranMenunggu, 'shield', { amaran: s.pendaftaranMenunggu > 0 }) + kadAngka('Bayaran Menunggu', s.bayaranMenunggu, 'wallet', { amaran: s.bayaranMenunggu > 0 }) +
          kadAngka('Kutipan Yuran', s.jumlahKutipanYuran, 'wallet', { awalan: 'RM ', perpuluhan: 2 }) + kadAngka('Tunggakan', s.jumlahTunggakan, 'chart', { awalan: 'RM ', perpuluhan: 2, amaran: true }) +
          kadAngka('Ibu Bapa Aktif', s.ibuBapaAktif, 'users') + kadAngka('Sesi Peperiksaan', s.jumlahPeperiksaan, 'book') + '</div>' +
          '<div class="grid-graf">' +
          '<div class="card"><div class="card-header"><h3>Kutipan Yuran</h3></div>' + donut([{ v: dikutip, k: 'w1', l: 'Dikutip', t: 'RM ' + dikutip.toFixed(2) }, { v: tunggak, k: 'w2', l: 'Tunggakan', t: 'RM ' + tunggak.toFixed(2) }], jumBil > 0 ? Math.round(dikutip / jumBil * 100) + '%' : '-', 'kadar kutipan') + '</div>' +
          '<div class="card"><div class="card-header"><h3>Pelajar Mengikut Tahun</h3></div>' + ((g.darjah || []).length ? carta(g.darjah.map(function (x) { return { l: 'T' + x.Darjah, v: x.Bil }; }), '', 'ungu') : '<div class="kosong-blok">Belum ada pelajar.</div>') + '</div>' +
          '<div class="card"><div class="card-header"><h3>Kutipan 6 Bulan Terakhir (RM)</h3></div>' + carta((g.kutipan || []).map(function (x) { return { l: x.Label, v: x.Jumlah }; }), '', 'merah') + '</div>' +
          '<div class="card"><div class="card-header"><h3>Jantina Pelajar</h3></div>' + donut([{ v: (g.jantina || {}).L || 0, k: 'w1', l: 'Lelaki' }, { v: (g.jantina || {}).P || 0, k: 'w3', l: 'Perempuan' }], String(s.jumlahPelajar), 'pelajar') + '</div></div>' +
          '<div class="card"><div class="card-header"><h3>Aktiviti Terkini Sistem</h3></div><div class="table-responsive"><table><thead><tr><th>Masa</th><th>Pengguna</th><th>Modul</th><th>Tindakan</th><th>Butiran</th></tr></thead><tbody>' +
          (res.auditTerkini.map(function (a) { return '<tr><td>' + esc(a.Masa) + '</td><td>' + esc(a.ID_Pengguna) + ' (' + esc(a.Peranan) + ')</td><td>' + esc(a.Modul) + '</td><td><b>' + esc(a.Tindakan) + '</b></td><td>' + esc(a.Butiran_Perubahan) + '</td></tr>'; }).join('') || jadualKosong(5, 'Tiada rekod aktiviti lagi.')) + '</tbody></table></div></div>';
        b.innerHTML = h;
        const lb = $('lencBayaran'); if (lb) lb.textContent = s.bayaranMenunggu > 0 ? s.bayaranMenunggu : '';
        const lm = $('lencPengguna'); if (lm) lm.textContent = s.pendaftaranMenunggu > 0 ? s.pendaftaranMenunggu : '';
      } else if (res.peranan === 'Guru') {
        h += pintas([['Markah', 'Masuk Markah', 'edit'], ['SlipExam', 'Slip Keputusan', 'file'], ['Prestasi', 'Prestasi Kelas', 'trend'], ['Pelajar', 'Pelajar Saya', 'users']]) +
          '<div class="stats-grid">' + kadAngka('Kelas Seliaan', res.kelasSeliaan, 'school') + kadAngka('Pelajar Dalam Kelas', s.jumlahPelajarKelas, 'users') + kadAngka('Peperiksaan Dibuka', s.sesiPeperiksaanAktif, 'book') + '</div>' +
          '<div class="grid-graf"><div class="card"><div class="card-header"><h3>Jantina Kelas</h3></div>' + donut([{ v: (g.jantina || {}).L || 0, k: 'w1', l: 'Lelaki' }, { v: (g.jantina || {}).P || 0, k: 'w3', l: 'Perempuan' }], String(s.jumlahPelajarKelas), 'pelajar') + '</div>' +
          '<div class="card lebar-2"><div class="card-header"><h3>Senarai Pelajar Kelas Seliaan (' + esc(res.kelasSeliaan) + ')</h3></div><div class="table-responsive"><table><thead><tr><th>No. Matrik</th><th>Nama Pelajar</th><th>Jantina</th><th>Kelas</th></tr></thead><tbody>' +
          (res.senaraiPelajarKelas.map(function (p) { return '<tr><td>' + esc(p.No_Matrik) + '</td><td><b>' + esc(p.Nama_Pelajar) + '</b></td><td>' + esc(p.Jantina) + '</td><td>' + esc(p.Darjah) + ' ' + esc(p.Kelas) + '</td></tr>'; }).join('') || jadualKosong(4, 'Tiada pelajar direkodkan dalam kelas ini.')) + '</tbody></table></div></div></div>';
        b.innerHTML = h;
      } else {
        const anak = g.anak || [];
        h += pintas([['YuranSaya', 'Bayar Yuran', 'wallet'], ['KeputusanSaya', 'Keputusan Anak', 'award'], ['Prestasi', 'Prestasi Anak', 'trend']]) +
          '<div class="stats-grid">' + kadAngka('Anak Berdaftar', s.bilanganAnak, 'users') + kadAngka('Yuran Dibayar', s.jumlahDibayar, 'wallet', { awalan: 'RM ', perpuluhan: 2 }) + kadAngka('Baki Tunggakan', s.jumlahTunggakan, 'chart', { awalan: 'RM ', perpuluhan: 2, amaran: Number(s.jumlahTunggakan) > 0 }) + '</div>' +
          '<div class="grid-graf">' + anak.map(function (a) {
            return '<div class="card"><div class="card-header"><h3>' + esc(a.Nama) + '</h3></div>' + donut([{ v: a.Dibayar, k: 'w1', l: 'Dibayar', t: 'RM ' + a.Dibayar.toFixed(2) }, { v: a.Baki, k: 'w2', l: 'Baki', t: 'RM ' + a.Baki.toFixed(2) }], a.Asal > 0 ? Math.round(a.Dibayar / a.Asal * 100) + '%' : '-', 'yuran dijelaskan') + '</div>';
          }).join('') + '</div>' +
          '<div class="card"><div class="card-header"><h3>Anak di Sekolah Rendah Islam As Salam</h3></div><p class="teks-kecil" style="margin-bottom:12px;"><b>Akaun Bank Sekolah:</b> ' + esc(res.maklumatBank) + '</p><div class="table-responsive"><table><thead><tr><th>No. Matrik</th><th>Nama Anak</th><th>Tahun dan Kelas</th><th>Status</th></tr></thead><tbody>' +
          (res.senaraiAnak.map(function (a) { return '<tr><td>' + esc(a.No_Matrik) + '</td><td><b>' + esc(a.Nama_Pelajar) + '</b></td><td>' + esc(a.Darjah) + ' ' + esc(a.Kelas) + '</td><td>' + badgeStatus(a.Status_Pelajar) + '</td></tr>'; }).join('') || jadualKosong(4, 'Tiada rekod anak dipautkan kepada akaun anda. Sila hubungi pihak sekolah.')) + '</tbody></table></div></div>';
        b.innerHTML = h;
      }
      animasiAngka(b); mulaJam();
    });
  }

  /* ===== PENGGUNA ===== */
  function muatPengguna() {
    api('senaraiPengguna').then(function (res) {
      if (!res.ok) { notif(res.mesej, 'ralat'); return; }
      STATE.senaraiPengguna = res.data; paparPengguna();
    });
  }
  function paparPengguna() {
    const q = $('carianPengguna').value.toLowerCase();
    const menunggu = STATE.senaraiPengguna.filter(function (u) { return u.Status === 'Menunggu Kelulusan'; });
    $('bilMenunggu').textContent = menunggu.length ? '(' + menunggu.length + ')' : '';
    const lm = $('lencPengguna'); if (lm) lm.textContent = menunggu.length || '';
    const sumber = STATE.tapis === 'menunggu' ? menunggu : STATE.senaraiPengguna;
    const tapis = sumber.filter(function (u) {
      return !q || [u.Nama_Penuh, u.Emel, u.Peranan, u.ID_Pengguna].some(function (x) { return String(x).toLowerCase().indexOf(q) > -1; });
    });
    $('tbodyPengguna').innerHTML = tapis.map(function (u) {
      const tindak = u.Status === 'Menunggu Kelulusan'
        ? '<div class="baris-btn"><button type="button" class="btn btn-primary btn-sm" data-aksi="lulus" data-id="' + esc(u.ID_Pengguna) + '">Lulus</button><button type="button" class="btn btn-bahaya btn-sm" data-aksi="tolak" data-id="' + esc(u.ID_Pengguna) + '">Tolak</button><button type="button" class="btn btn-outline btn-sm" data-aksi="edit-pengguna" data-id="' + esc(u.ID_Pengguna) + '">Butiran</button></div>'
        : '<button type="button" class="btn btn-outline btn-sm" data-aksi="edit-pengguna" data-id="' + esc(u.ID_Pengguna) + '">Edit</button>';
      const padam = u.ID_Pengguna === STATE.pengguna.ID_Pengguna ? '' : ' <button type="button" class="btn btn-bahaya btn-sm" data-aksi="padam-pengguna" data-id="' + esc(u.ID_Pengguna) + '">Padam</button>';
      return '<tr><td><b>' + esc(u.Nama_Pengguna) + '</b><br><span class="teks-kecil">' + esc(u.ID_Pengguna) + '</span></td><td>' + esc(u.Nama_Penuh) + '</td><td>' + esc(u.Emel) + '<br><span class="teks-kecil">' + esc(u.No_Telefon || '-') + '</span></td><td><span class="badge b-peranan">' + esc(u.Peranan) + '</span></td><td>' + esc(u.Kelas_Seliaan || '-') + '</td><td>' + badgeStatus(u.Status) + '</td><td><div class="baris-btn">' + tindak + padam + '</div></td></tr>';
    }).join('') || jadualKosong(7, 'Tiada pengguna dijumpai.');
  }

  function ubahPerananBorang() { $('kotakKelasGuru').style.display = $('usrPeranan').value === 'Guru' ? 'block' : 'none'; }
  function bukaModalPengguna(u) {
    const baharu = !u;
    $('tajukModalPengguna').textContent = baharu ? 'Daftar Pengguna Baharu' : 'Kemaskini Pengguna (' + u.ID_Pengguna + ')';
    $('usrId').value = baharu ? '' : u.ID_Pengguna;
    $('usrNama').value = baharu ? '' : u.Nama_Penuh;
    $('usrEmel').value = baharu ? '' : u.Emel;
    $('usrID').value = baharu ? '' : u.Nama_Pengguna;
    $('usrTel').value = baharu ? '' : String(u.No_Telefon || '');
    $('usrPeranan').value = baharu ? 'IbuBapa' : u.Peranan;
    $('usrKelas').value = baharu ? '' : (u.Kelas_Seliaan || '');
    $('usrStatus').value = baharu ? 'Aktif' : u.Status;
    $('usrSetSemula').checked = false;
    $('kotakSetSemula').style.display = baharu ? 'none' : 'block';
    $('bantuanKLBaharu').style.display = baharu ? 'block' : 'none';
    const cat = $('catatanDaftar');
    if (!baharu && u.Catatan_Pendaftaran) { cat.style.display = 'block'; cat.textContent = 'Catatan pendaftaran: ' + u.Catatan_Pendaftaran; } else cat.style.display = 'none';
    let aks = baharu ? { yuran: true, peperiksaan: true, upkk: true, laporan: true } : {};
    if (!baharu) { try { aks = JSON.parse(u.Akses_Modul || '{}'); } catch (e) { aks = {}; } }
    ['pengguna', 'yuran', 'kewangan', 'peperiksaan', 'upkk', 'laporan'].forEach(function (k) { $('aks_' + k).checked = !!aks[k]; });
    ubahPerananBorang();
    bukaModal('modalPengguna');
  }
  function simpanPengguna(e) {
    e.preventDefault();
    const akses = {};
    ['pengguna', 'yuran', 'kewangan', 'peperiksaan', 'upkk', 'laporan'].forEach(function (k) { akses[k] = $('aks_' + k).checked; });
    const d = {
      ID_Pengguna: $('usrId').value, Nama_Penuh: $('usrNama').value.trim().toUpperCase(), Emel: $('usrEmel').value.trim().toLowerCase(),
      Nama_Pengguna: $('usrID').value.trim().toUpperCase(), No_Telefon: digit($('usrTel').value), Peranan: $('usrPeranan').value,
      Kelas_Seliaan: $('usrKelas').value.trim().toUpperCase(), Status: $('usrStatus').value, Akses_Modul: akses, Set_Semula_KL: $('usrSetSemula').checked
    };
    api('simpanPengguna', d).then(function (res) {
      if (!res.ok) { notif(res.mesej, 'ralat', 8000); return; }
      tutupModal('modalPengguna');
      notif(res.mesej, 'ok', /sementara/.test(res.mesej) ? 30000 : 5000);
      muatPengguna();
    });
  }
  function keputusanDaftar(id, keputusan) {
    const u = STATE.senaraiPengguna.find(function (x) { return x.ID_Pengguna === id; });
    const nama = u ? u.Nama_Penuh : id;
    let p;
    if (keputusan === 'tolak') p = dialog({ tajuk: 'Tolak Pendaftaran', mesej: 'Tolak permohonan ' + nama + '?', butang: 'Tolak', bahaya: true, input: { label: 'Sebab penolakan (pilihan)', nilai: '' } }).then(function (r) { return r.ya ? { catatan: r.nilai } : null; });
    else if (u && u.Peranan === 'Guru') p = dialog({ tajuk: 'Luluskan Akaun Guru', mesej: 'Luluskan ' + nama + ' sebagai guru?', butang: 'Luluskan', input: { label: 'Kelas seliaan (contoh: 3 FIRDAUS, atau SEMUA). Boleh dikosongkan dan ditetapkan kemudian.', nilai: '', placeholder: '3 FIRDAUS' } }).then(function (r) { return r.ya ? { kelas: r.nilai } : null; });
    else p = dialog({ tajuk: 'Luluskan Pendaftaran', mesej: 'Luluskan ' + nama + '? Pengguna akan dapat log masuk.', butang: 'Luluskan' }).then(function (r) { return r.ya ? {} : null; });
    p.then(function (extra) {
      if (!extra) return;
      const btn = document.querySelectorAll('#tbodyPengguna button[data-id="' + id.replace(/"/g, '') + '"]');
      btn.forEach(function (b) { b.disabled = true; });
      api('putuskanPendaftaran', Object.assign({ id: id, keputusan: keputusan }, extra)).then(function (res) {
        notif(res.mesej, res.ok ? 'ok' : 'ralat', 7000);
        muatPengguna();   // sentiasa muat semula supaya senarai dan butang kekal terkini
      });
    });
  }
  function padamPengguna(id) {
    const u = STATE.senaraiPengguna.find(function (x) { return x.ID_Pengguna === id; });
    if (!u) return;
    dialog({ tajuk: 'Padam Akaun', mesej: 'Padam akaun ' + u.Nama_Penuh + ' (' + u.Nama_Pengguna + ')? Tindakan ini tidak boleh dibatalkan. Pelajar yang dipautkan akan dinyahpautkan dan sesi pengguna ditamatkan.', butang: 'Padam Akaun', bahaya: true }).then(function (r) {
      if (!r.ya) return;
      api('padamPengguna', { id: id }).then(function (res) { notif(res.mesej, res.ok ? 'ok' : 'ralat', 7000); if (res.ok) muatPengguna(); });
    });
  }

  /* ===== AUDIT ===== */
  function muatAudit() {
    api('auditLog').then(function (res) {
      if (!res.ok) { notif(res.mesej, 'ralat'); return; }
      $('tbodyAudit').innerHTML = res.data.map(function (l) {
        return '<tr><td style="white-space:nowrap;">' + esc(l.Masa) + '</td><td>' + esc(l.ID_Pengguna) + '</td><td><span class="badge b-peranan">' + esc(l.Peranan) + '</span></td><td>' + esc(l.Modul) + '</td><td><b>' + esc(l.Tindakan) + '</b></td><td>' + esc(l.Butiran_Perubahan) + '</td></tr>';
      }).join('') || jadualKosong(6, 'Tiada rekod.');
    });
  }

  /* ===== SANDARAN ===== */
  function muatSandaran() {
    api('senaraiSandaran').then(function (res) {
      if (!res.ok) { notif(res.mesej, 'ralat'); return; }
      STATE.sandaranAuto = !!res.sandaranAuto;
      $('btnSandarAuto').textContent = 'Sandaran Automatik: ' + (STATE.sandaranAuto ? 'AKTIF (klik untuk matikan)' : 'TIDAK AKTIF (klik untuk aktifkan)');
      $('tbodySandaran').innerHTML = res.data.map(function (r) {
        const pautan = /^https:\/\/(docs|drive)\.google\.com\//.test(r.URL_Fail) ? '<a href="' + esc(r.URL_Fail) + '" target="_blank" rel="noopener noreferrer">Buka</a>' : '-';
        return '<tr><td style="white-space:nowrap;">' + esc(r.Masa) + '</td><td>' + esc(r.Jenis) + '</td><td>' + esc(r.Nama_Fail) + '</td><td>' + esc(r.Status) + '</td><td>' + pautan + '</td></tr>';
      }).join('') || jadualKosong(5, 'Belum ada sandaran.');
    });
  }
  function sandarSekarang() {
    api('sandarSekarang').then(function (res) { notif(res.mesej, res.ok ? 'ok' : 'ralat', 7000); if (res.ok) muatSandaran(); });
  }
  function toggleSandarAuto() {
    api('tetapSandaranAuto', { aktif: !STATE.sandaranAuto }).then(function (res) { notif(res.mesej, res.ok ? 'ok' : 'ralat'); muatSandaran(); });
  }

  /* ===== TETAPAN & GITHUB ===== */
  const PETA_TETAPAN = { BANK_NAMA: 'tpBankNama', BANK_NO_AKAUN: 'tpBankNo', BANK_NAMA_AKAUN: 'tpBankNamaAkaun', PDPA_PEGAWAI_NAMA: 'tpDpoNama', PDPA_PEGAWAI_EMEL: 'tpDpoEmel', PDPA_PEGAWAI_TEL: 'tpDpoTel', ALAMAT_SEKOLAH: 'tpAlamat', SIMPAN_AUDIT_HARI: 'tpAudit', SIMPAN_PENDAFTARAN_DITOLAK_HARI: 'tpTolak', SANDARAN_SIMPAN_BIL: 'tpBilSandaran', GITHUB_REPO: 'tpRepo', URL_PAPARAN: 'tpUrlPaparan' };
  function muatTetapan() {
    $('hasilGitHub').style.display = 'none';
    api('ambilTetapan').then(function (res) {
      if (!res.ok) { notif(res.mesej, 'ralat'); return; }
      Object.keys(PETA_TETAPAN).forEach(function (k) { $(PETA_TETAPAN[k]).value = res.data[k] || ''; });
    });
  }
  function simpanTetapan(e) {
    e.preventDefault();
    const d = {};
    Object.keys(PETA_TETAPAN).forEach(function (k) { d[k] = $(PETA_TETAPAN[k]).value.trim(); });
    d.PDPA_PEGAWAI_NAMA = d.PDPA_PEGAWAI_NAMA.toUpperCase(); d.ALAMAT_SEKOLAH = d.ALAMAT_SEKOLAH.toUpperCase();
    d.BANK_NAMA = d.BANK_NAMA.toUpperCase(); d.BANK_NAMA_AKAUN = d.BANK_NAMA_AKAUN.toUpperCase();
    api('simpanTetapan', d).then(function (res) { notif(res.mesej, res.ok ? 'ok' : 'ralat'); if (res.ok) muatMaklumatAwam(); });
  }
  function semakGitHub() {
    api('semakGitHub').then(function (res) {
      const b = $('hasilGitHub'); b.style.display = 'block';
      if (!res.ok) { b.innerHTML = esc(res.mesej); return; }
      b.innerHTML = '<b>Repositori:</b> <a href="' + esc(res.pautan) + '" target="_blank" rel="noopener noreferrer">' + esc(res.repo) + '</a><br><b>Versi sistem semasa:</b> ' + esc(res.versiSemasa) + '<br><b>Keluaran terkini di GitHub:</b> ' + esc(res.versiTerkini) + '<br><b>Komit terkini:</b> ' + esc(res.commitTerkini.sha) + ' | ' + esc(res.commitTerkini.mesej) + ' | ' + esc(String(res.commitTerkini.tarikh).substring(0, 10));
    });
  }

  /* ===== PROFIL & PRIVASI ===== */
  const LABEL_PERANAN = { Admin: 'Pentadbir Sistem', Guru: 'Guru', IbuBapa: 'Ibu Bapa / Penjaga' };
  function medan(label, nilai) { return '<div class="medan-papar"><label>' + esc(label) + '</label><div>' + (nilai === '' || nilai == null ? '-' : esc(nilai)) + '</div></div>'; }
  function inisial(nama) {
    const k = String(nama || '').replace(/\b(BIN|BINTI|BT|B|A\/L|A\/P)\b/g, ' ').split(/\s+/).filter(Boolean);
    return ((k[0] || '?').charAt(0) + (k.length > 1 ? k[k.length - 1].charAt(0) : '')).toUpperCase();
  }
  function tarikhPendek(s) { return String(s || '').substring(0, 16) || '-'; }
  function paparProfil() {
    const u = STATE.pengguna;
    const peranan = LABEL_PERANAN[u.Peranan] || u.Peranan;
    $('profAvatar').textContent = inisial(u.Nama_Penuh);
    $('profKadNama').textContent = u.Nama_Penuh || '';
    $('profKadPeranan').textContent = peranan + (u.Peranan === 'Guru' && u.Akses_Modul && u.Akses_Modul.kewangan === true ? ' | Guru Bendahari' : '');
    $('profKadId').textContent = 'ID: ' + (u.Nama_Pengguna || u.ID_Pengguna);
    $('profKadStatus').innerHTML = '<span class="badge b-aktif">Aktif</span>';
    $('profKadMeta').innerHTML = '<div><span>Peranan</span><b>' + esc(peranan) + '</b></div>';
    $('maklumatProfilRingkas').innerHTML = medan('Nama Penuh', u.Nama_Penuh) + medan('ID Pengguna', u.Nama_Pengguna || u.ID_Pengguna) + medan('Alamat Emel', u.Emel) + medan('No. Telefon', u.No_Telefon) +
      medan('Peranan', peranan) + (u.Peranan === 'Guru' ? medan('Kelas Seliaan', u.Kelas_Seliaan || 'Belum ditetapkan') : '');
    $('profilTambahan').innerHTML = '';
    $('kadWA').style.display = u.Peranan === 'IbuBapa' ? 'block' : 'none';
    $('bannerProfil').innerHTML = u.WajibTukarKL ? '<div class="kotak-nota"><div class="kt-tajuk">Tindakan Diperlukan</div>Anda menggunakan kata laluan sementara. Sila tukar kata laluan untuk meneruskan.</div>' : '';
    bukaEditProfil(false);
    tabProfil(u.WajibTukarKL ? 'kl' : 'akaun');
    if (u.WajibTukarKL) return;
    api('dataSaya', { ringkas: true }, true).then(function (r) {
      if (!r.ok) return;
      const d = r.data;
      const status = d.Status === 'Aktif' ? '<span class="badge b-aktif">Aktif</span>' : '<span class="badge b-gantung">' + esc(d.Status || '-') + '</span>';
      $('profKadStatus').innerHTML = status;
      $('profKadMeta').innerHTML = '<div><span>Peranan</span><b>' + esc(peranan) + '</b></div>' +
        (u.Peranan === 'Guru' ? '<div><span>Kelas Seliaan</span><b>' + esc(d.Kelas_Seliaan || 'Belum ditetapkan') + '</b></div><div><span>Guru Bendahari</span><b>' + esc(d.Guru_Bendahari || 'Tidak') + '</b></div>' : '') +
        '<div><span>Tarikh Daftar</span><b>' + esc(tarikhPendek(d.Tarikh_Daftar).substring(0, 10)) + '</b></div><div><span>Log Masuk Terakhir</span><b>' + esc(tarikhPendek(d.Log_Masuk_Terakhir)) + '</b></div>';
      $('maklumatProfilRingkas').innerHTML = medan('Nama Penuh', d.Nama_Penuh) + medan('ID Pengguna', d.Nama_Pengguna) + medan('Alamat Emel', d.Emel) + medan('No. Telefon', d.No_Telefon) +
        medan('Peranan', peranan) + medan('Status Akaun', d.Status) +
        (u.Peranan === 'Guru' ? medan('Kelas Seliaan', d.Kelas_Seliaan || 'Belum ditetapkan') + medan('Guru Bendahari', d.Guru_Bendahari) : '') +
        medan('Persetujuan Notis Privasi', d.Tarikh_Persetujuan ? 'Ya (' + String(d.Tarikh_Persetujuan).substring(0, 10) + ')' : '-') + medan('Versi Notis', d.Versi_Notis);
      if (u.Peranan === 'IbuBapa') {
        $('profilTambahan').innerHTML = '<h4>Anak Dipautkan</h4>' + (r.pelajarDipautkan.length ? '<div class="table-responsive"><table><thead><tr><th>No. Matrik</th><th>Nama</th><th>Tahun / Kelas</th><th>Status</th></tr></thead><tbody>' +
          r.pelajarDipautkan.map(function (a) { return '<tr><td>' + esc(a.No_Matrik) + '</td><td>' + esc(a.Nama_Pelajar) + '</td><td>' + esc(a.Darjah) + ' ' + esc(a.Kelas) + '</td><td>' + esc(a.Status_Pelajar || '-') + '</td></tr>'; }).join('') + '</tbody></table></div>'
          : '<p class="teks-kecil">Belum ada anak dipautkan. Sila hubungi pejabat sekolah.</p>');
      }
    });
  }
  function bukaEditProfil(buka) {
    const u = STATE.pengguna;
    if (buka) { $('profNama').value = u.Nama_Penuh || ''; $('profEmel').value = u.Emel || ''; $('profTel').value = String(u.No_Telefon || ''); }
    $('borangProfil').style.display = buka ? 'block' : 'none';
    $('barisProfil').style.display = buka ? 'none' : 'flex';
    if (buka) tabProfil('akaun');
    if (buka) $('profNama').focus();
  }
  function kemasProfil(e) {
    e.preventDefault();
    api('kemaskiniProfil', { Nama_Penuh: $('profNama').value, Emel: $('profEmel').value, No_Telefon: digit($('profTel').value) }).then(function (res) {
      notif(res.mesej, res.ok ? 'ok' : 'ralat', 6000);
      if (!res.ok) return;
      STATE.pengguna.Nama_Penuh = res.Nama_Penuh; STATE.pengguna.Emel = res.Emel; STATE.pengguna.No_Telefon = res.No_Telefon;
      try { sessionStorage.setItem('SRIAS_USER', JSON.stringify(STATE.pengguna)); } catch (x) {}
      const nm = $('namaPenggunaTopbar'); if (nm) nm.textContent = res.Nama_Penuh;
      paparProfil();
    });
  }
  function padamAkaunSaya() {
    dialog({ tajuk: 'Padam Akaun Saya', mesej: 'Akaun anda akan dipadam kekal dan anda akan dilog keluar. Pelajar yang dipautkan akan dinyahpautkan daripada akaun ini. Tindakan ini tidak boleh dibatalkan. Masukkan kata laluan anda untuk mengesahkan.', butang: 'Padam Akaun', bahaya: true, input: { label: 'Kata laluan semasa', nilai: '', wajib: true, rahsia: true } }).then(function (r) {
      if (!r.ya) return;
      api('padamAkaunSaya', { kataLaluan: r.nilai }).then(function (res) {
        if (!res.ok) return notif(res.mesej, 'ralat', 8000);
        paksaLogout('Akaun anda telah dipadam.');
      });
    });
  }
  function tabProfil(t) {
    $('profilAkaun').style.display = t === 'akaun' ? '' : 'none';
    $('profilKL').style.display = t === 'kl' ? '' : 'none';
    $('profilPrivasi').style.display = t === 'privasi' ? '' : 'none';
    document.querySelectorAll('#subTabProfil button').forEach(function (b) { b.classList.toggle('aktif', b.getAttribute('data-tab') === t); });
    if (t === 'privasi') muatDataSaya();
  }
  function tukarKL(e) {
    e.preventDefault();
    const lama = $('passLama').value, baru = $('passBaharu').value, sah = $('passSahkan').value;
    if (!sahKL(baru)) return notif('Kata laluan baharu mestilah sekurang-kurangnya 8 aksara dengan huruf besar, huruf kecil dan nombor.', 'ralat', 7000);
    if (baru !== sah) return notif('Pengesahan kata laluan baharu tidak sepadan.', 'ralat');
    api('tukarKL', { lama: lama, baharu: baru }).then(function (res) {
      if (!res.ok) return notif(res.mesej, 'ralat');
      ['passLama', 'passBaharu', 'passSahkan'].forEach(function (i) { $(i).value = ''; });
      kekuatan($('kekuatanBaharu'), '');
      notif(res.mesej, 'ok');
      if (STATE.pengguna.WajibTukarKL) {
        STATE.pengguna.WajibTukarKL = false; sessionStorage.setItem('SRIAS_USER', JSON.stringify(STATE.pengguna));
        $('bannerProfil').innerHTML = '';
        if (STATE.pengguna.PerluSetujuNotis) bukaModal('modalSetuju'); else bukaHalaman('Dashboard', 'Papan Pemuka');
      }
    });
  }
  function muatDataSaya() {
    api('dataSaya').then(function (res) {
      if (!res.ok) { notif(res.mesej, 'ralat'); return; }
      STATE.dataSaya = res;
      const d = res.data;
      $('chkWA').checked = d.Notifikasi_WhatsApp !== 'Tidak';
      const baris = [['ID Pengguna (log masuk)', d.Nama_Pengguna], ['No. Rujukan Dalaman', d.ID_Pengguna], ['Nama Penuh', d.Nama_Penuh], ['Emel', d.Emel], ['No. Telefon', d.No_Telefon], ['Peranan', d.Peranan], ['Kelas Seliaan', d.Kelas_Seliaan || '-'], ['Status Akaun', d.Status], ['Tarikh Daftar', d.Tarikh_Daftar], ['Persetujuan PDPA', (d.Persetujuan_PDPA || '-') + (d.Tarikh_Persetujuan ? ' (' + d.Tarikh_Persetujuan + ', notis ' + d.Versi_Notis + ')' : '')], ['Log Masuk Terakhir', d.Log_Masuk_Terakhir || '-']];
      let h = '<div class="table-responsive"><table><tbody>' + baris.map(function (b) { return '<tr><th style="width:38%;">' + esc(b[0]) + '</th><td>' + esc(b[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      if (res.pelajarDipautkan.length) h += '<p class="lbl" style="margin-top:12px;">Pelajar dipautkan</p><ul style="padding-left:20px;">' + res.pelajarDipautkan.map(function (p) { return '<li>' + esc(p.Nama_Penuh || p.Nama_Pelajar) + ' (' + esc(p.Darjah) + ' ' + esc(p.Kelas) + ')</li>'; }).join('') + '</ul>';
      $('paparDataSaya').innerHTML = h;
    });
  }
  function muatTurunData() {
    const jalan = function () {
      const blob = new Blob([JSON.stringify(STATE.dataSaya, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'data-peribadi-' + STATE.pengguna.ID_Pengguna + '.json'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    if (STATE.dataSaya) jalan(); else api('dataSaya').then(function (r) { if (r.ok) { STATE.dataSaya = r; jalan(); } });
  }
  function hantarSetuju() {
    if (!$('setujuSemula').checked) return notif('Sila tanda kotak persetujuan untuk meneruskan.', 'ralat');
    api('setujuNotis').then(function (res) {
      if (!res.ok) return notif(res.mesej, 'ralat');
      STATE.pengguna.PerluSetujuNotis = false; sessionStorage.setItem('SRIAS_USER', JSON.stringify(STATE.pengguna));
      tutupModal('modalSetuju');
      if (!STATE.pengguna.WajibTukarKL) bukaHalaman('Dashboard', 'Papan Pemuka');
    });
  }

  /* ===== PEMASANGAN APLIKASI (PWA) ===== */
  let promptPasang = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); promptPasang = e; $('btnPasang').style.display = 'flex'; });
  window.addEventListener('appinstalled', function () { $('btnPasang').style.display = 'none'; notif('Aplikasi berjaya dipasang.', 'ok'); });
  function pasangApp() {
    if (!promptPasang) return notif('Pada iPhone: Safari, butang Kongsi, kemudian Tambah ke Skrin Utama. Pada Android: menu pelayar, Pasang aplikasi.', 'ok', 9000);
    promptPasang.prompt(); promptPasang = null;
  }
  const iOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone;
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  /* ===== PENGENDALI ACARA (delegasi) ===== */
  document.addEventListener('click', function (e) {
    const el = e.target.closest('[data-aksi]');
    if (!el) return;
    const a = el.getAttribute('data-aksi');
    const aksi = {
      'tab-login': function () { tabAuth('login'); },
      'tab-daftar': function () { tabAuth('daftar'); },
      'pasang-app': pasangApp,
      'logout': prosesLogout,
      'segar-semula': function () { segarSemula(false); },
      'nav-kumpulan': function () { toggleKumpulan(el.getAttribute('data-id')); },
      'padam-pengguna': function () { padamPengguna(el.getAttribute('data-id')); },
      'cetak-halaman': function () { window.print(); },
      'toggle-sidebar': function () { $('sidebar').classList.toggle('open'); },
      'nav': function () {
        const kod = el.getAttribute('data-kod'), tajuk = el.getAttribute('data-tajuk');
        if (el.getAttribute('data-jenis') === 'akan') bukaAkanDatang(tajuk, kod); else bukaHalaman(kod, tajuk);
      },
      'buka-info': function () { paparInfo(el.getAttribute('data-info')); },
      'bahasa': function () { STATE.bahasa = el.getAttribute('data-bahasa'); paparInfo('privasi'); },
      'tutup-modal': function () { tutupModal(el.getAttribute('data-modal')); },
      'pengguna-baharu': function () { bukaModalPengguna(null); },
      'edit-pengguna': function () { bukaModalPengguna(STATE.senaraiPengguna.find(function (u) { return u.ID_Pengguna === el.getAttribute('data-id'); })); },
      'tapis-pengguna': function () {
        STATE.tapis = el.getAttribute('data-tapis');
        document.querySelectorAll('#subTabPengguna button').forEach(function (b) { b.classList.toggle('aktif', b === el); });
        paparPengguna();
      },
      'lulus': function () { keputusanDaftar(el.getAttribute('data-id'), 'lulus'); },
      'tolak': function () { keputusanDaftar(el.getAttribute('data-id'), 'tolak'); },
      'muat-audit': muatAudit,
      'edit-profil': function () { bukaEditProfil(true); }, 'batal-edit-profil': function () { bukaEditProfil(false); },
      'padam-akaun-saya': padamAkaunSaya,
      'sandar-sekarang': sandarSekarang, 'toggle-sandar-auto': toggleSandarAuto, 'muat-sandaran': muatSandaran,
      'semak-github': semakGitHub,
      'tab-profil': function () { tabProfil(el.getAttribute('data-tab')); },
      'muat-data-saya': muatDataSaya, 'muat-turun-data': muatTurunData,
      'hantar-setuju': hantarSetuju
    }[a] || window.SRIAS.aksi[a];
    if (aksi) aksi(el);
  });
  ['modalPengguna', 'modalInfo'].forEach(function (id) {
    $(id).addEventListener('click', function (e) { if (e.target === $(id)) tutupModal(id); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') ['modalPengguna', 'modalInfo'].forEach(tutupModal); });
  ['click', 'keydown', 'pointerdown', 'scroll'].forEach(function (n) { window.addEventListener(n, function () { if (STATE.token) tetapTamatMasa(); }, { passive: true }); });

  function huruf(id, fn) { $(id).addEventListener('input', function () { const s = this.selectionStart; this.value = fn(this.value); try { this.setSelectionRange(s, s); } catch (e) {} }); }
  const besar = function (v) { return v.toUpperCase(); };
  ['profNama', 'dfNama', 'dfNamaPelajar', 'dfDarjah', 'usrNama', 'usrKelas', 'tpDpoNama', 'tpAlamat'].forEach(function (i) { huruf(i, besar); });
  ['dfTel', 'usrTel', 'profTel'].forEach(function (i) { huruf(i, digit); });
  ['dfID', 'usrID'].forEach(function (i) { huruf(i, function (v) { return v.replace(/[^A-Za-z0-9._-]/g, ''); }); });
  ['profEmel', 'dfEmel', 'usrEmel', 'tpDpoEmel', 'tpRepo', 'tpUrlPaparan'].forEach(function (i) { huruf(i, function (v) { return v.toLowerCase(); }); });
  $('dfKL').addEventListener('input', function () { kekuatan($('dfKekuatan'), this.value); });
  $('passBaharu').addEventListener('input', function () { kekuatan($('kekuatanBaharu'), this.value); });
  function selarasBorangDaftar() {
    const guru = $('dfPeranan').value === 'Guru';
    $('dfBlokIbuBapa').style.display = guru ? 'none' : 'block';
    $('noSeksyenAkaun').textContent = guru ? '3' : '4';
  }
  $('dfPeranan').addEventListener('change', selarasBorangDaftar);
  $('borangDaftar').addEventListener('reset', function () { setTimeout(selarasBorangDaftar, 0); });
  window.addEventListener('pageshow', selarasBorangDaftar);
  selarasBorangDaftar();
  $('usrPeranan').addEventListener('change', ubahPerananBorang);
  $('carianPengguna').addEventListener('input', paparPengguna);
  $('borangLogin').addEventListener('submit', prosesLogin);
  $('borangDaftar').addEventListener('submit', prosesDaftar);
  $('borangPengguna').addEventListener('submit', simpanPengguna);
  $('borangTetapan').addEventListener('submit', simpanTetapan);
  $('borangProfil').addEventListener('submit', kemasProfil);
  $('borangKL').addEventListener('submit', tukarKL);

  /* ===== PENDEDAHAN UNTUK MODUL (yuran.js) ===== */
  window.SRIAS = Object.assign(window.SRIAS || {}, { api: api, notif: notif, esc: esc, $: $, bukaModal: bukaModal, tutupModal: tutupModal, badgeStatus: badgeStatus, jadualKosong: jadualKosong, dialog: dialog, sahkan: sahkan, tanya: tanya, cetak: cetak, bukaHalaman: bukaHalaman, digit: digit, STATE: STATE, ikon: ikon });

  /* ===== MULA ===== */
  isiIkon();
  binaAdegan();
  pasangTilt('.login-card', 4);
  pasangTilt('.stat-card', 9);
  binaKaki();
  tabAuth('login');
  muatMaklumatAwam();
  if (iOS) { const b = $('btnPasang'); b.style.display = 'flex'; }

  const simpanToken = sessionStorage.getItem('SRIAS_TOKEN'), simpanUser = sessionStorage.getItem('SRIAS_USER');
  if (simpanToken && simpanUser) {
    try { STATE.token = simpanToken; STATE.pengguna = JSON.parse(simpanUser); mulakanPortal(); } catch (e) { paksaLogout(); }
  }
})();
