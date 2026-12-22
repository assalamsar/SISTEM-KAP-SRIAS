/* SRIAS Versi 3.9.0: Kutipan Yuran (guru kelas, Guru Bendahari) dan Buku Tunai (Admin, Guru Bendahari). Semua data dinamik dilepaskan (escape). */
(function () {
  'use strict';
  const S = window.SRIAS;
  const api = S.api, notif = S.notif, esc = S.esc, $ = S.$, bukaModal = S.bukaModal, tutupModal = S.tutupModal, kosong = S.jadualKosong;
  const Y = S.yuran;
  const RM = Y.RM;
  const BULAN = ['', 'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const st = { bil: [], bt: null };
  const rm2 = function (n) { return Number(n || 0).toFixed(2); };

  /* ===================== KUTIPAN YURAN ===================== */
  function muatKutipan() {
    if (!$('ktTahun').value) $('ktTahun').value = new Date().getFullYear();
    const status = $('ktStatus').value;
    api('senaraiBil', { tahun: $('ktTahun').value, status: status === 'baki' ? '' : status, q: $('ktCari').value }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.bil = r.data.filter(function (b) { return b.Status_Bil !== 'Dibatalkan' && (status !== 'baki' || b.Baki_Tunggakan_RM > 0); });
      st.kaedah = r.kaedah;
      $('tajukKutipan').textContent = r.bendahari ? 'Kutipan Yuran (Semua Kelas)' : 'Kutipan Tunai Kelas ' + (r.kelasSeliaan || '');
      $('infoKutipan').innerHTML = '<div class="kotak-info"><div class="kt-tajuk">Panduan Kutipan</div><ul>' +
        (r.bendahari ? '<li>Anda boleh merekod bayaran bagi semua kelas (tunai, pindahan atau cek).</li>' : '<li>Anda boleh merekod bayaran <b>tunai</b> bagi pelajar kelas ' + esc(r.kelasSeliaan || '(belum ditetapkan)') + ' sahaja.</li>') +
        '<li>Tekan <b>Terima Bayaran</b>, tandakan item yang dibayar dan simpan. Resit rasmi dikeluarkan serta-merta.</li>' +
        '<li>Setiap kutipan dicatat secara automatik dalam Buku Tunai sekolah.</li></ul></div>';
      paparKutipan();
    });
  }
  function paparKutipan() {
    // Kumpulkan mengikut pelajar
    const peta = {};
    st.bil.forEach(function (b) {
      const p = peta[b.ID_Pelajar] = peta[b.ID_Pelajar] || { ID_Pelajar: b.ID_Pelajar, Nama: b.Nama_Pelajar, Matrik: b.No_Matrik, Kelas: b.Darjah + ' ' + b.Kelas, bil: [], baki: 0, boleh: 0 };
      p.bil.push(b); p.baki += b.Baki_Tunggakan_RM; p.boleh += b.Boleh_Bayar_RM;
    });
    const senarai = Object.keys(peta).map(function (k) { return peta[k]; }).sort(function (a, b) { return a.Kelas === b.Kelas ? (a.Nama < b.Nama ? -1 : 1) : (a.Kelas < b.Kelas ? -1 : 1); });
    const jum = senarai.reduce(function (a, p) { return a + p.baki; }, 0);
    $('kandunganKutipan').innerHTML = '<p class="teks-kecil" style="margin-bottom:8px;">' + senarai.length + ' pelajar | Jumlah baki <b>' + RM(jum) + '</b></p>' +
      '<div class="table-responsive"><table><thead><tr><th>Pelajar</th><th>Kelas</th><th>Item Yuran</th><th>Baki</th><th></th></tr></thead><tbody>' +
      (senarai.map(function (p) {
        const item = p.bil.map(function (b) { return esc(b.Nama_Yuran) + ' ' + esc(Y.tempoh(b)) + ' <b>' + RM(b.Baki_Tunggakan_RM) + '</b>'; }).join('<br>');
        const pertama = p.bil.find(function (b) { return b.Boleh_Bayar_RM > 0; });
        return '<tr><td><b>' + esc(p.Nama) + '</b><br><span class="teks-kecil">' + esc(p.Matrik) + '</span></td><td>' + esc(p.Kelas) + '</td><td class="teks-kecil">' + item + '</td><td><b>' + RM(p.baki) + '</b></td><td>' +
          (pertama ? '<button type="button" class="btn btn-primary btn-sm" data-aksi="kt-terima" data-id="' + esc(pertama.ID_Bil) + '">Terima Bayaran</button>' : '<span class="teks-kecil">Menunggu pengesahan</span>') + '</td></tr>';
      }).join('') || kosong(5, 'Tiada bil bagi tapisan ini.')) + '</tbody></table></div>';
  }
  function terimaBayaran(id) {
    Y.bukaRekodBayaran(id, st.bil, { kaedah: st.kaedah, selepas: muatKutipan });
  }

  /* ===================== BUKU TUNAI ===================== */
  function isiBulan() {
    if ($('btBulan').options.length) return;
    $('btBulan').innerHTML = '<option value="0">Setahun</option>' + BULAN.slice(1).map(function (b, i) { return '<option value="' + (i + 1) + '">' + b + '</option>'; }).join('');
  }
  function lencanaSumber(e) {
    if (/Automatik/.test(e.Sumber)) return '<span class="lencana-sumber auto">Auto</span>';
    if (/Pelarasan/.test(e.Sumber)) return '<span class="lencana-sumber laras">Pelarasan</span>';
    if (/Pindahan/.test(e.Sumber)) return '<span class="lencana-sumber manual">Pindahan</span>';
    return '<span class="lencana-sumber manual">Manual</span>';
  }
  function tempohTeks(r) { return (r.bulan ? BULAN[r.bulan] + ' ' : 'Tahun ') + r.tahun + (r.akaun ? ' | Akaun ' + r.akaun : ' | Semua akaun'); }
  function muatBukuTunai() {
    isiBulan();
    if (!$('btTahun').value) $('btTahun').value = new Date().getFullYear();
    api('bukuTunai', { tahun: $('btTahun').value, bulan: $('btBulan').value, akaun: $('btAkaun').value, q: $('btCari').value }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.bt = r;
      const g = r.ringkasan;
      $('kandunganBukuTunai').innerHTML =
        (r.belumSelaras ? '<div class="kotak-nota"><div class="kt-tajuk">Perlu Diselaraskan</div>' + r.belumSelaras + ' bayaran yuran yang telah disahkan belum dicatat dalam Buku Tunai (contohnya sebelum modul ini dipasang). Tekan <b>Selaraskan Bayaran</b>.</div>' : '') +
        '<div class="stats-grid">' +
        '<div class="stat-card"><h4>Baki Tunai Semasa</h4><div class="val">' + RM(r.bakiSemasa.Tunai) + '</div></div>' +
        '<div class="stat-card"><h4>Baki Bank Semasa</h4><div class="val">' + RM(r.bakiSemasa.Bank) + '</div></div>' +
        '<div class="stat-card"><h4>Masuk (' + esc(r.bulan ? BULAN[r.bulan] : r.tahun) + ')</h4><div class="val">' + RM(g.masuk) + '</div></div>' +
        '<div class="stat-card"><h4>Keluar (' + esc(r.bulan ? BULAN[r.bulan] : r.tahun) + ')</h4><div class="val amaran">' + RM(g.keluar) + '</div></div></div>' +
        '<p class="teks-kecil" style="margin:10px 0;">' + esc(tempohTeks(r)) + ' | ' + r.jumlahEntri + ' entri</p>' +
        '<div class="table-responsive"><table class="jadual-bt"><thead><tr><th>Tarikh</th><th>No. Rujukan</th><th>Butiran</th><th>Akaun</th><th class="rm">Masuk (RM)</th><th class="rm">Keluar (RM)</th><th class="rm">Baki (RM)</th><th>Sumber</th><th></th></tr></thead><tbody>' +
        '<tr class="baris-awal"><td colspan="6">Baki bawa ke hadapan</td><td class="rm">' + rm2(g.bakiAwal) + '</td><td colspan="2"></td></tr>' +
        r.data.map(function (e) {
          const batal = e.Status !== 'Aktif';
          let t = '';
          if (e.Boleh_Edit) t += '<button type="button" class="btn btn-outline btn-sm" data-aksi="bt-edit" data-no="' + esc(e.No_Rujukan) + '">Edit</button> ';
          if (e.Boleh_Batal) t += '<button type="button" class="btn btn-bahaya btn-sm" data-aksi="bt-batal" data-no="' + esc(e.No_Rujukan) + '">Batal</button>';
          if (batal) t = '<span class="badge b-gantung">Dibatalkan</span>';
          return '<tr class="' + (batal ? 'batal' : '') + '"><td style="white-space:nowrap;">' + esc(e.Tarikh) + '</td><td>' + esc(e.No_Rujukan) + (e.No_Dokumen ? '<br><span class="teks-kecil">' + esc(e.No_Dokumen) + '</span>' : '') + '</td>' +
            '<td><b>' + esc(e.Kategori) + '</b><br><span class="teks-kecil">' + esc(e.Butiran) + (e.Pihak ? ' | ' + esc(e.Pihak) : '') + '</span></td><td>' + esc(e.Akaun) + '</td>' +
            '<td class="rm">' + (e.Masuk_RM ? rm2(e.Masuk_RM) : '') + '</td><td class="rm">' + (e.Keluar_RM ? rm2(e.Keluar_RM) : '') + '</td><td class="rm">' + (e.Baki_RM === null ? '' : rm2(e.Baki_RM)) + '</td>' +
            '<td>' + lencanaSumber(e) + '<br><span class="teks-kecil">' + esc(e.Nama_Perekod || '') + '</span></td><td>' + t + '</td></tr>';
        }).join('') +
        '<tr class="baris-akhir"><td colspan="4">Jumlah tempoh dan baki akhir</td><td class="rm">' + rm2(g.masuk) + '</td><td class="rm">' + rm2(g.keluar) + '</td><td class="rm">' + rm2(g.bakiAkhir) + '</td><td colspan="2"></td></tr></tbody></table></div>' +
        (r.kategori.length ? '<h4 style="margin:18px 0 8px;">Ringkasan Mengikut Kategori</h4><div class="table-responsive"><table><thead><tr><th>Jenis</th><th>Kategori</th><th>Bil. Entri</th><th class="rm">Jumlah (RM)</th></tr></thead><tbody>' +
          r.kategori.map(function (k) { return '<tr><td>' + esc(k.Jenis) + '</td><td>' + esc(k.Kategori) + '</td><td>' + k.Bil + '</td><td style="text-align:right;">' + rm2(k.Jumlah_RM) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '');
    });
  }
  function isiKategori(jenis, nilai) {
    const k = (st.bt && st.bt.senaraiKategori) || { Masuk: [], Keluar: [] };
    $('btKategori').innerHTML = (k[jenis] || []).map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('');
    if (nilai) $('btKategori').value = nilai;
  }
  function tukarJenisBT() {
    const j = $('btJenis').value, pindah = j === 'Pindahan';
    $('btKotakKategori').style.display = pindah ? 'none' : '';
    $('lblBtAkaun').textContent = pindah ? 'Dari Akaun *' : 'Akaun *';
    $('lblBtPihak').textContent = j === 'Masuk' ? 'Diterima daripada' : (j === 'Keluar' ? 'Dibayar kepada' : 'Catatan pihak (pilihan)');
    $('btBantuan').textContent = pindah ? 'Pindahan mencipta dua entri: keluar daripada akaun dipilih dan masuk ke akaun satu lagi (contoh: tunai yang dikutip dimasukkan ke bank).' : '';
    if (!pindah) isiKategori(j);
  }
  function bukaBT(e) {
    $('btNo').value = e ? e.No_Rujukan : '';
    $('tajukModalBT').textContent = e ? 'Edit Entri ' + e.No_Rujukan : 'Entri Buku Tunai Baharu';
    $('btJenis').value = e ? e.Jenis : 'Keluar';
    $('btJenis').disabled = !!e;
    tukarJenisBT();
    if (e) isiKategori(e.Jenis, e.Kategori);
    $('btAkaunE').value = e ? e.Akaun : 'Tunai';
    $('btTarikh').value = e ? e.Tarikh : Y.hariIni();
    $('btAmaun').value = e ? rm2(e.Masuk_RM + e.Keluar_RM) : '';
    $('btDokumen').value = e ? e.No_Dokumen : ''; $('btButiran').value = e ? e.Butiran : ''; $('btPihak').value = e ? e.Pihak : '';
    bukaModal('modalBukuTunai');
  }
  function simpanBT(ev) {
    ev.preventDefault();
    api('simpanBukuTunai', { No_Rujukan: $('btNo').value, Jenis: $('btJenis').value, Akaun: $('btAkaunE').value, Tarikh: $('btTarikh').value, Amaun: $('btAmaun').value,
      Kategori: $('btKategori').value, No_Dokumen: $('btDokumen').value, Butiran: $('btButiran').value, Pihak: $('btPihak').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000);
      if (r.ok) { tutupModal('modalBukuTunai'); muatBukuTunai(); }
    });
  }
  function batalBT(no) {
    S.tanya('Batalkan entri ' + no + '? Entri kekal dalam rekod sebagai Dibatalkan untuk tujuan audit.', { tajuk: 'Batal Entri Buku Tunai', label: 'Sebab pembatalan', butang: 'Batalkan Entri', bahaya: true }).then(function (sebab) {
      if (!sebab) return;
      api('batalBukuTunai', { no: no, sebab: sebab }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000); if (r.ok) muatBukuTunai(); });
    });
  }
  function selaras() {
    S.sahkan('Catat semua bayaran yuran yang telah disahkan tetapi belum ada dalam Buku Tunai? Proses ini selamat diulang dan tidak menduakan entri.', { tajuk: 'Selaraskan Buku Tunai', butang: 'Selaraskan' }).then(function (ya) {
      if (!ya) return;
      api('selarasBukuTunai').then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 8000); if (r.ok) muatBukuTunai(); });
    });
  }
  function cetakBT() {
    const r = st.bt;
    if (!r) return notif('Sila papar Buku Tunai terlebih dahulu.', 'ralat');
    const g = r.ringkasan;
    const baris = r.data.filter(function (e) { return e.Status === 'Aktif'; }).map(function (e) {
      return '<tr><td>' + esc(e.Tarikh) + '</td><td>' + esc(e.No_Rujukan) + '</td><td>' + esc(e.No_Dokumen) + '</td><td>' + esc(e.Kategori) + ': ' + esc(e.Butiran) + (e.Pihak ? ' (' + esc(e.Pihak) + ')' : '') + '</td><td>' + esc(e.Akaun) + '</td><td class="k">' + (e.Masuk_RM ? rm2(e.Masuk_RM) : '') + '</td><td class="k">' + (e.Keluar_RM ? rm2(e.Keluar_RM) : '') + '</td><td class="k">' + rm2(e.Baki_RM) + '</td></tr>';
    }).join('');
    const html = '<style>@page{size:A4 landscape;margin:0}.bt-cetak{font-family:Arial,sans-serif;font-size:10.5pt;color:#000}.bt-cetak h2{text-align:center;font-size:14pt;margin:0}.bt-cetak p.t{text-align:center;margin:2px 0 10px}.bt-cetak table{width:100%;border-collapse:collapse}.bt-cetak th,.bt-cetak td{border:1px solid #444;padding:4px 6px;vertical-align:top}.bt-cetak th{background:#eee}.bt-cetak .k{text-align:right;white-space:nowrap}.bt-cetak .tt{display:flex;justify-content:space-between;margin-top:36px}.bt-cetak .tt div{width:30%;text-align:center;border-top:1px solid #000;padding-top:4px}</style>' +
      '<table class="bingkai-cetak"><thead><tr><td></td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td><div class="bt-cetak"><h2>BUKU TUNAI ' + esc(r.sekolah) + '</h2><p class="t">' + esc(tempohTeks(r)) + ' | Dicetak ' + esc(Y.hariIni()) + '</p>' +
      '<table><thead><tr><th>Tarikh</th><th>No. Rujukan</th><th>No. Dokumen</th><th>Butiran</th><th>Akaun</th><th>Masuk (RM)</th><th>Keluar (RM)</th><th>Baki (RM)</th></tr></thead><tbody>' +
      '<tr><td colspan="7"><b>Baki bawa ke hadapan</b></td><td class="k"><b>' + rm2(g.bakiAwal) + '</b></td></tr>' + baris +
      '<tr><td colspan="5"><b>JUMLAH</b></td><td class="k"><b>' + rm2(g.masuk) + '</b></td><td class="k"><b>' + rm2(g.keluar) + '</b></td><td class="k"><b>' + rm2(g.bakiAkhir) + '</b></td></tr></tbody></table>' +
      '<div class="tt"><div>Disediakan oleh (Bendahari)</div><div>Disemak oleh</div><div>Disahkan oleh (Guru Besar)</div></div></div></td></tr></tbody></table>';
    S.cetak(html, 'Buku Tunai ' + tempohTeks(r));
  }
  function csvBT() {
    const r = st.bt;
    if (!r) return notif('Sila papar Buku Tunai terlebih dahulu.', 'ralat');
    const baris = [['Tarikh', 'No. Rujukan', 'No. Dokumen', 'Jenis', 'Akaun', 'Kategori', 'Butiran', 'Pihak', 'Masuk (RM)', 'Keluar (RM)', 'Baki (RM)', 'Sumber', 'Status', 'Direkod Oleh', 'Catatan']]
      .concat([['', '', '', '', '', '', 'Baki bawa ke hadapan', '', '', '', rm2(r.ringkasan.bakiAwal), '', '', '', '']])
      .concat(r.data.map(function (e) { return [e.Tarikh, e.No_Rujukan, e.No_Dokumen, e.Jenis, e.Akaun, e.Kategori, e.Butiran, e.Pihak, rm2(e.Masuk_RM), rm2(e.Keluar_RM), e.Baki_RM === null ? '' : rm2(e.Baki_RM), e.Sumber, e.Status, e.Nama_Perekod, e.Catatan]; }));
    Y.muatTurunCsv(baris, 'buku-tunai-' + r.tahun + (r.bulan ? '-' + ('0' + r.bulan).slice(-2) : '') + '.csv');
  }

  S.halaman.Kutipan = muatKutipan;
  S.halaman.BukuTunai = muatBukuTunai;
  Object.assign(S.aksi, {
    'kt-muat': muatKutipan, 'kt-terima': function (el) { terimaBayaran(el.getAttribute('data-id')); },
    'bt-muat': muatBukuTunai, 'bt-baharu': function () { bukaBT(null); }, 'bt-selaras': selaras, 'bt-cetak': cetakBT, 'bt-csv': csvBT,
    'bt-edit': function (el) { bukaBT(st.bt.data.find(function (e) { return e.No_Rujukan === el.getAttribute('data-no'); })); },
    'bt-batal': function (el) { batalBT(el.getAttribute('data-no')); }
  });
  $('borangBukuTunai').addEventListener('submit', simpanBT);
  $('btJenis').addEventListener('change', tukarJenisBT);
  $('ktCari').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); muatKutipan(); } });
  $('btCari').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); muatBukuTunai(); } });
  ['btDokumen', 'btPihak'].forEach(function (id) { $(id).addEventListener('input', function () { const s = this.selectionStart; this.value = this.value.toUpperCase(); try { this.setSelectionRange(s, s); } catch (x) {} }); });
  $('modalBukuTunai').addEventListener('click', function (e) { if (e.target === $('modalBukuTunai')) tutupModal('modalBukuTunai'); });
})();
