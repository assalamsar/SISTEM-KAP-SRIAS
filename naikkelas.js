/* SRIAS: Naik Kelas Akhir Tahun (Admin). Pratonton, pengecualian individu, jalankan dan batal. Semua data dinamik dilepaskan (escape). */
(function () {
  'use strict';
  const S = window.SRIAS;
  const api = S.api, notif = S.notif, esc = S.esc, $ = S.$;
  const st = { r: null, peta: {}, kecuali: {}, terbuka: {}, sasaranTambahan: [] };

  const LABEL_KECUALI = { '': 'Ikut kelas', KEKAL: 'Kekal (ulang darjah)', TAMAT: 'Tamat sekolah', BERPINDAH: 'Berpindah' };

  function labelSasaran(v) { return v === 'TAMAT' ? 'Tamat sekolah' : v === 'KEKAL' ? 'Kekal (tidak naik)' : 'Naik ke ' + v; }
  function semuaSasaran() {
    const ada = {};
    return st.r.sasaran.concat(st.sasaranTambahan).filter(function (k) { if (ada[k]) return false; ada[k] = true; return true; });
  }
  function pilihanSasaran(kelas) {
    const nilai = st.peta[kelas.Kunci];
    const senarai = semuaSasaran().filter(function (k) { return k !== kelas.Kunci; });
    return senarai.map(function (k) { return '<option value="' + esc(k) + '"' + (nilai === k ? ' selected' : '') + '>' + esc(labelSasaran(k)) + '</option>'; }).join('') +
      '<option value="TAMAT"' + (nilai === 'TAMAT' ? ' selected' : '') + '>Tamat sekolah</option>' +
      '<option value="KEKAL"' + (nilai === 'KEKAL' ? ' selected' : '') + '>Kekal (tidak naik)</option>' +
      '<option value="__LAIN__">Kelas lain (taip sendiri)...</option>';
  }

  /** Kira tindakan setiap pelajar berdasarkan pemetaan kelas dan pengecualian. */
  function kira() {
    const k = { Naik: 0, Kekal: 0, Tamat: 0, Berpindah: 0 }, sasaran = {};
    st.r.kelas.forEach(function (kl) {
      kl.pelajar.forEach(function (p) {
        const x = st.kecuali[p.ID_Pelajar] || '', s = x || st.peta[kl.Kunci];
        if (s === 'KEKAL') k.Kekal++; else if (s === 'TAMAT') k.Tamat++; else if (s === 'BERPINDAH') k.Berpindah++;
        else { k.Naik++; (sasaran[s] = sasaran[s] || {})[kl.Kunci] = true; }
      });
    });
    const gabung = Object.keys(sasaran).filter(function (s) { return Object.keys(sasaran[s]).length > 1; }).map(function (s) { return s + ' (daripada ' + Object.keys(sasaran[s]).join(', ') + ')'; });
    // Kelas sasaran yang juga kelas asal pelajar yang kekal/tidak bergerak: pelajar bercampur
    const campur = Object.keys(sasaran).filter(function (s) {
      const asal = st.r.kelas.find(function (kl) { return kl.Kunci === s; });
      return asal && asal.pelajar.some(function (p) { const x = st.kecuali[p.ID_Pelajar] || '', v = x || st.peta[asal.Kunci]; return v === 'KEKAL'; });
    });
    return { kira: k, gabung: gabung, campur: campur };
  }

  function paparRingkasan() {
    const h = kira(), k = h.kira;
    let t = '<div class="stats-grid">' +
      '<div class="stat-card"><h4>Naik Kelas</h4><div class="val">' + k.Naik + '</div></div>' +
      '<div class="stat-card"><h4>Kekal Kelas</h4><div class="val">' + k.Kekal + '</div></div>' +
      '<div class="stat-card"><h4>Tamat Sekolah</h4><div class="val">' + k.Tamat + '</div></div>' +
      '<div class="stat-card"><h4>Berpindah</h4><div class="val">' + k.Berpindah + '</div></div></div>';
    const nota = [];
    if (h.gabung.length) nota.push('Kelas digabungkan: ' + h.gabung.join('; ') + '.');
    if (h.campur.length) nota.push('Kelas ' + h.campur.join(', ') + ' akan mengandungi pelajar yang naik dan pelajar yang kekal.');
    if (nota.length) t += '<div class="kotak-nota" style="margin-top:10px;"><b>Semak:</b><br>' + nota.map(esc).join('<br>') + '</div>';
    $('nkRingkasan').innerHTML = t;
  }

  function paparKelas() {
    $('nkKelas').innerHTML = st.r.kelas.map(function (kl) {
      const bilKecuali = kl.pelajar.filter(function (p) { return st.kecuali[p.ID_Pelajar]; }).length;
      let h = '<tr><td><b>' + esc(kl.Kunci) + '</b></td><td>' + kl.pelajar.length + (bilKecuali ? ' <span class="badge b-tunggu">' + bilKecuali + ' dikecualikan</span>' : '') + '</td><td>' + esc(kl.Guru || '-') + '</td>' +
        '<td><select class="form-control nk-sasaran" data-kunci="' + esc(kl.Kunci) + '" aria-label="Kelas baharu bagi ' + esc(kl.Kunci) + '">' + pilihanSasaran(kl) + '</select></td>' +
        '<td><button type="button" class="btn btn-outline btn-sm" data-aksi="nk-pelajar" data-kunci="' + esc(kl.Kunci) + '">' + (st.terbuka[kl.Kunci] ? 'Tutup' : 'Pelajar') + '</button></td></tr>';
      if (st.terbuka[kl.Kunci]) {
        h += '<tr class="nk-sub"><td colspan="5"><div class="table-responsive"><table><thead><tr><th>Bil</th><th>No. Matrik</th><th>Nama Pelajar</th><th>Tindakan</th></tr></thead><tbody>' +
          kl.pelajar.map(function (p, i) {
            const v = st.kecuali[p.ID_Pelajar] || '';
            return '<tr><td>' + (i + 1) + '</td><td>' + esc(p.No_Matrik) + '</td><td>' + esc(p.Nama_Pelajar) + '</td><td><select class="form-control nk-kecuali" data-id="' + esc(p.ID_Pelajar) + '" style="min-width:190px;" aria-label="Tindakan ' + esc(p.Nama_Pelajar) + '">' +
              Object.keys(LABEL_KECUALI).map(function (x) { return '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + (x === '' ? esc(LABEL_KECUALI[x] + ' (' + labelSasaran(st.peta[kl.Kunci]) + ')') : esc(LABEL_KECUALI[x])) + '</option>'; }).join('') + '</select></td></tr>';
          }).join('') + '</tbody></table></div></td></tr>';
      }
      return h;
    }).join('') || S.jadualKosong(5, 'Tiada pelajar aktif.');
  }

  function paparSejarah() {
    const r = st.r;
    $('nkSejarah').innerHTML = r.sejarah.map(function (h) {
      return '<tr><td><b>' + esc(h.Tahun) + '</b> ke ' + esc(String(Number(h.Tahun) + 1)) + '</td><td>' + esc(h.Jumlah) + '</td><td>' + esc(h.Naik) + '</td><td>' + esc(h.Kekal) + '</td><td>' + esc(h.Tamat) + '</td><td>' + esc(h.Berpindah) + '</td><td>' + esc(h.Tarikh) + '</td><td>' +
        (r.bolehBatal === h.Tahun ? '<button type="button" class="btn btn-bahaya btn-sm" data-aksi="nk-batal" data-tahun="' + esc(h.Tahun) + '">Batal</button>' : '') + '</td></tr>';
    }).join('') || S.jadualKosong(8, 'Belum ada naik kelas direkodkan.');
  }

  function papar() {
    const r = st.r;
    let info = 'Tahun sesi semasa: <b>' + esc(r.tahun) + '</b>. Selepas naik kelas, tahun sesi menjadi <b>' + esc(r.tahunBaru) + '</b>. ' +
      esc(r.jumlahPelajar) + ' pelajar aktif dalam ' + r.kelas.length + ' kelas. Darjah akhir sekolah: <b>' + esc(r.darjahAkhir) + '</b> (pelajar darjah ini dicadangkan Tamat sekolah).';
    const halang = [];
    if (r.sudahDijalankan) halang.push('Naik kelas bagi tahun ' + r.tahun + ' telah dijalankan.');
    if (r.hariSejak !== null && r.hariSejak < r.hariMin) halang.push('Naik kelas terakhir dijalankan ' + r.hariSejak + ' hari lalu. Naik kelas seterusnya dibuka pada akhir tahun persekolahan ' + r.tahun + '.');
    if (r.sesiBuka.length) halang.push('Kunci atau terbitkan sesi peperiksaan ini dahulu: ' + r.sesiBuka.join(', ') + '. Ini memastikan markah tahun ' + r.tahun + ' kekal dalam kelas asal.');
    $('nkInfo').innerHTML = '<div class="kotak-info">' + info + '</div>' + (halang.length ? '<div class="kotak-nota"><b>Belum boleh dijalankan:</b><br>' + halang.map(esc).join('<br>') + '</div>' : '');
    $('btnNkJalan').disabled = !!halang.length || !r.kelas.length;
    paparKelas(); paparRingkasan(); paparSejarah();
  }

  function muat() {
    api('pratontonNaikKelas').then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat', 8000);
      st.r = r; st.peta = {}; st.kecuali = {}; st.terbuka = {}; st.sasaranTambahan = [];
      r.kelas.forEach(function (k) { st.peta[k.Kunci] = k.Cadangan; });
      papar();
    });
  }

  function tukarSasaran(sel) {
    const kunci = sel.getAttribute('data-kunci');
    if (sel.value !== '__LAIN__') { st.peta[kunci] = sel.value; paparKelas(); paparRingkasan(); return; }
    S.tanya('Taip kelas baharu bagi ' + kunci + ' dalam format DARJAH NAMA KELAS. Kelas yang belum wujud akan ditambah ke Senarai Kelas secara automatik.', { tajuk: 'Kelas Lain', label: 'Kelas baharu (contoh: 4 IMAN)', butang: 'Guna' }).then(function (v) {
      const n = String(v || '').trim().toUpperCase().replace(/\s+/g, ' ');
      if (v === null) { paparKelas(); return; }
      if (!/^\d{1,2} \S.*$/.test(n)) { notif('Format kelas tidak sah. Contoh: 4 IMAN', 'ralat'); paparKelas(); return; }
      if (st.sasaranTambahan.indexOf(n) < 0) st.sasaranTambahan.push(n);
      st.peta[kunci] = n; paparKelas(); paparRingkasan();
    });
  }

  function jalankan() {
    const h = kira(), k = h.kira;
    const mesej = 'Naik kelas tahun ' + st.r.tahun + ' ke ' + st.r.tahunBaru + ': ' + k.Naik + ' pelajar naik kelas, ' + k.Kekal + ' kekal, ' + k.Tamat + ' tamat sekolah, ' + k.Berpindah + ' berpindah. ' +
      'Guru kelas tidak diubah; tetapkan semula melalui Maklumat Guru selepas ini. ' +
      'Sandaran pangkalan data dibuat secara automatik dahulu. Keputusan peperiksaan lama tidak berubah. Taip NAIK KELAS untuk meneruskan.';
    S.tanya(mesej, { tajuk: 'Sahkan Naik Kelas', label: 'Pengesahan', butang: 'Jalankan', bahaya: true }).then(function (v) {
      if (v === null) return;
      if (v.trim().toUpperCase() !== 'NAIK KELAS') return notif('Pengesahan tidak sepadan. Naik kelas tidak dijalankan.', 'ralat');
      api('jalankanNaikKelas', { tahun: st.r.tahun, peta: st.peta, kecuali: st.kecuali, guru: 'kekal', pengesahan: v }).then(function (r) {
        notif(r.mesej, r.ok ? 'ok' : 'ralat', 15000);
        if (r.ok) {
          if (r.kelasDitambah && r.kelasDitambah.length) notif('Kelas baharu ditambah ke Senarai Kelas: ' + r.kelasDitambah.join(', '), 'ok', 12000);
          notif('Sila tetapkan semula guru kelas bagi tahun ' + st.r.tahunBaru + ' melalui menu Guru > Maklumat Guru.', 'ok', 12000);
          muat();
        }
      });
    });
  }

  function batal(el) {
    const tahun = el.getAttribute('data-tahun');
    S.tanya('Batalkan naik kelas ' + tahun + '? Semua pelajar dikembalikan ke kelas, status dan tahun sesi sebelum naik kelas, dan sesi semasa kembali ke ' + tahun + '. Perubahan kelas pelajar yang dibuat selepas naik kelas akan ditimpa. Sandaran dibuat dahulu. Taip BATAL untuk meneruskan.', { tajuk: 'Batal Naik Kelas', label: 'Pengesahan', butang: 'Batalkan', bahaya: true }).then(function (v) {
      if (v === null) return;
      if (v.trim().toUpperCase() !== 'BATAL') return notif('Pengesahan tidak sepadan.', 'ralat');
      api('batalNaikKelas', { tahun: tahun, pengesahan: v }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 12000); if (r.ok) muat(); });
    });
  }

  /* ===== Pendaftaran ===== */
  S.halaman.NaikKelas = muat;
  Object.assign(S.aksi, {
    'nk-muat': muat, 'nk-jalan': jalankan, 'nk-batal': batal,
    'nk-pelajar': function (el) { const k = el.getAttribute('data-kunci'); st.terbuka[k] = !st.terbuka[k]; paparKelas(); }
  });
  $('nkKelas').addEventListener('change', function (e) {
    if (e.target.classList.contains('nk-sasaran')) return tukarSasaran(e.target);
    if (e.target.classList.contains('nk-kecuali')) {
      const id = e.target.getAttribute('data-id');
      if (e.target.value) st.kecuali[id] = e.target.value; else delete st.kecuali[id];
      paparKelas(); paparRingkasan();
    }
  });
})();
