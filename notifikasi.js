/* SRIAS: Peringatan WhatsApp dan Tahanan Keputusan (paparan). Semua data dinamik dilepaskan (escape). */
(function () {
  'use strict';
  const S = window.SRIAS;
  const api = S.api, notif = S.notif, esc = S.esc, $ = S.$, kosong = S.jadualKosong, digit = S.digit;
  const RM = function (n) { return 'RM ' + Number(n || 0).toFixed(2); };
  const st = { peringatan: [], tahan: [], selang: 7, dibuka: {} };

  /* ===================== PERINGATAN WHATSAPP ===================== */
  function terkini(g) {
    if (!g.Terakhir) return false;
    const t = new Date(String(g.Terakhir).replace(' ', 'T')).getTime();
    return !isNaN(t) && (Date.now() - t) / 86400000 < st.selang;
  }
  function bolehAntri(g) { return !!g.Telefon_WA && !g.OptOut && !st.dibuka[g.Kunci] && !terkini(g); }
  function kemaskiniAntrian() {
    const baki = st.peringatan.filter(bolehAntri).length;
    $('infoAntrianWA').textContent = baki ? baki + ' penerima belum dihubungi. Tekan butang untuk membuka WhatsApp bagi penerima seterusnya, kemudian tekan Hantar dalam WhatsApp.' : 'Semua penerima telah dihubungi atau dilangkau (diperingatkan dalam ' + st.selang + ' hari lepas).';
    $('btnWASeterusnya').disabled = !baki;
    $('btnWASeterusnya').textContent = baki ? 'Hantar Seterusnya (' + baki + ')' : 'Selesai';
  }
  function muatPeringatan() {
    api('senaraiPeringatan').then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.peringatan = r.data; st.selang = r.selangHari; st.dibuka = {};
      $('statusWA').innerHTML = 'Tekan <b>Hantar Seterusnya</b>. WhatsApp akan dibuka dengan mesej yang sudah siap untuk seorang ibu bapa; tekan Hantar dalam WhatsApp, kembali ke sini dan tekan semula untuk ibu bapa berikutnya. Anda juga boleh menekan butang <b>WhatsApp</b> pada baris tertentu.';
      $('tbodyPeringatan').innerHTML = r.data.map(function (g) {
        let pautan = g.OptOut ? '<span class="badge b-tunggu">Tidak mahu menerima WhatsApp</span>' : g.Telefon_WA ? '<a class="btn btn-aksen btn-sm" href="https://wa.me/' + esc(g.Telefon_WA) + '?text=' + esc(encodeURIComponent(g.Mesej)) + '" target="_blank" rel="noopener noreferrer" data-aksi="wa-catat" data-kunci="' + esc(g.Kunci) + '">WhatsApp</a>' : '<span class="teks-kecil">Tiada no. mudah alih sah</span>';
        // Penjaga tanpa akaun tidak boleh menetapkan pilihan sendiri: Admin menandanya atas permintaan penjaga
        if (!g.Akaun) pautan += ' <button type="button" class="btn btn-outline btn-sm" data-aksi="wa-penjaga" data-kunci="' + esc(g.Kunci) + '" data-aktif="' + (g.OptOut ? '1' : '0') + '">' + (g.OptOut ? 'Benarkan WhatsApp' : 'Henti WhatsApp') + '</button>';
        return '<tr data-kunci="' + esc(g.Kunci) + '"><td><b>' + esc(g.Nama) + '</b></td><td>' + g.Pelajar.map(esc).join('<br>') + '</td><td>' + esc(g.Telefon_Topeng) + '</td><td>' + esc(g.Bil) + '</td><td><b>' + RM(g.Jumlah) + '</b></td><td class="sel-terakhir">' + esc(g.Terakhir || '-') + '</td><td>' + pautan + '</td></tr>';
      }).join('') || kosong(7, 'Tiada pelajar dengan tunggakan yuran.');
      kemaskiniAntrian();
    });
    muatTetapanWA();
    api('sejarahPeringatan', {}, true).then(function (r) {
      if (!r.ok) return;
      $('tbodySejarahPeringatan').innerHTML = r.data.map(function (l) {
        const k = l.Status === 'Dihantar' ? 'b-aktif' : l.Status === 'Gagal' ? 'b-gantung' : 'b-tunggu';
        return '<tr><td style="white-space:nowrap;">' + esc(l.Masa) + '</td><td>' + esc(l.Nama) + '</td><td>' + esc(l.Telefon_Topeng) + '</td><td>' + esc(l.Kaedah) + '</td><td><span class="badge ' + k + '">' + esc(l.Status) + '</span></td><td>' + RM(l.Jumlah_RM) + '</td><td>' + esc(l.Ralat || '') + '</td></tr>';
      }).join('') || kosong(7, 'Belum ada peringatan dihantar.');
    });
  }
  function tandaDibuka(kunci) {
    st.dibuka[kunci] = true;
    const tr = document.querySelector('#tbodyPeringatan tr[data-kunci="' + (window.CSS && CSS.escape ? CSS.escape(kunci) : kunci.replace(/["\\]/g, '')) + '"]');
    if (tr) { const td = tr.querySelector('.sel-terakhir'); if (td) td.textContent = 'Baru dibuka'; }
    kemaskiniAntrian();
  }
  function seterusnya() {
    const g = st.peringatan.find(bolehAntri);
    if (!g) return;
    tandaDibuka(g.Kunci);
    window.open('https://wa.me/' + g.Telefon_WA + '?text=' + encodeURIComponent(g.Mesej), '_blank', 'noopener');
    api('catatPeringatan', { kunci: g.Kunci }, true);
    notif('WhatsApp dibuka untuk ' + g.Nama + '. Tekan Hantar dalam WhatsApp, kemudian kembali ke sini.', 'ok', 6000);
  }
  function simpanMesej() {
    api('simpanMesejPeringatan', { mesej: $('wmMesej').value, selangHari: st.selang }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat'); if (r.ok) muatPeringatan(); });
  }
  /* ===================== TAHANAN KEPUTUSAN ===================== */
  function muatTahan() {
    api('statusTahanan').then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.tahan = r.pelajar;
      $('thSemua').checked = r.global.semua; $('thAmbang').value = r.global.ambang || '';
      const darjah = Array.from(new Set(r.pelajar.map(function (p) { return p.Darjah; }))).sort();
      const v = $('tapisDarjahTahan').value;
      $('tapisDarjahTahan').innerHTML = '<option value="">Semua Darjah</option>' + darjah.map(function (d) { return '<option value="' + esc(d) + '">Darjah ' + esc(d) + '</option>'; }).join('');
      $('tapisDarjahTahan').value = v;
      $('bilDitahan').textContent = '(' + r.jumlahDitahan + ' ditahan daripada ' + r.pelajar.length + ')';
      paparTahan();
    });
  }
  function paparTahan() {
    const q = $('carianTahan').value.toLowerCase().trim(), dj = $('tapisDarjahTahan').value;
    $('pilihSemuaTahan').checked = false;
    $('tbodyTahan').innerHTML = st.tahan.filter(function (p) { return (!dj || p.Darjah === dj) && (!q || p.Nama_Pelajar.toLowerCase().indexOf(q) > -1); }).map(function (p) {
      const label = p.Ditahan ? '<span class="badge b-gantung">Ditahan (' + esc(p.Jenis) + ')</span>' : '<span class="badge b-aktif">Boleh dilihat</span>';
      return '<tr><td><input type="checkbox" class="sel-pilih pilih-tahan" data-id="' + esc(p.ID_Pelajar) + '" aria-label="Pilih ' + esc(p.Nama_Pelajar) + '"></td><td><b>' + esc(p.Nama_Pelajar) + '</b></td><td>' + esc(p.Darjah) + ' ' + esc(p.Kelas) + '</td><td>' + (p.Tunggakan > 0 ? '<b>' + RM(p.Tunggakan) + '</b>' : RM(0)) + '</td><td>' + label + '</td><td>' + esc(p.Sebab_Manual || '-') + '</td></tr>';
    }).join('') || kosong(6, 'Tiada pelajar aktif.');
  }
  function pilihanTahan() { return Array.from(document.querySelectorAll('.pilih-tahan:checked')).map(function (e) { return e.getAttribute('data-id'); }); }
  function tetapTahan(tahan) {
    const ids = pilihanTahan();
    if (!ids.length) return notif('Sila pilih sekurang-kurangnya seorang pelajar.', 'ralat');
    const jalan = function (sebab) { api('tetapTahanan', { ids: ids, tahan: tahan, sebab: sebab }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 6000); if (r.ok) muatTahan(); }); };
    if (tahan) S.tanya('Tahan keputusan ' + ids.length + ' pelajar daripada ibu bapa?', { tajuk: 'Tahan Keputusan', label: 'Sebab (akan dipaparkan kepada ibu bapa)', nilai: 'Menunggu penyelesaian yuran', butang: 'Tahan', bahaya: true }).then(function (sebab) { if (sebab) jalan(sebab); });
    else S.sahkan('Lepaskan keputusan ' + ids.length + ' pelajar kepada ibu bapa?', { tajuk: 'Lepaskan Keputusan', butang: 'Lepaskan' }).then(function (ya) { if (ya) jalan(''); });
  }
  function simpanTahanGlobal() {
    api('tetapTahananGlobal', { semua: $('thSemua').checked, ambang: $('thAmbang').value }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat'); if (r.ok) muatTahan(); });
  }

  /* ===================== TEKS MESEJ ===================== */
  function muatTetapanWA() {
    api('ambilTetapanWA', {}, true).then(function (r) {
      if (!r.ok) return;
      st.selang = r.selangHari;
      $('wmMesej').value = r.mesej;
    });
  }

  /* ===================== PENDAFTARAN KE DALAM SISTEM ===================== */
  S.halaman.Peringatan = muatPeringatan; S.halaman.TahanKeputusan = muatTahan;
  Object.assign(S.aksi, {
    'muat-peringatan': muatPeringatan, 'wa-seterusnya': seterusnya, 'wa-simpan-mesej': simpanMesej,
    'wa-penjaga': function (el) {
      const aktif = el.getAttribute('data-aktif') === '1';
      S.sahkan(aktif ? 'Benarkan semula peringatan WhatsApp kepada penjaga ini?' : 'Tandakan penjaga ini sebagai tidak mahu menerima peringatan WhatsApp? Gunakan ini apabila penjaga membuat permintaan kepada sekolah.', { tajuk: 'Pilihan WhatsApp Penjaga', butang: aktif ? 'Benarkan' : 'Henti WhatsApp', bahaya: !aktif })
        .then(function (ya) { if (!ya) return; api('tetapWAPenjaga', { kunci: el.getAttribute('data-kunci'), aktif: aktif }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 6000); if (r.ok) muatPeringatan(); }); });
    },
    'wa-catat': function (el) { tandaDibuka(el.getAttribute('data-kunci')); api('catatPeringatan', { kunci: el.getAttribute('data-kunci') }, true); },
    'tahan-pilih': function () { tetapTahan(true); }, 'lepas-pilih': function () { tetapTahan(false); }, 'simpan-tahan-global': simpanTahanGlobal
  });
  $('pilihSemuaTahan').addEventListener('change', function () { const v = this.checked; document.querySelectorAll('.pilih-tahan').forEach(function (e) { e.checked = v; }); });
  $('carianTahan').addEventListener('input', paparTahan);
  $('tapisDarjahTahan').addEventListener('change', paparTahan);
  $('chkWA').addEventListener('change', function () {
    const aktif = this.checked, kotak = this;
    api('tetapNotifikasiWA', { aktif: aktif }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat'); if (!r.ok) kotak.checked = !aktif; });
  });
})();
