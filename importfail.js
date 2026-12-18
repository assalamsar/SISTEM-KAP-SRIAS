/* SRIAS: Daftar pelajar daripada fail Excel, Word, PDF atau CSV.
   Fail dibaca sepenuhnya dalam pelayar (tiada fail dihantar ke pihak ketiga). Hanya baris pelajar yang disemak dihantar ke pelayan.
   Pustaka (dihos sendiri di akar repositori, bersama fail sistem): SheetJS (xlsx/xls/csv), mammoth (docx), pdf.js (pdf). */
(function (akar) {
  'use strict';

  /* ===================== FUNGSI TULEN (boleh diuji tanpa pelayar) ===================== */
  const HAD_BARIS = 300;
  const SINONIM = {
    matrik: ['MATRIK', 'NO MATRIK', 'NOMBOR MATRIK', 'NO. MATRIK', 'ID PELAJAR', 'ID MURID', 'NO ID', 'NO PENDAFTARAN', 'NO. PENDAFTARAN', 'NO KAD MURID'],
    nama: ['NAMA', 'NAMA PELAJAR', 'NAMA MURID', 'NAMA PENUH', 'NAMA CALON'],
    jantina: ['JANTINA', 'GENDER', 'JAN', 'L/P', 'JAN.'],
    darjah: ['DARJAH', 'TAHUN', 'TINGKATAN', 'DRJ', 'TAHUN/DARJAH'],
    kelas: ['KELAS', 'NAMA KELAS'],
    darjahkelas: ['DARJAH/KELAS', 'DARJAH / KELAS', 'TAHUN/KELAS', 'KELAS/DARJAH', 'DARJAH DAN KELAS'],
    penjaga: ['PENJAGA', 'NAMA PENJAGA', 'IBU BAPA', 'NAMA IBU BAPA', 'WARIS', 'NAMA WARIS', 'BAPA', 'NAMA BAPA'],
    tel: ['TELEFON', 'TEL', 'NO TELEFON', 'NO. TELEFON', 'NO TEL', 'NO. TEL', 'TEL PENJAGA', 'NO TELEFON PENJAGA', 'NO. TEL PENJAGA', 'TELEFON PENJAGA', 'NO HP', 'NO. HP', 'HP']
  };
  const ABAIKAN = ['BIL', 'BIL.', 'NO', 'NO.', 'BILANGAN', 'KEPUTUSAN', 'CATATAN', 'STATUS'];

  function bersih(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function kunci(v) { return bersih(v).toUpperCase().replace(/[:*]/g, '').trim(); }
  function jenisLajur(teks) {
    const k = kunci(teks);
    if (!k) return '';
    const rujuk = ['matrik', 'nama', 'jantina', 'darjahkelas', 'darjah', 'kelas', 'penjaga', 'tel'];
    // padanan tepat dahulu, kemudian padanan separa (contoh "NAMA PELAJAR (PENUH)")
    for (let i = 0; i < rujuk.length; i++) if (SINONIM[rujuk[i]].indexOf(k) > -1) return rujuk[i];
    if (/PENJAGA|WARIS|IBU BAPA/.test(k) && /TEL|HP|TELEFON/.test(k)) return 'tel';
    if (/PENJAGA|WARIS|IBU BAPA|BAPA/.test(k)) return 'penjaga';
    if (/MATRIK/.test(k)) return 'matrik';
    if (/TELEFON|\bTEL\b|\bHP\b/.test(k)) return 'tel';
    if (/^NAMA/.test(k) && /PELAJAR|MURID|PENUH|CALON/.test(k)) return 'nama';
    if (/JANTINA/.test(k)) return 'jantina';
    if (/DARJAH/.test(k) && /KELAS/.test(k)) return 'darjahkelas';
    if (/DARJAH|TAHUN|TINGKATAN/.test(k)) return 'darjah';
    if (/KELAS/.test(k)) return 'kelas';
    if (ABAIKAN.indexOf(k) > -1) return 'abai';
    return '';
  }
  function normJantina(v) {
    const k = kunci(v);
    if (k === 'L' || k === 'LELAKI' || k === 'LELAKI ' || k === 'M' || k === 'MALE') return 'L';
    if (k === 'P' || k === 'PEREMPUAN' || k === 'F' || k === 'FEMALE') return 'P';
    return '';
  }
  function normTel(v) {
    let d = String(v == null ? '' : v).replace(/[^0-9]/g, '');
    if (d.indexOf('60') === 0 && d.length >= 11) d = '0' + d.substring(2);
    if (/^1\d{8,9}$/.test(d)) d = '0' + d;           // Excel membuang sifar di hadapan
    return d;
  }
  function pecahDarjahKelas(v) {
    const t = bersih(v).toUpperCase();
    const m = t.match(/^(?:TAHUN|DARJAH|TING(?:KATAN)?\.?)?\s*(\d{1,2})\s*[-/ ]*\s*(.*)$/);
    return m ? { darjah: m[1], kelas: bersih(m[2]) } : { darjah: '', kelas: t };
  }
  function normDarjah(v) {
    const t = bersih(v).toUpperCase();
    const m = t.match(/(\d{1,2})/);
    return m ? m[1] : t;
  }
  function selCsv(v) { return bersih(v).replace(/[,;\t]/g, ' '); }

  /** rows: tatasusunan baris, setiap baris tatasusunan sel (teks). Memulangkan { pelajar, ralat, tajukDikesan } */
  function petakan(rows) {
    rows = (rows || []).map(function (r) { return (r || []).map(bersih); }).filter(function (r) { return r.some(function (c) { return c !== ''; }); });
    let tajukIdx = -1, peta = {};
    for (let i = 0; i < Math.min(rows.length, 12); i++) {
      const p = {}; let jumlah = 0;
      rows[i].forEach(function (c, j) { const j2 = jenisLajur(c); if (j2 && j2 !== 'abai') { if (p[j2] === undefined) { p[j2] = j; jumlah++; } } });
      if (jumlah >= 2 && (p.nama !== undefined)) { tajukIdx = i; peta = p; break; }
    }
    let data;
    if (tajukIdx >= 0) data = rows.slice(tajukIdx + 1);
    else {   // tiada tajuk: andaikan susunan NO_MATRIK, NAMA, JANTINA, DARJAH, KELAS, NAMA_PENJAGA, TEL_PENJAGA
      peta = { matrik: 0, nama: 1, jantina: 2, darjah: 3, kelas: 4, penjaga: 5, tel: 6 }; data = rows;
    }
    const pelajar = [], ralat = [];
    data.forEach(function (r, i) {
      const sel = function (k) { return peta[k] === undefined ? '' : (r[peta[k]] || ''); };
      const noBaris = (tajukIdx >= 0 ? tajukIdx + 2 : 1) + i;
      let nama = bersih(sel('nama')).toUpperCase();
      if (!nama) return;
      if (/^(JUMLAH|CATATAN|DISEDIAKAN|NOTA)\b/.test(nama)) return;
      if (/^\d+$/.test(nama)) return;
      let darjah = sel('darjah'), kelas = sel('kelas');
      if (peta.darjahkelas !== undefined) { const pk = pecahDarjahKelas(sel('darjahkelas')); if (!darjah) darjah = pk.darjah; if (!kelas) kelas = pk.kelas; }
      // Lajur DARJAH yang mengandungi nama kelas juga (contoh "2 BESTARI" atau "TAHUN 2 BESTARI") tanpa lajur KELAS
      if (darjah && !kelas) { const pk = pecahDarjahKelas(darjah); if (pk.darjah && pk.kelas) { darjah = pk.darjah; kelas = pk.kelas; } }
      darjah = normDarjah(darjah);
      if (!sel('darjah') && peta.darjahkelas === undefined && kelas) { const pk = pecahDarjahKelas(kelas); if (pk.darjah) { darjah = pk.darjah; kelas = pk.kelas; } }
      const p = { matrik: bersih(sel('matrik')).toUpperCase(), nama: nama, jantina: normJantina(sel('jantina')), darjah: darjah, kelas: bersih(kelas).toUpperCase(),
        penjaga: bersih(sel('penjaga')).toUpperCase(), tel: normTel(sel('tel')), baris: noBaris, masalah: [] };
      if (nama.length < 3) p.masalah.push('nama terlalu pendek');
      if (!p.jantina) p.masalah.push('jantina tidak dikenali (guna L atau P)');
      if (!p.darjah) p.masalah.push('darjah tiada');
      if (p.tel && (p.tel.length < 9 || p.tel.length > 12)) p.masalah.push('no. telefon tidak sah');
      pelajar.push(p);
    });
    if (pelajar.length > HAD_BARIS) ralat.push('Fail mengandungi ' + pelajar.length + ' pelajar; hanya ' + HAD_BARIS + ' pertama diproses. Bahagikan fail kepada beberapa bahagian.');
    return { pelajar: pelajar.slice(0, HAD_BARIS), ralat: ralat, tajukDikesan: tajukIdx >= 0, lajur: Object.keys(peta) };
  }

  /** Susun item teks PDF kepada baris bersel {t, x}: kumpul mengikut y, pisah sel mengikut jurang x. */
  function barisPDF(items) {
    const baris = [];
    items.forEach(function (it) {
      const t = it.str; if (t === undefined || t === null || !String(t).trim()) return;
      const x = it.transform[4], y = it.transform[5], w = it.width || 0;
      let b = baris.find(function (r) { return Math.abs(r.y - y) <= 3; });
      if (!b) { b = { y: y, item: [] }; baris.push(b); }
      b.item.push({ x: x, w: w, t: String(t) });
    });
    baris.sort(function (a, b) { return b.y - a.y; });
    return baris.map(function (b) {
      b.item.sort(function (p, q) { return p.x - q.x; });
      const sel = []; let semasa = null, akhir = null;
      b.item.forEach(function (it) {
        if (semasa && it.x - akhir <= 6) semasa.t += (semasa.t && !/\s$/.test(semasa.t) && it.x - akhir > 1 ? ' ' : '') + it.t;
        else { semasa = { t: it.t, x: it.x }; sel.push(semasa); }
        akhir = it.x + it.w;
      });
      return sel.map(function (c) { return { t: bersih(c.t), x: c.x }; });
    });
  }
  /** Gunakan kedudukan lajur pada baris tajuk supaya sel kosong (contoh no. matrik) tidak menggeser lajur lain. */
  function susunLajurPDF(rowsXY) {
    let tajuk = -1;
    for (let i = 0; i < Math.min(rowsXY.length, 15); i++) {
      const jenis = rowsXY[i].map(function (c) { return jenisLajur(c.t); }).filter(function (j) { return j && j !== 'abai'; });
      if (jenis.length >= 3 && jenis.indexOf('nama') > -1) { tajuk = i; break; }
    }
    if (tajuk < 0) return rowsXY.map(function (r) { return r.map(function (c) { return c.t; }); });
    const mula = rowsXY[tajuk].map(function (c) { return c.x; });
    return rowsXY.map(function (r, i) {
      if (i <= tajuk) return r.map(function (c) { return c.t; });
      const o = mula.map(function () { return ''; });
      r.forEach(function (c) {
        let idx = 0;
        for (let k = 0; k < mula.length; k++) if (mula[k] <= c.x + 10) idx = k;
        o[idx] = o[idx] ? o[idx] + ' ' + c.t : c.t;
      });
      return o;
    });
  }
  function jaduaDariItemPDF(items) { return susunLajurPDF(barisPDF(items)); }

  /** Jika PDF/teks tidak memberi lajur yang jelas, cuba pisah baris yang hanya satu sel dengan tab, koma atau 2+ ruang. */
  function pecahBarisTunggal(rows) {
    return rows.map(function (r) {
      if (r.length === 1) { const p = r[0].split(/\t|;|,| {2,}/).map(bersih).filter(Boolean); return p.length > 1 ? p : r; }
      return r;
    });
  }
  function keCsv(pelajar) {
    return pelajar.map(function (p) { return [p.matrik, p.nama, p.jantina, p.darjah, p.kelas, p.penjaga, p.tel].map(selCsv).join(','); }).join('\n');
  }
  function daripadaCsvTeks(teks) {
    return String(teks || '').split(/\r?\n/).map(function (b) { return b.split(/\t|;|,/).map(bersih); });
  }

  const TULEN = { petakan: petakan, jaduaDariItemPDF: jaduaDariItemPDF, barisPDF: barisPDF, susunLajurPDF: susunLajurPDF, pecahBarisTunggal: pecahBarisTunggal, keCsv: keCsv, daripadaCsvTeks: daripadaCsvTeks, jenisLajur: jenisLajur };
  if (typeof module !== 'undefined' && module.exports) { module.exports = TULEN; return; }
  if (!akar || !akar.SRIAS || !akar.document) return;

  /* ===================== BAHAGIAN PELAYAR ===================== */
  const S = akar.SRIAS, api = S.api, notif = S.notif, esc = S.esc, $ = S.$, bukaModal = S.bukaModal;
  const st = { pelajar: [] };
  const dimuat = {};
  function muatSkrip(src) {
    if (dimuat[src]) return dimuat[src];
    dimuat[src] = new Promise(function (ok, gagal) {
      const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete dimuat[src]; gagal(new Error('Gagal memuatkan ' + src)); };
      document.head.appendChild(s);
    });
    return dimuat[src];
  }
  function bacaBuffer(file) {
    return new Promise(function (ok, gagal) {
      const r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { gagal(new Error('Fail tidak dapat dibaca.')); };
      r.readAsArrayBuffer(file);
    });
  }
  function bacaExcel(buf) {
    return muatSkrip('xlsx.mini.min.js').then(function () {
      const wb = akar.XLSX.read(buf, { type: 'array', cellDates: false });
      let terbaik = [];
      wb.SheetNames.forEach(function (n) {
        const rows = akar.XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '' });
        if (rows.length > terbaik.length) terbaik = rows;
      });
      return terbaik;
    });
  }
  function bacaWord(buf) {
    return muatSkrip('mammoth.browser.min.js').then(function () {
      return akar.mammoth.convertToHtml({ arrayBuffer: buf });
    }).then(function (r) {
      const doc = new DOMParser().parseFromString(r.value, 'text/html');
      const jadual = Array.from(doc.querySelectorAll('table'));
      let rows = [];
      jadual.forEach(function (t) { Array.from(t.querySelectorAll('tr')).forEach(function (tr) { rows.push(Array.from(tr.children).map(function (c) { return bersih(c.textContent); })); }); });
      if (!rows.length) rows = pecahBarisTunggal(Array.from(doc.querySelectorAll('p')).map(function (p) { return [bersih(p.textContent)]; }));
      return rows;
    });
  }
  function bacaPDF(buf) {
    return muatSkrip('pdf.min.js').then(function () {
      akar.pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
      // isEvalSupported: false menutup CVE-2024-4367 (pelaksanaan kod daripada fon dalam PDF berniat jahat) pada pdf.js versi lama.
      // Kemas kini juga pdf.min.js ke versi 4.2.67 atau lebih baharu.
      return akar.pdfjsLib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    }).then(function (pdf) {
      const hal = []; for (let i = 1; i <= Math.min(pdf.numPages, 30); i++) hal.push(i);
      return hal.reduce(function (p, n) {
        return p.then(function (acc) { return pdf.getPage(n).then(function (pg) { return pg.getTextContent(); }).then(function (tc) { return acc.concat(barisPDF(tc.items)); }); });
      }, Promise.resolve([]));
    }).then(function (rows) { return pecahBarisTunggal(susunLajurPDF(rows)); });
  }
  function bacaFail(file) {
    const nama = (file.name || '').toLowerCase();
    if (file.size > 8 * 1024 * 1024) return Promise.reject(new Error('Fail terlalu besar (maksimum 8 MB).'));
    if (/\.(xlsx|xls)$/.test(nama)) return bacaBuffer(file).then(bacaExcel);
    if (/\.docx$/.test(nama)) return bacaBuffer(file).then(bacaWord);
    if (/\.pdf$/.test(nama)) return bacaBuffer(file).then(bacaPDF);
    if (/\.(csv|txt)$/.test(nama)) return file.text().then(daripadaCsvTeks);
    if (/\.doc$/.test(nama)) return Promise.reject(new Error('Format Word lama (.doc) tidak disokong. Simpan semula fail sebagai .docx.'));
    return Promise.reject(new Error('Jenis fail tidak disokong. Gunakan Excel, Word (.docx), PDF atau CSV.'));
  }

  function paparPratonton(hasil) {
    st.pelajar = hasil.pelajar;
    const sah = hasil.pelajar.filter(function (p) { return !p.masalah.length; });
    $('kotakPratonton').style.display = hasil.pelajar.length ? 'block' : 'none';
    $('tbodyPratonton').innerHTML = hasil.pelajar.map(function (p) {
      const cls = p.masalah.length ? ' style="background:var(--merah-lembut);"' : '';
      return '<tr' + cls + '><td>' + esc(p.matrik || '(auto)') + '</td><td><b>' + esc(p.nama) + '</b>' + (p.masalah.length ? '<br><span class="teks-kecil">Baris ' + esc(p.baris) + ': ' + esc(p.masalah.join(', ')) + '</span>' : '') + '</td><td>' + esc(p.jantina || '-') + '</td><td>' + esc(p.darjah || '-') + '</td><td>' + esc(p.kelas || '-') + '</td><td>' + esc(p.penjaga || '-') + '</td><td>' + esc(p.tel || '-') + '</td></tr>';
    }).join('');
    let m = 'Dikesan <b>' + hasil.pelajar.length + '</b> pelajar; <b>' + sah.length + '</b> sedia didaftarkan' + (hasil.pelajar.length - sah.length ? ', <b>' + (hasil.pelajar.length - sah.length) + '</b> perlu dibetulkan dalam fail (baris merah akan dilangkau)' : '') + '.';
    if (!hasil.tajukDikesan) m += ' Tajuk lajur tidak dikesan; susunan lajur diandaikan: No. Matrik, Nama, Jantina, Darjah, Kelas, Penjaga, Telefon.';
    if (hasil.ralat.length) m += '<br>' + hasil.ralat.map(esc).join('<br>');
    $('hasilBacaFail').innerHTML = m;
    $('btnImportHantar').disabled = !sah.length;
    $('hasilImport').textContent = '';
  }
  function failDipilih() {
    const f = $('failPelajar').files[0];
    if (!f) return;
    $('hasilBacaFail').textContent = 'Membaca fail...'; $('btnImportHantar').disabled = true; $('kotakPratonton').style.display = 'none';
    bacaFail(f).then(function (rows) {
      const h = petakan(rows);
      if (!h.pelajar.length) { st.pelajar = []; $('hasilBacaFail').innerHTML = 'Tiada data pelajar dijumpai dalam fail. Pastikan data berada dalam jadual dengan lajur Nama dan Jantina. Jika fail PDF anda ialah imbasan gambar, gunakan fail Excel atau Word.'; return; }
      paparPratonton(h);
    }).catch(function (e) {
      st.pelajar = [];
      $('hasilBacaFail').textContent = 'Fail tidak dapat dibaca: ' + (e && e.message ? e.message : 'ralat tidak diketahui') + (/memuatkan/.test(String(e && e.message)) ? ' (Fungsi ini memerlukan fail xlsx.mini.min.js, mammoth.browser.min.js, pdf.min.js dan pdf.worker.min.js dimuat naik ke GitHub bersama fail sistem.)' : '');
    });
  }
  function semakTampal() {
    const h = petakan(pecahBarisTunggal(daripadaCsvTeks($('importCsv').value)));
    if (!h.pelajar.length) { $('hasilBacaFail').textContent = 'Tiada data pelajar dijumpai dalam teks yang ditampal.'; return; }
    paparPratonton(h);
  }
  function hantar() {
    const sah = st.pelajar.filter(function (p) { return !p.masalah.length; });
    if (!sah.length) return notif('Tiada pelajar sah untuk didaftarkan.', 'ralat');
    $('btnImportHantar').disabled = true;
    api('importPelajar', { csv: keCsv(sah) }).then(function (r) {
      const h = $('hasilImport');
      if (!r.ok) { h.textContent = r.mesej; $('btnImportHantar').disabled = false; return notif(r.mesej, 'ralat', 8000); }
      h.innerHTML = esc(r.mesej) + (r.ralat.length ? '<br>' + r.ralat.map(esc).join('<br>') : '');
      notif(r.mesej, 'ok', 8000);
      st.pelajar = [];
      if (S.muatPelajar) S.muatPelajar();
    });
  }
  function buka() {
    st.pelajar = [];
    $('failPelajar').value = ''; $('importCsv').value = ''; $('hasilBacaFail').textContent = ''; $('hasilImport').textContent = '';
    $('kotakPratonton').style.display = 'none'; $('tbodyPratonton').innerHTML = ''; $('btnImportHantar').disabled = true;
    const u = S.STATE && S.STATE.pengguna;
    $('infoKelasGuru').innerHTML = u && u.Peranan === 'Guru' ? '<br><b>Guru:</b> hanya pelajar dalam kelas seliaan anda' + (u.Kelas_Seliaan ? ' (' + esc(u.Kelas_Seliaan) + ')' : '') + ' akan didaftarkan.' : '';
    bukaModal('modalImportPelajar');
  }
  Object.assign(S.aksi, { 'pelajar-import': buka, 'import-hantar': hantar, 'import-tampal': semakTampal });
  $('failPelajar').addEventListener('change', failDipilih);
  akar.SRIAS_IMPORT = TULEN;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
