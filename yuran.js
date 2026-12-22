/* SRIAS Fasa 3: Pelajar dan Yuran (paparan). Semua data dinamik dilepaskan (escape) sebelum dipaparkan. */
(function () {
  'use strict';
  const S = window.SRIAS;
  const api = S.api, notif = S.notif, esc = S.esc, $ = S.$, bukaModal = S.bukaModal, tutupModal = S.tutupModal, badgeStatus = S.badgeStatus, kosong = S.jadualKosong, digit = S.digit;
  const BULAN = ['', 'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const RM = function (n) { return 'RM ' + Number(n || 0).toFixed(2); };
  const hariIni = function () { return new Date().toLocaleDateString('sv-SE'); };
  const st = { kelasMaster: [], jenisTahun: '', peranan: 'Admin', pelajar: [], ibuBapa: [], jenis: [], bil: [], bayaran: [], tapisPelajar: 'semua', statusBayaran: 'Menunggu Pengesahan', laporan: null, semak: null, yuranSaya: null };

  function pilihan(el, senarai, kosongTeks) {
    el.innerHTML = (kosongTeks !== undefined ? '<option value="">' + esc(kosongTeks) + '</option>' : '') + senarai.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
  }
  function pilihanBulan(el, semua) {
    const o = BULAN.map(function (b, i) { return i === 0 ? null : [i, b]; }).filter(Boolean);
    pilihan(el, o, semua ? 'Semua' : undefined);
  }
  function badgeBil(s) {
    const k = s === 'Selesai' ? 'b-aktif' : (s === 'Separa' || s === 'Belum Bayar') ? 'b-tunggu' : 'b-gantung';
    return '<span class="badge ' + k + '">' + esc(s) + '</span>';
  }
  function badgeBayar(s) {
    const k = s === 'Disahkan' ? 'b-aktif' : s === 'Menunggu Pengesahan' ? 'b-tunggu' : 'b-gantung';
    return '<span class="badge ' + k + '">' + esc(s) + '</span>';
  }
  function tempoh(b) { return (b.Label_Bulan && b.Label_Bulan !== '-' ? b.Label_Bulan + ' ' : '') + b.Tahun; }

  /* ===================== PELAJAR ===================== */
  function muatKelasMaster() {
    return api('senaraiKelasMaster', {}, true).then(function (r) { if (r.ok) st.kelasMaster = r.data; return r; });
  }
  function muatPelajar() {
    muatKelasMaster();
    api('senaraiPelajar').then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.pelajar = r.data; st.ibuBapa = r.ibuBapa; st.peranan = r.peranan || 'Admin'; st.kelasGuru = r.kelasSeliaan || '';
      const guru = st.peranan === 'Guru';
      const tabBelum = document.querySelector('#subTabPelajar [data-tapis="belum"]'); if (tabBelum) tabBelum.style.display = guru ? 'none' : '';
      const g = $('plIbuBapa').closest('.form-group'); if (g) g.style.display = guru ? 'none' : '';
      const jt = document.querySelector('#secPelajar .card-header h3'); if (jt) jt.textContent = guru ? 'Pelajar Kelas Seliaan' + (r.kelasSeliaan ? ' (' + r.kelasSeliaan + ')' : '') : 'Pengurusan Pelajar';
      const darjah = Array.from(new Set(r.data.map(function (p) { return p.Darjah; }))).sort();
      const pilih = $('tapisDarjahPelajar').value;
      pilihan($('tapisDarjahPelajar'), darjah.map(function (d) { return [d, 'Darjah ' + d]; }), 'Semua Darjah');
      $('tapisDarjahPelajar').value = pilih;
      paparPelajar();
    });
  }
  function paparPelajar() {
    const q = $('carianPelajar').value.toLowerCase().trim(), dj = $('tapisDarjahPelajar').value;
    const belum = st.pelajar.filter(function (p) { return !p.ID_IbuBapa && p.Status_Pelajar === 'Aktif'; });
    $('bilBelumPaut').textContent = belum.length ? '(' + belum.length + ')' : '';
    const sumber = st.tapisPelajar === 'belum' ? belum : st.pelajar;
    const senarai = sumber.filter(function (p) {
      return (!dj || p.Darjah === dj) && (!q || p.Nama_Pelajar.toLowerCase().indexOf(q) > -1 || String(p.No_Matrik).toLowerCase().indexOf(q) > -1);
    });
    $('pilihSemuaPelajar').checked = false;
    $('tbodyPelajar').innerHTML = senarai.map(function (p) {
      return '<tr><td><input type="checkbox" class="sel-pilih pilih-pelajar" data-id="' + esc(p.ID_Pelajar) + '" aria-label="Pilih ' + esc(p.Nama_Pelajar) + '"></td><td>' + esc(p.No_Matrik) + '</td><td><b>' + esc(p.Nama_Pelajar) + '</b></td><td>' + esc(p.Darjah) + ' ' + esc(p.Kelas) + '</td><td>' + esc(p.Jantina) + '</td><td>' + esc(p.Nama_Penjaga || '-') + '<br><span class="teks-kecil">' + esc(p.No_Tel_Penjaga || '') + '</span></td><td>' +
        (p.Nama_IbuBapa_Akaun ? esc(p.Nama_IbuBapa_Akaun) : '<span class="badge b-tunggu">Belum dipautkan</span>') + '</td><td>' + badgeStatus(p.Status_Pelajar === 'Aktif' ? 'Aktif' : p.Status_Pelajar) + '</td><td><div class="baris-btn"><button type="button" class="btn btn-outline btn-sm" data-aksi="pelajar-edit" data-id="' + esc(p.ID_Pelajar) + '">Edit</button><button type="button" class="btn btn-bahaya btn-sm" data-aksi="pelajar-padam" data-id="' + esc(p.ID_Pelajar) + '">Padam</button></div></td></tr>';
    }).join('') || kosong(9, 'Tiada pelajar. Tambah satu atau gunakan Import CSV.');
  }
  function padamPelajar(ids) {
    if (!ids.length) return notif('Sila pilih sekurang-kurangnya seorang pelajar.', 'ralat');
    const nama = ids.length === 1 ? ((st.pelajar.find(function (p) { return p.ID_Pelajar === ids[0]; }) || {}).Nama_Pelajar || '1 pelajar') : ids.length + ' pelajar';
    S.dialog({ tajuk: 'Padam Pelajar', mesej: 'Padam ' + nama + '? Bil yuran yang belum dibayar dan rekod markah pelajar turut dipadam. Pelajar yang telah mempunyai rekod bayaran tidak akan dipadam (gunakan status Tamat atau Berpindah). Tindakan ini tidak boleh dibatalkan.', butang: 'Padam', bahaya: true }).then(function (r) {
      if (!r.ya) return;
      api('padamPelajar', { ids: ids }).then(function (res) { notif(res.mesej, res.ok ? 'ok' : 'ralat', 12000); muatPelajar(); });
    });
  }
  function bukaPelajar(p) {
    const baharu = !p;
    $('tajukModalPelajar').textContent = baharu ? 'Tambah Pelajar' : 'Kemaskini Pelajar (' + p.ID_Pelajar + ')';
    $('plId').value = baharu ? '' : p.ID_Pelajar;
    $('plNama').value = baharu ? '' : p.Nama_Pelajar;
    $('plMatrik').value = baharu ? '' : p.No_Matrik;
    $('plJantina').value = baharu ? 'LELAKI' : p.Jantina;
    isiPilihKelas(baharu ? '' : (p.Darjah + ' ' + (p.Kelas || '')).trim());
    $('plLahir').value = baharu ? '' : (p.Tarikh_Lahir || ''); $('plBapa').value = baharu ? '' : (p.Nama_Bapa || '');
    $('plIbu').value = baharu ? '' : (p.Nama_Ibu || ''); $('plAlamat').value = baharu ? '' : (p.Alamat || '');
    pilihan($('plIbuBapa'), st.ibuBapa.map(function (u) { return [u.ID_Pengguna, u.Nama_Penuh + ' (' + u.Emel + ')']; }), '(Belum dipautkan)');
    $('plIbuBapa').value = baharu ? '' : (p.ID_IbuBapa || '');
    $('plPenjaga').value = baharu ? '' : (p.Nama_Penjaga || '');
    $('plTel').value = baharu ? '' : (p.No_Tel_Penjaga || '');
    $('plMyKid').value = ''; $('plMyKid').placeholder = baharu ? '12 digit (pilihan)' : (p.No_MyKid_Topeng + ' (kosongkan jika tidak diubah)');
    $('plStatus').value = baharu ? 'Aktif' : p.Status_Pelajar;
    bukaModal('modalPelajar');
  }
  function isiPilihKelas(nilai) {
    let senarai = st.kelasMaster.filter(function (k) { return k.Status === 'Aktif' || k.Kunci === nilai; });
    if (st.peranan === 'Guru') { const s = String((st.kelasGuru || '')).toUpperCase(); if (s && s !== 'SEMUA') senarai = senarai.filter(function (k) { return k.Kunci === s; }); }
    const sel = $('plKelasPilih');
    let h = '<option value="">(Pilih kelas)</option>' + senarai.map(function (k) { return '<option value="' + esc(k.Kunci) + '">Tahun ' + esc(k.Darjah) + ' - ' + esc(k.Nama_Kelas) + '</option>'; }).join('');
    if (nilai && !senarai.some(function (k) { return k.Kunci === nilai; })) h += '<option value="' + esc(nilai) + '">' + esc(nilai) + ' (tiada dalam senarai)</option>';
    sel.innerHTML = h; sel.value = nilai || '';
    selaraskanKelas();
  }
  function selaraskanKelas() {
    const v = $('plKelasPilih').value, k = st.kelasMaster.find(function (x) { return x.Kunci === v; });
    if (k) { $('plDarjah').value = k.Darjah; $('plKelas').value = k.Nama_Kelas; return; }
    const m = /^(\d{1,2})\s*(.*)$/.exec(v || '');
    $('plDarjah').value = m ? m[1] : ''; $('plKelas').value = m ? m[2] : '';
  }
  function simpanPelajar(e) {
    e.preventDefault();
    api('simpanPelajar', { ID_Pelajar: $('plId').value, Nama_Pelajar: $('plNama').value, No_Matrik: $('plMatrik').value, Jantina: $('plJantina').value, Darjah: $('plDarjah').value, Kelas: $('plKelas').value, Tarikh_Lahir: $('plLahir').value, Nama_Bapa: $('plBapa').value, Nama_Ibu: $('plIbu').value, Alamat: $('plAlamat').value,
      ID_IbuBapa: $('plIbuBapa').value, Nama_Penjaga: $('plPenjaga').value, No_Tel_Penjaga: $('plTel').value, No_MyKid: $('plMyKid').value, Status_Pelajar: $('plStatus').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 6000);
      if (r.ok) { tutupModal('modalPelajar'); muatPelajar(); }
    });
  }
  /* ===================== JENIS YURAN ===================== */
  function muatJenis() {
    api('senaraiJenisYuran').then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.jenis = r.data;
      const tahun = Array.from(new Set(r.data.map(function (j) { return String(j.Tahun); }))).sort().reverse();
      if (!st.jenisTahun || tahun.indexOf(st.jenisTahun) === -1) st.jenisTahun = tahun[0] || '';
      $('tapisTahunJenis').innerHTML = '<option value="">Semua Tahun</option>' + tahun.map(function (t) { return '<option value="' + esc(t) + '">Sesi ' + esc(t) + '</option>'; }).join('');
      $('tapisTahunJenis').value = st.jenisTahun;
      paparJenis();
    });
  }
  function kumpulanJenis() {
    const peta = {};
    st.jenis.filter(function (j) { return !st.jenisTahun || String(j.Tahun) === st.jenisTahun; }).forEach(function (j) {
      const k = j.Tahun + '|' + j.Darjah_Sasaran;
      (peta[k] = peta[k] || { kunci: k, tahun: j.Tahun, sasaran: j.Darjah_Sasaran, item: [] }).item.push(j);
    });
    return Object.keys(peta).sort().reverse().map(function (k) { return peta[k]; });
  }
  function tajukKumpulan(g) { return 'SENARAI BAYARAN PEMBELAJARAN SESI ' + g.tahun + (g.sasaran === 'SEMUA' ? ' (SEMUA DARJAH)' : ' - TAHUN ' + g.sasaran); }
  function paparJenis() {
    const kump = kumpulanJenis();
    $('kandunganJenis').innerHTML = kump.map(function (g) {
      const jumlah = g.item.filter(function (j) { return j.Status === 'Aktif'; }).reduce(function (a, j) { return a + j.Kadar_RM; }, 0);
      return '<div class="kump-yuran" data-kump="' + esc(g.kunci) + '"><div class="kump-kepala"><div><h4>' + esc(tajukKumpulan(g)) + '</h4><span class="teks-kecil">' + g.item.length + ' item | Jumlah aktif <b class="jum-kump">' + RM(jumlah) + '</b></span></div>' +
        '<div class="baris-btn"><button type="button" class="btn btn-outline btn-sm" data-aksi="jenis-cetak" data-k="' + esc(g.kunci) + '">Cetak Senarai</button></div></div>' +
        '<div class="table-responsive"><table><thead><tr><th>Bil</th><th>Perkara</th><th>Kuantiti</th><th>Kekerapan</th><th>Kadar (RM)</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>' +
        g.item.map(function (j, i) {
          return '<tr><td>' + (i + 1) + '</td><td><b>' + esc(j.Nama_Yuran) + '</b><br><span class="teks-kecil">' + esc(j.ID_Jenis_Yuran) + '</span></td><td>' + esc(j.Kuantiti || '-') + '</td><td>' + esc(j.Kekerapan) + '</td>' +
            '<td><input type="number" class="kadar-edit" min="0" step="0.01" value="' + j.Kadar_RM.toFixed(2) + '" data-id="' + esc(j.ID_Jenis_Yuran) + '" data-asal="' + j.Kadar_RM.toFixed(2) + '" data-aktif="' + (j.Status === 'Aktif' ? '1' : '') + '" aria-label="Kadar ' + esc(j.Nama_Yuran) + '"></td>' +
            '<td>' + (j.Status === 'Aktif' ? '<span class="badge b-aktif">Aktif</span>' : '<span class="badge b-gantung">Tidak Aktif</span>') + '</td>' +
            '<td><div class="baris-btn"><button type="button" class="btn btn-outline btn-sm" data-aksi="jenis-edit" data-id="' + esc(j.ID_Jenis_Yuran) + '">Edit</button><button type="button" class="btn btn-bahaya btn-sm" data-aksi="jenis-padam" data-id="' + esc(j.ID_Jenis_Yuran) + '">Padam</button></div></td></tr>';
        }).join('') + '<tr class="baris-jumlah"><td></td><td colspan="3">JUMLAH KESELURUHAN</td><td colspan="3" class="jum-kump">' + RM(jumlah) + '</td></tr></tbody></table></div></div>';
    }).join('') || '<div class="kosong-blok">Belum ada senarai yuran. Tekan + Tambah Yuran.</div>';
  }
  /* Jumlah keseluruhan dikira semula serta-merta semasa kadar ditaip */
  function kiraJumlahKump(input) {
    const kotak = input.closest('.kump-yuran');
    if (!kotak) return;
    let jum = 0;
    kotak.querySelectorAll('.kadar-edit').forEach(function (e) { if (e.getAttribute('data-aktif')) jum += Number(e.value) || 0; });
    kotak.querySelectorAll('.jum-kump').forEach(function (e) { e.textContent = RM(jum); });
    input.classList.toggle('berubah', Number(input.value).toFixed(2) !== input.getAttribute('data-asal'));
  }
  function simpanKadar(input) {
    const id = input.getAttribute('data-id'), asal = input.getAttribute('data-asal'), v = Number(input.value);
    if (!isFinite(v) || v < 0 || input.value === '') { input.value = asal; kiraJumlahKump(input); return notif('Kadar tidak sah.', 'ralat'); }
    if (v.toFixed(2) === asal) { input.classList.remove('berubah'); return; }
    const j = st.jenis.find(function (x) { return x.ID_Jenis_Yuran === id; });
    S.sahkan('Tukar kadar ' + (j ? j.Nama_Yuran : id) + ' daripada RM ' + asal + ' kepada RM ' + v.toFixed(2) + '? Bil sedia ada yang menggunakan kadar lama akan dikemas kini, dan perubahan dilihat oleh guru serta ibu bapa.', { tajuk: 'Kemas Kini Kadar Yuran', butang: 'Kemas Kini' }).then(function (ya) {
      if (!ya) { input.value = asal; kiraJumlahKump(input); return; }
      api('kemaskiniKadarYuran', { id: id, kadar: v.toFixed(2) }).then(function (r) {
        notif(r.mesej, r.ok ? 'ok' : 'ralat', 9000);
        if (!r.ok) { input.value = asal; kiraJumlahKump(input); return; }
        if (j) j.Kadar_RM = r.kadar;
        input.setAttribute('data-asal', r.kadar.toFixed(2)); input.value = r.kadar.toFixed(2); kiraJumlahKump(input);
      });
    });
  }
  /* Kad maklumat bank (Admin) di halaman Senarai Yuran: sama seperti yang dilihat ibu bapa */
  function muatKadBank() {
    api('ambilTetapan', {}, true).then(function (r) {
      if (!r.ok) return;
      st.bank = { bank: r.data.BANK_NAMA || '', noAkaun: r.data.BANK_NO_AKAUN || '', namaAkaun: r.data.BANK_NAMA_AKAUN || '' };
      $('kadBankAdmin').innerHTML = htmlKadBank(st.bank, true);
    });
  }
  function htmlKadBank(b, admin) {
    const kosong = '<span class="teks-kecil" style="font-weight:400;">Belum ditetapkan</span>';
    return '<div class="kad-bayar"><div class="kad-bayar-kepala"><span>MAKLUMAT PEMBAYARAN YURAN</span>' +
      (admin ? '<button type="button" class="btn btn-outline btn-sm" data-aksi="bank-edit">Edit</button>' : '') + '</div>' +
      '<table class="jadual-bank"><tbody><tr><th>Bank</th><td>' + (b.bank ? esc(b.bank) : kosong) + '</td></tr>' +
      '<tr><th>No. Akaun</th><td>' + (b.noAkaun ? '<span class="no-akaun">' + esc(b.noAkaun) + '</span><button type="button" class="btn btn-outline btn-sm" data-aksi="salin-akaun" data-no="' + esc(b.noAkaun) + '">Salin</button>' : kosong) + '</td></tr>' +
      '<tr><th>Nama Akaun</th><td>' + (b.namaAkaun ? esc(b.namaAkaun) : kosong) + '</td></tr></tbody></table>' +
      '<div class="kad-bayar-isi"><div><h4>Cara Pembayaran</h4><ol><li>Buat pindahan ke akaun di atas.</li><li>Tekan <b>Bayar Sekarang</b>, tandakan &#9989; item yang dibayar dan muat naik bukti pindahan.</li><li>Resit rasmi dikeluarkan selepas pengesahan pentadbir.</li></ol></div>' +
      '<div><h4>Bayaran Tunai</h4><p class="nota-tunai">Bayaran <b>tunai</b> boleh diserahkan kepada guru kelas atau pentadbir.</p></div></div></div>';
  }
  function bukaBank() {
    const b = st.bank || {};
    $('bkNama').value = b.bank || ''; $('bkNo').value = b.noAkaun || ''; $('bkNamaAkaun').value = b.namaAkaun || '';
    bukaModal('modalBank');
  }
  function simpanBank(e) {
    e.preventDefault();
    api('simpanTetapan', { BANK_NAMA: $('bkNama').value, BANK_NO_AKAUN: $('bkNo').value, BANK_NAMA_AKAUN: $('bkNamaAkaun').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat');
      if (r.ok) { tutupModal('modalBank'); muatKadBank(); }
    });
  }
  function salinTeks(t) {
    const siap = function () { notif('No. akaun ' + t + ' disalin.', 'ok'); };
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(siap, function () { salinLama(t); siap(); });
    salinLama(t); siap();
  }
  function salinLama(t) {
    const x = document.createElement('textarea'); x.value = t; x.setAttribute('readonly', ''); x.style.position = 'fixed'; x.style.opacity = '0';
    document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (e) {} x.remove();
  }
  function cetakSenaraiYuran(kunci) {
    const g = kumpulanJenis().find(function (x) { return x.kunci === kunci; });
    if (!g) return;
    const aktif = g.item.filter(function (j) { return j.Status === 'Aktif'; });
    const jumlah = aktif.reduce(function (a, j) { return a + j.Kadar_RM; }, 0);
    const kelas = st.kelasMaster.filter(function (k) { return g.sasaran === 'SEMUA' || g.sasaran.split(/[,;]/).map(function (x) { return x.trim(); }).indexOf(k.Darjah) > -1; });
    const nama = Array.from(new Set(kelas.map(function (k) { return k.Nama_Kelas; })));
    const h = '<div class="halaman-a4 senarai-yuran"><div class="kepala-rasmi"><img class="rs-logo" src="' + esc(logoSumber()) + '" alt="Logo"><div><div class="jawi-tajuk" lang="ar" dir="rtl">سكولة رندة إسلام السلام</div><div class="rs-sekolah">Sekolah Rendah Islam As-Salam</div><div class="rs-alamat">Kampung Padang Lalang, 14120 Simpang Ampat, Seberang Perai Selatan, Pulau Pinang</div></div></div>' +
      '<h3 class="tajuk-tengah">SENARAI BAYARAN PEMBELAJARAN SESI ' + esc(g.tahun) + '</h3><h4 class="tajuk-tengah garis">' + (g.sasaran === 'SEMUA' ? 'SEMUA DARJAH' : 'TAHUN ' + esc(g.sasaran)) + ' (BARU)</h4>' +
      '<p class="baris-titik"><b>NAMA MURID :</b> <span></span></p><div class="kelas-kotak"><b>NAMA KELAS :</b><div>' + nama.map(function (n) { return '<div><span>' + esc(n) + '</span><i></i></div>'; }).join('') + '</div></div>' +
      '<table class="jadual-hitam"><thead><tr><th>BIL</th><th>PERKARA</th><th>KUANTITI</th><th>BAYARAN</th><th>CATATAN</th></tr></thead><tbody>' +
      aktif.map(function (j, i) { return '<tr><td class="c">' + (i + 1) + '</td><td>' + esc(j.Nama_Yuran) + '</td><td class="c">' + esc(j.Kuantiti || '-') + '</td><td class="c">' + RM(j.Kadar_RM) + '</td><td></td></tr>'; }).join('') +
      '<tr><td></td><td class="kanan"><b>JUMLAH</b></td><td></td><td class="c"><b>' + RM(jumlah) + '</b></td><td></td></tr></tbody></table>' +
      ['JUMLAH YANG DI BAYAR', 'BAKI YANG PERLU DI BAYAR', 'TARIKH AKHIR BAYARAN', 'TANDA TANGAN WARIS', 'NAMA GURU YANG MENERIMA'].map(function (t) { return '<p class="baris-titik"><b>' + t + '</b> <span></span></p>'; }).join('') + '</div>';
    S.cetak(h, 'Senarai Yuran ' + g.tahun);
  }
  function bukaJenis(j, awal) {
    $('tajukModalJenis').textContent = j ? 'Kemaskini Yuran (' + j.ID_Jenis_Yuran + ')' : 'Tambah Yuran';
    $('jnId').value = j ? j.ID_Jenis_Yuran : ''; $('jnNama').value = j ? j.Nama_Yuran : '';
    $('jnTahun').value = j ? j.Tahun : (st.jenisTahun || new Date().getFullYear()); $('jnKekerapan').value = j ? j.Kekerapan : 'Tahunan';
    $('jnKadar').value = j ? j.Kadar_RM : ''; $('jnStatus').value = j ? j.Status : 'Aktif'; $('jnDarjah').value = j ? j.Darjah_Sasaran : 'SEMUA';
    $('jnKuantiti').value = j ? (j.Kuantiti || '') : '';
    bukaModal('modalJenisYuran');
  }
  function salinYuran() {
    const tahun = Array.from(new Set(st.jenis.map(function (j) { return j.Tahun; }))).sort();
    const dari = st.jenisTahun || tahun[tahun.length - 1];
    if (!dari) return notif('Tiada senarai yuran untuk disalin.', 'ralat');
    S.tanya('Salin semua item yuran sesi ' + dari + ' ke tahun:', { tajuk: 'Salin ke Tahun Baharu', label: 'Tahun baharu', nilai: String(Number(dari) + 1), butang: 'Salin' }).then(function (ke) {
      if (!ke) return;
      api('salinJenisYuran', { dari: dari, ke: ke }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 8000); if (r.ok) { st.jenisTahun = String(ke); muatJenis(); } });
    });
  }
  function simpanJenis(e) {
    e.preventDefault();
    api('simpanJenisYuran', { ID_Jenis_Yuran: $('jnId').value, Nama_Yuran: $('jnNama').value, Tahun: $('jnTahun').value, Kekerapan: $('jnKekerapan').value, Kadar_RM: $('jnKadar').value, Kuantiti: $('jnKuantiti').value, Status: $('jnStatus').value, Darjah_Sasaran: $('jnDarjah').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 6000);
      if (r.ok) { tutupModal('modalJenisYuran'); muatJenis(); }
    });
  }

  /* ===================== SENARAI KELAS ===================== */
  function muatKelas() {
    muatKelasMaster().then(function (r) {
      if (!r || !r.ok) return notif((r && r.mesej) || 'Gagal memuat senarai kelas.', 'ralat');
      const darjah = Array.from(new Set(st.kelasMaster.map(function (k) { return k.Darjah; }))).sort();
      $('kandunganKelas').innerHTML = darjah.map(function (d) {
        return '<h4 class="tajuk-darjah">Tahun ' + esc(d) + '</h4><div class="table-responsive"><table><thead><tr><th>Kelas</th><th>Bil. Pelajar Aktif</th><th>Guru Kelas</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>' +
          st.kelasMaster.filter(function (k) { return k.Darjah === d; }).map(function (k) {
            return '<tr><td><b>' + esc(k.Kunci) + '</b></td><td>' + esc(k.Bil) + '</td><td>' + esc(k.Guru || '-') + '</td><td>' + (k.Status === 'Aktif' ? '<span class="badge b-aktif">Aktif</span>' : '<span class="badge b-gantung">Tidak Aktif</span>') + '</td>' +
              '<td><div class="baris-btn"><button type="button" class="btn btn-outline btn-sm" data-aksi="kelas-edit" data-id="' + esc(k.ID_Kelas) + '">Edit</button><button type="button" class="btn btn-bahaya btn-sm" data-aksi="kelas-padam" data-id="' + esc(k.ID_Kelas) + '">Padam</button></div></td></tr>';
          }).join('') + '</tbody></table></div>';
      }).join('') || '<div class="kosong-blok">Belum ada kelas. Tekan + Tambah Kelas.</div>';
    });
  }
  function bukaKelas(k) {
    $('tajukModalKelas').textContent = k ? 'Kemaskini Kelas' : 'Tambah Kelas';
    $('klId').value = k ? k.ID_Kelas : ''; $('klDarjah').value = k ? k.Darjah : ''; $('klNama').value = k ? k.Nama_Kelas : ''; $('klStatus').value = k ? k.Status : 'Aktif';
    bukaModal('modalKelas');
  }
  function simpanKelas(e) {
    e.preventDefault();
    api('simpanKelasMaster', { ID_Kelas: $('klId').value, Darjah: $('klDarjah').value, Nama_Kelas: $('klNama').value, Status: $('klStatus').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 6000); if (r.ok) { tutupModal('modalKelas'); muatKelas(); }
    });
  }
  function padamKelas(id) {
    const k = st.kelasMaster.find(function (x) { return x.ID_Kelas === id; });
    S.sahkan('Padam kelas ' + (k ? k.Kunci : id) + '? Kelas yang mempunyai pelajar tidak boleh dipadam.', { tajuk: 'Padam Kelas', butang: 'Padam', bahaya: true }).then(function (ya) {
      if (!ya) return;
      api('padamKelasMaster', { id: id }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000); if (r.ok) muatKelas(); });
    });
  }

  /* ===================== BIL ===================== */
  function muatBil() {
    if (!$('bilBulan').options.length) { pilihanBulan($('bilBulan'), true); }
    if (!$('bilTahun').value) $('bilTahun').value = new Date().getFullYear();
    api('senaraiJenisYuran', {}, true).then(function (j) {
      if (j.ok) { st.jenis = j.data; const v = $('bilJenis').value; pilihan($('bilJenis'), j.data.map(function (x) { return [x.ID_Jenis_Yuran, x.Nama_Yuran + ' (' + x.Tahun + ')']; }), 'Semua'); $('bilJenis').value = v; }
    });
    api('senaraiBil', { tahun: $('bilTahun').value, bulan: $('bilBulan').value, jenis: $('bilJenis').value, status: $('bilStatus').value, darjah: $('bilDarjah').value, q: $('bilCari').value }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.bil = r.data;
      $('ringkasBil').innerHTML = '<b>' + esc(r.jumlah) + '</b> bil' + (r.jumlah > r.data.length ? ' (dipaparkan ' + r.data.length + ' terkini; sempitkan tapisan)' : '') + ' | Jumlah ' + RM(r.ringkasan.asal) + ' | Dibayar ' + RM(r.ringkasan.dibayar) + ' | <b>Baki ' + RM(r.ringkasan.baki) + '</b>';
      $('tbodyBil').innerHTML = r.data.map(function (b) {
        let t = '';
        if (b.Status_Bil !== 'Dibatalkan' && b.Boleh_Bayar_RM > 0) t += '<button type="button" class="btn btn-primary btn-sm" data-aksi="bil-bayar" data-id="' + esc(b.ID_Bil) + '">Rekod Bayaran</button> ';
        if (b.Status_Bil !== 'Dibatalkan') t += '<button type="button" class="btn btn-outline btn-sm" data-aksi="bil-edit" data-id="' + esc(b.ID_Bil) + '">Betulkan</button> ';
        if (b.Status_Bil === 'Belum Bayar') t += '<button type="button" class="btn btn-outline btn-sm" data-aksi="bil-batal" data-id="' + esc(b.ID_Bil) + '">Batal</button> ';
        t += '<button type="button" class="btn btn-bahaya btn-sm" data-aksi="bil-padam" data-id="' + esc(b.ID_Bil) + '">Padam</button>';
        if (b.Menunggu_RM > 0) t += '<br><span class="teks-kecil">Menunggu pengesahan ' + RM(b.Menunggu_RM) + '</span>';
        return '<tr><td>' + esc(b.ID_Bil) + '</td><td><b>' + esc(b.Nama_Pelajar) + '</b><br><span class="teks-kecil">' + esc(b.Darjah) + ' ' + esc(b.Kelas) + '</span></td><td>' + esc(b.Nama_Yuran) + '</td><td>' + esc(tempoh(b)) + '</td><td>' + RM(b.Jumlah_Asal_RM) + '</td><td>' + RM(b.Jumlah_Dibayar_RM) + '</td><td>' + (b.Baki_Tunggakan_RM > 0 ? '<b>' + RM(b.Baki_Tunggakan_RM) + '</b>' : RM(0)) + '</td><td>' + badgeBil(b.Status_Bil) + '</td><td>' + t + '</td></tr>';
      }).join('') || kosong(9, 'Tiada bil sepadan. Gunakan Jana Bil untuk mencipta bil bagi pelajar.');
    });
  }
  function bukaJanaBil() {
    pilihanBulan($('jbBulan'), false);
    api('senaraiJenisYuran', {}, true).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.jenis = r.data;
      const aktif = r.data.filter(function (j) { return j.Status === 'Aktif'; });
      if (!aktif.length) return notif('Tiada jenis yuran aktif. Sila tambah jenis yuran terlebih dahulu.', 'ralat');
      pilihan($('jbJenis'), aktif.map(function (j) { return [j.ID_Jenis_Yuran, j.Nama_Yuran + ' (' + j.Kekerapan + ', ' + RM(j.Kadar_RM) + ')']; }));
      $('jbBulan').value = new Date().getMonth() + 1;
      tukarJenisBil();
      $('jbPratonton').style.display = 'none'; $('btnJanaBil').disabled = true;
      bukaModal('modalJanaBil');
    });
  }
  function tukarJenisBil() {
    const j = st.jenis.find(function (x) { return x.ID_Jenis_Yuran === $('jbJenis').value; });
    if (!j) return;
    $('jbTahun').value = j.Tahun; $('jbBlokBulan').style.display = j.Kekerapan === 'Bulanan' ? 'block' : 'none';
    $('jbPratonton').style.display = 'none'; $('btnJanaBil').disabled = true;
  }
  function dataJanaBil(pratonton) { return { ID_Jenis_Yuran: $('jbJenis').value, Tahun: $('jbTahun').value, Bulan: $('jbBulan').value, pratonton: pratonton }; }
  function pratontonBil() {
    api('janaBil', dataJanaBil(true)).then(function (r) {
      const k = $('jbPratonton'); k.style.display = 'block';
      if (!r.ok) { k.textContent = r.mesej; $('btnJanaBil').disabled = true; return; }
      k.innerHTML = '<b>' + esc(r.namaYuran) + '</b><br>Pelajar sasaran: ' + esc(r.jumlahSasaran) + '<br>Bil baharu akan dijana: <b>' + esc(r.bilBaharu) + '</b> (jumlah ' + RM(r.jumlahRM) + ')<br>Sudah mempunyai bil ini (dilangkau): ' + esc(r.sudahWujud);
      $('btnJanaBil').disabled = r.bilBaharu === 0;
    });
  }
  function janaBil() {
    $('btnJanaBil').disabled = true;
    api('janaBil', dataJanaBil(false)).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 6000);
      if (r.ok) { tutupModal('modalJanaBil'); muatBil(); }
    });
  }
  /*
   * Rekod bayaran di kaunter (Admin, Guru Bendahari, guru kelas untuk tunai).
   * senarai: bil yang dimuatkan; semua bil pelajar yang sama dengan baki dipaparkan supaya beberapa item boleh dibayar dengan satu resit.
   */
  function bukaRekodBayaran(id, senarai, opsyen) {
    senarai = senarai || st.bil; opsyen = opsyen || {};
    const b = senarai.find(function (x) { return x.ID_Bil === id; });
    if (!b) return;
    const item = senarai.filter(function (x) { return x.ID_Pelajar === b.ID_Pelajar && x.Status_Bil !== 'Dibatalkan' && x.Boleh_Bayar_RM > 0; });
    st.rekod = { item: item, selepas: opsyen.selepas || muatBil };
    $('rbRingkas').innerHTML = '<b>' + esc(b.Nama_Pelajar) + '</b> (' + esc(b.No_Matrik || '') + ') | Tahun ' + esc(b.Darjah) + ' ' + esc(b.Kelas) + '<br>Tandakan item yang dibayar. Satu resit rasmi dikeluarkan bagi semua item.';
    $('rbItem').innerHTML = item.map(function (x) {
      return '<tr><td><input type="checkbox" class="sel-tanda rb-tanda" data-id="' + esc(x.ID_Bil) + '"' + (x.ID_Bil === id ? ' checked' : '') + ' aria-label="Pilih ' + esc(x.Nama_Yuran) + '"></td><td><b>' + esc(x.Nama_Yuran) + '</b><br><span class="teks-kecil">' + esc(tempoh(x)) + ' | ' + esc(x.ID_Bil) + '</span></td><td>' + RM(x.Boleh_Bayar_RM) + '</td>' +
        '<td><input type="number" class="form-control input-rm rb-amaun" min="0.01" step="0.01" max="' + x.Boleh_Bayar_RM.toFixed(2) + '" value="' + x.Boleh_Bayar_RM.toFixed(2) + '" data-id="' + esc(x.ID_Bil) + '"></td></tr>';
    }).join('');
    const kaedah = opsyen.kaedah || ['Tunai', 'Pindahan Bank', 'Perbankan Dalam Talian', 'Cek'];
    $('rbKaedah').innerHTML = kaedah.map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('');
    $('rbKaedah').value = 'Tunai'; $('rbTarikh').value = hariIni(); $('rbCatatan').value = ''; $('rbPembayar').value = b.Nama_Penjaga || '';
    kiraRekod();
    bukaModal('modalRekodBayaran');
  }
  function kiraRekod() {
    let jum = 0, n = 0;
    document.querySelectorAll('.rb-tanda').forEach(function (c) {
      const inp = document.querySelector('.rb-amaun[data-id="' + c.getAttribute('data-id') + '"]');
      inp.disabled = !c.checked; c.closest('tr').classList.toggle('dipilih', c.checked);
      if (c.checked) { jum += Number(inp.value) || 0; n++; }
    });
    $('rbJumlah').textContent = RM(jum) + ' (' + n + ' item)';
    $('btnRekodBayaran').disabled = n === 0;
  }
  function simpanRekodBayaran(e) {
    e.preventDefault();
    const item = [];
    document.querySelectorAll('.rb-tanda:checked').forEach(function (c) {
      item.push({ ID_Bil: c.getAttribute('data-id'), amaun: document.querySelector('.rb-amaun[data-id="' + c.getAttribute('data-id') + '"]').value });
    });
    if (!item.length) return notif('Sila tandakan sekurang-kurangnya satu item.', 'ralat');
    api('rekodBayaran', { item: item, kaedah: $('rbKaedah').value, tarikh: $('rbTarikh').value, catatan: $('rbCatatan').value, pembayar: $('rbPembayar').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 8000);
      if (r.ok) { tutupModal('modalRekodBayaran'); (st.rekod.selepas || muatBil)(); if (r.no) paparResit(r.no); }
    });
  }
  function batalBil(id) {
    S.tanya('Batalkan bil ' + id + '?', { tajuk: 'Batal Bil', label: 'Sebab pembatalan', butang: 'Batalkan Bil', bahaya: true }).then(function (sebab) {
      if (!sebab) return;
      api('batalBil', { ID_Bil: id, sebab: sebab }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat'); if (r.ok) muatBil(); });
    });
  }

  /* Betulkan bil tersalah isi: jumlah sentiasa boleh diubah (tidak kurang daripada bayaran); jenis, tahun dan bulan jika tiada bayaran */
  function editBil(id) {
    const b = st.bil.find(function (x) { return x.ID_Bil === id; });
    if (!b) return;
    const adaBayaran = b.Jumlah_Dibayar_RM > 0 || b.Menunggu_RM > 0;
    $('ebId').value = id;
    $('ebRingkas').innerHTML = '<b>' + esc(b.Nama_Pelajar) + '</b> | Tahun ' + esc(b.Darjah) + ' ' + esc(b.Kelas) + '<br>No. bil ' + esc(id) + ' | Dibayar ' + RM(b.Jumlah_Dibayar_RM) + (b.Menunggu_RM > 0 ? ' | Menunggu ' + RM(b.Menunggu_RM) : '');
    pilihan($('ebJenis'), st.jenis.map(function (j) { return [j.ID_Jenis_Yuran, j.Nama_Yuran + ' (' + j.Tahun + ', ' + j.Kekerapan + ')']; }));
    $('ebJenis').value = b.ID_Jenis_Yuran;
    pilihanBulan($('ebBulan'), false);
    $('ebBulan').value = b.Bulan || 1; $('ebTahun').value = b.Tahun; $('ebAmaun').value = Number(b.Jumlah_Asal_RM).toFixed(2);
    ['ebJenis', 'ebTahun', 'ebBulan'].forEach(function (i) { $(i).disabled = adaBayaran; });
    $('ebBantuan').textContent = adaBayaran ? 'Bil ini sudah mempunyai bayaran: hanya jumlah boleh diubah, dan tidak boleh kurang daripada ' + RM(b.Jumlah_Dibayar_RM + b.Menunggu_RM) + '.' : 'Bil belum mempunyai bayaran: semua maklumat boleh dibetulkan.';
    tukarJenisEdit();
    bukaModal('modalEditBil');
  }
  function tukarJenisEdit() {
    const j = st.jenis.find(function (x) { return x.ID_Jenis_Yuran === $('ebJenis').value; });
    $('ebKotakBulan').style.display = j && j.Kekerapan === 'Bulanan' ? '' : 'none';
  }
  function simpanEditBil(e) {
    e.preventDefault();
    api('kemaskiniBil', { ID_Bil: $('ebId').value, amaun: $('ebAmaun').value, ID_Jenis_Yuran: $('ebJenis').value, Tahun: $('ebTahun').value, Bulan: $('ebBulan').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000);
      if (r.ok) { tutupModal('modalEditBil'); muatBil(); }
    });
  }
  function padamBil(id) {
    S.dialog({ tajuk: 'Padam Bil', mesej: 'Padam bil ' + id + ' secara kekal? Gunakan untuk bil yang tersalah isi. Bil yang mempunyai bayaran disahkan atau menunggu pengesahan tidak boleh dipadam.', butang: 'Padam', bahaya: true }).then(function (r) {
      if (!r.ya) return;
      api('padamBil', { ID_Bil: id }).then(function (res) { notif(res.mesej, res.ok ? 'ok' : 'ralat'); if (res.ok) muatBil(); });
    });
  }
  function padamJenis(id) {
    const j = st.jenis.find(function (x) { return x.ID_Jenis_Yuran === id; });
    S.dialog({ tajuk: 'Padam Jenis Yuran', mesej: 'Padam jenis yuran ' + (j ? j.Nama_Yuran : id) + '? Jenis yuran yang telah digunakan dalam bil tidak boleh dipadam (tukar kepada Tidak Aktif).', butang: 'Padam', bahaya: true }).then(function (r) {
      if (!r.ya) return;
      api('padamJenisYuran', { id: id }).then(function (res) { notif(res.mesej, res.ok ? 'ok' : 'ralat', 7000); if (res.ok) muatJenis(); });
    });
  }

  /* ===================== BAYARAN (ADMIN) ===================== */
  function muatBayaran() {
    api('senaraiBayaran', { status: st.statusBayaran }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.bayaran = r.data;
      if (st.statusBayaran === 'Menunggu Pengesahan') { const l = $('lencBayaran'); if (l) l.textContent = r.jumlah || ''; }
      $('tbodyBayaran').innerHTML = r.data.map(function (p) {
        let t = '';
        if (p.Status_Pengesahan === 'Menunggu Pengesahan') t = '<button type="button" class="btn btn-primary btn-sm" data-aksi="bayar-semak" data-no="' + esc(p.No_Rujukan_Resit) + '">Semak</button>';
        else {
          if (p.Status_Pengesahan === 'Disahkan') t += '<button type="button" class="btn btn-outline btn-sm" data-aksi="resit-buka" data-no="' + esc(p.No_Rujukan_Resit) + '">Resit</button> <button type="button" class="btn btn-bahaya btn-sm" data-aksi="bayar-batal" data-no="' + esc(p.No_Rujukan_Resit) + '">Batal</button> ';
          if (p.Ada_Bukti) t += '<button type="button" class="btn btn-outline btn-sm" data-aksi="bayar-semak" data-no="' + esc(p.No_Rujukan_Resit) + '">Bukti</button>';
        }
        const kump = p.Bil_Kumpulan > 1 ? '<br><span class="teks-kecil">Kumpulan ' + esc(p.ID_Kumpulan) + ': ' + p.Bil_Kumpulan + ' item, ' + RM(p.Jumlah_Kumpulan_RM) + '</span>' : '';
        return '<tr><td><b>' + esc(p.No_Rujukan_Resit) + '</b>' + kump + '</td><td>' + esc(p.Tarikh_Bayar) + '</td><td>' + esc(p.Nama_Pelajar) + '<br><span class="teks-kecil">' + esc(p.Darjah) + ' ' + esc(p.Kelas) + '</span></td><td>' + esc(p.Nama_Yuran) + ' ' + esc(p.Label_Bulan === '-' ? '' : p.Label_Bulan) + ' ' + esc(p.Tahun) + '</td><td>' + esc(p.Pembayar) + '</td><td>' + RM(p.Amaun_Bayar_RM) + '</td><td>' + esc(p.Kaedah_Bayaran) + '</td><td>' + badgeBayar(p.Status_Pengesahan) + '</td><td>' + t + '</td></tr>';
      }).join('') || kosong(9, 'Tiada rekod bayaran bagi tapisan ini.');
    });
  }
  function bukaSemak(no) {
    const p = st.bayaran.find(function (x) { return x.No_Rujukan_Resit === no; });
    if (!p) return;
    st.semak = p;
    $('smRingkas').innerHTML = '<b>' + esc(p.No_Rujukan_Resit) + '</b> | ' + esc(p.Nama_Pelajar) + ' | ' + esc(p.Nama_Yuran) + ' ' + esc(p.Label_Bulan === '-' ? '' : p.Label_Bulan) + ' ' + esc(p.Tahun) + '<br>Amaun <b>' + RM(p.Amaun_Bayar_RM) + '</b> | ' + esc(p.Kaedah_Bayaran) + ' | Tarikh ' + esc(p.Tarikh_Bayar) + ' | Pembayar: ' + esc(p.Pembayar) + (p.Catatan ? '<br>Catatan: ' + esc(p.Catatan) : '');
    const kump = p.Bil_Kumpulan > 1 && p.Status_Pengesahan === 'Menunggu Pengesahan';
    if (kump) {
      const ahli = st.bayaran.filter(function (x) { return x.ID_Kumpulan === p.ID_Kumpulan && x.Status_Pengesahan === p.Status_Pengesahan; });
      $('smRingkas').innerHTML += '<div style="margin-top:8px;"><b>Satu pindahan untuk ' + p.Bil_Kumpulan + ' item (jumlah ' + RM(p.Jumlah_Kumpulan_RM) + '):</b><ul>' +
        ahli.map(function (x) { return '<li>' + esc(x.No_Rujukan_Resit) + ': ' + esc(x.Nama_Pelajar) + ', ' + esc(x.Nama_Yuran) + ' ' + esc(x.Label_Bulan === '-' ? '' : x.Label_Bulan) + ' ' + esc(x.Tahun) + ' (' + RM(x.Amaun_Bayar_RM) + ')</li>'; }).join('') + '</ul></div>';
    }
    $('btnSemLulus').textContent = kump ? 'Sahkan Semua (' + p.Bil_Kumpulan + ' item)' : 'Sahkan Bayaran';
    $('btnSemTolak').textContent = kump ? 'Tolak Semua' : 'Tolak';
    $('smBorang').style.display = p.Status_Pengesahan === 'Menunggu Pengesahan' ? 'block' : 'none';
    $('smCatatan').value = '';
    const b = $('smBukti'); b.textContent = p.Ada_Bukti ? 'Memuatkan bukti bayaran...' : 'Tiada bukti dimuat naik.';
    bukaModal('modalSemakBayaran');
    if (p.Ada_Bukti) api('lihatBukti', { no: no }, true).then(function (r) {
      if (!r.ok || !/^data:image\/(jpeg|png);base64,/.test(r.dataUrl)) { b.textContent = r.mesej || 'Bukti tidak dapat dipaparkan.'; return; }
      b.innerHTML = '';
      const img = document.createElement('img'); img.src = r.dataUrl; img.alt = 'Bukti bayaran';
      img.style.cssText = 'max-width:100%; max-height:55vh; border-radius:8px; border:1px solid var(--sempadan);';
      b.appendChild(img);
    });
  }
  function keputusanBayaran(keputusan) {
    if (!st.semak) return;
    const catatan = $('smCatatan').value;
    if (keputusan === 'tolak' && catatan.trim().length < 3) return notif('Sila nyatakan sebab penolakan.', 'ralat');
    api('semakBayaran', { no: st.semak.No_Rujukan_Resit, keputusan: keputusan, catatan: catatan, kumpulan: st.semak.Bil_Kumpulan > 1 }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 6000);
      if (r.ok) { tutupModal('modalSemakBayaran'); muatBayaran(); }
    });
  }
  function batalBayaran(no) {
    S.tanya('Batalkan bayaran ' + no + '? Baki bil akan dikira semula.', { tajuk: 'Batal Bayaran', label: 'Sebab pembatalan', butang: 'Batalkan Bayaran', bahaya: true }).then(function (sebab) {
      if (!sebab) return;
      api('batalBayaran', { no: no, sebab: sebab }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat'); if (r.ok) muatBayaran(); });
    });
  }

  /* ===================== RESIT (A4) ===================== */
  function tarikhPanjang(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
    return m ? parseInt(m[3], 10) + ' ' + BULAN[parseInt(m[2], 10)] + ' ' + m[1] : String(s || '-');
  }
  function logoSumber() { const i = document.querySelector('.sidebar-logo img'); return (i && i.src) || 'logo.png'; }
  const BARIS_RESIT = [
    ['Yuran Pendaftaran', /PENDAFTARAN/], ['Yuran Bulanan', /BULANAN|PERSEKOLAHAN/], ['Yuran Buku Teks / Aktiviti', /BUKU TEKS|BUKU KERJA|BUKU LATIHAN|AKTIVITI/],
    ['Yuran Kebajikan', /KEBAJIKAN/], ['Yuran Peperiksaan', /PEPERIKSAAN/], ['Yuran Kelas Tambahan', /KELAS TAMBAHAN/],
    ['Buku Laporan Prestasi Murid', /REKOD PRESTASI|LAPORAN PRESTASI|BUKU PRESTASI/], ['Fail Murid', /FAIL/]];
  /* Resit rasmi: gambar templat sekolah (gambar-cetak.js) + maklumat diisi di atas petak. */
  const RS_W = 832, RS_H = 1280;
  function rsPetak(x1, y1, x2, y2) {
    return 'left:' + (x1 / RS_W * 100).toFixed(2) + '%;top:' + (y1 / RS_H * 100).toFixed(2) + '%;width:' + ((x2 - x1) / RS_W * 100).toFixed(2) + '%;height:' + ((y2 - y1) / RS_H * 100).toFixed(2) + '%;';
  }
  function rsIsi(kelas, kotak, teks) { return '<div class="rs-isi ' + kelas + '" style="' + rsPetak(kotak[0], kotak[1], kotak[2], kotak[3]) + '">' + teks + '</div>'; }
  function pecahRM(n) { n = Math.round(Number(n || 0) * 100); return { rm: String(Math.floor(n / 100)), sen: ('0' + (n % 100)).slice(-2) }; }
  function htmlResit(r, gambar) {
    const x = r.resit;
    const banyak = r.item && r.item.length > 1;
    const item = banyak ? r.item : [{ Nama_Yuran: x.Nama_Yuran, Label_Bulan: x.Label_Bulan, Tahun: x.Tahun, Amaun_Bayar_RM: x.Amaun_Bayar_RM, Kuantiti: r.Kuantiti, Kekerapan: r.Kekerapan }];
    /* Petakan setiap item kepada baris bercetak 1-8; item lain ke baris 9-10. */
    const baris = [];
    for (let i = 0; i < 10; i++) baris.push({ amaun: 0, n: 0, bulan: [], tahun: '', nama: [], q: '', bulanan: true, ada: false });
    const lain = [];
    item.forEach(function (it) {
      const nm = String(it.Nama_Yuran || '').toUpperCase();
      let idx = -1;
      for (let i = 0; i < BARIS_RESIT.length; i++) if (BARIS_RESIT[i][1].test(nm)) { idx = i; break; }
      if (idx < 0) { lain.push(it); return; }
      tambahBaris(baris[idx], it, BARIS_RESIT[idx][0]);
    });
    lain.forEach(function (it, k) { tambahBaris(baris[k < 1 ? 8 : 9], it, null); });
    function tambahBaris(b, it, label) {
      b.ada = true; b.n++; b.amaun += Number(it.Amaun_Bayar_RM || 0); b.tahun = it.Tahun || b.tahun;
      if (it.Label_Bulan && it.Label_Bulan !== '-') b.bulan.push(it.Label_Bulan); else b.bulanan = false;
      if (it.Kekerapan !== 'Bulanan') b.bulanan = false;
      const nm = String(it.Nama_Yuran || '');
      if (!label || nm.toUpperCase() !== label.toUpperCase()) if (b.nama.indexOf(nm) < 0) b.nama.push(nm);
      b.q = it.Kuantiti || (it.Kekerapan === 'Bulanan' ? '1 BULAN' : '1');
    }
    let isi = '', jumlah = 0;
    baris.forEach(function (b, i) {
      if (!b.ada) return;
      jumlah += b.amaun;
      const y1 = 572 + 32 * i, y2 = y1 + 32, p = pecahRM(b.amaun);
      const q = b.n === 1 ? b.q : (b.bulanan ? b.n + ' BULAN' : b.n);
      const tempoh = b.bulan.length ? (b.bulan.length > 3 ? b.bulan.length + ' bulan' : b.bulan.join(', ')) + ' ' + b.tahun : '';
      if (i >= 8) {
        const label = i === 9 && lain.length > 2 ? 'Lain-lain (' + (lain.length - 1) + ' item)' : b.nama.join(', ');
        isi += rsIsi('rs-perkara', [150, y1, 455, y2], esc(label) + (tempoh ? ' <small>(' + esc(tempoh) + ')</small>' : ''));
      } else {
        if (tempoh) isi += rsIsi('rs-nota', [330, y1, 455, y2], esc(tempoh));
      }
      isi += rsIsi('rs-nombor', [458, y1, 571, y2], esc(q)) + rsIsi('rs-nombor kanan', [573, y1, 667, y2], p.rm) + rsIsi('rs-nombor', [669, y1, 763, y2], p.sen);
    });
    if (!banyak && Number(x.Amaun_Bayar_RM)) jumlah = Number(x.Amaun_Bayar_RM);
    const pj = pecahRM(jumlah), tunai = /tunai/i.test(x.Kaedah_Bayaran);
    const baki = Number(r.Baki_Tunggakan_RM || 0);
    const penerima = x.Diterima_Oleh || r.Pengesah || '';
    isi += rsIsi('rs-medan', [292, 372, 565, 404], esc(tarikhPanjang(x.Tarikh_Bayar))) +
      rsIsi('rs-no', [648, 362, 808, 400], esc(x.No_Rujukan_Resit)) +
      rsIsi('rs-medan', [292, 410, 760, 441], esc(x.Pembayar)) +
      rsIsi('rs-medan', [292, 447, 760, 478], esc(x.Nama_Pelajar)) +
      rsIsi('rs-medan', [292, 484, 760, 516], 'TAHUN ' + esc(x.Darjah) + ' ' + esc(x.Kelas)) +
      rsIsi('rs-nombor kanan tebal', [573, 892, 667, 923], pj.rm) + rsIsi('rs-nombor tebal', [669, 892, 763, 923], pj.sen) +
      rsIsi('rs-tanda', tunai ? [97, 983, 123, 1009] : [240, 983, 266, 1009], '&#10003;') +
      rsIsi('rs-baki', [468, 976, 745, 1002], baki > 0.004 ? baki.toFixed(2) : '0.00') +
      (penerima ? rsIsi('rs-penerima', [250, 1100, 580, 1131], esc(penerima)) : '');
    return '<div class="halaman-a4 resit-rasmi resit-gambar"><div class="resit-bingkai"><img class="resit-latar" src="' + gambar.resit.src + '" alt="Resit Rasmi Sekolah">' + isi + '</div></div>';
  }
  function paparResit(no) {
    const gambar = S.muatGambarCetak ? S.muatGambarCetak().catch(function () { return null; }) : Promise.resolve(null);
    Promise.all([api('dataResit', { no: no }), gambar]).then(function (h) {
      const r = h[0];
      if (!r.ok) return notif(r.mesej, 'ralat');
      if (!h[1]) return notif('Templat resit tidak dijumpai. Pastikan fail gambar-cetak.js dimuat naik ke GitHub (folder yang sama dengan index.html).', 'ralat', 10000);
      S.cetak(htmlResit(r, h[1]), 'Resit ' + no);
    });
  }

  /* ===================== LAPORAN ===================== */
  function jadualRingkas(tajuk, senarai) {
    return '<h4 style="margin:16px 0 8px;">' + esc(tajuk) + '</h4><div class="table-responsive"><table><thead><tr><th>Kumpulan</th><th>Bil</th><th>Jumlah</th><th>Dibayar</th><th>Baki</th></tr></thead><tbody>' +
      (senarai.map(function (x) { return '<tr><td>' + esc(x.Kumpulan) + '</td><td>' + esc(x.bil) + '</td><td>' + RM(x.asal) + '</td><td>' + RM(x.dibayar) + '</td><td>' + RM(x.baki) + '</td></tr>'; }).join('') || kosong(5, 'Tiada data.')) + '</tbody></table></div>';
  }
  function muatLaporan() {
    if (!$('lapTahun').value) $('lapTahun').value = new Date().getFullYear();
    api('laporanYuran', { tahun: $('lapTahun').value }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.laporan = r;
      const k = r.keseluruhan, peratus = k.asal > 0 ? (k.dibayar / k.asal * 100).toFixed(1) : '0.0';
      $('kandunganLaporan').innerHTML = '<div class="stats-grid">' +
        '<div class="stat-card"><h4>Jumlah Bil</h4><div class="val">' + esc(k.bil) + '</div></div>' +
        '<div class="stat-card"><h4>Jumlah Dibilkan</h4><div class="val">' + RM(k.asal) + '</div></div>' +
        '<div class="stat-card"><h4>Jumlah Dikutip</h4><div class="val">' + RM(k.dibayar) + '</div></div>' +
        '<div class="stat-card"><h4>Tunggakan</h4><div class="val amaran">' + RM(k.baki) + '</div></div>' +
        '<div class="stat-card"><h4>Kadar Kutipan</h4><div class="val">' + peratus + '%</div></div></div>' +
        jadualRingkas('Mengikut Darjah', r.perDarjah) + jadualRingkas('Mengikut Jenis Yuran', r.perJenis) +
        '<h4 style="margin:16px 0 8px;">Senarai Tunggakan (' + esc(r.jumlahTunggakan) + ' pelajar)</h4><div class="table-responsive"><table><thead><tr><th>Pelajar</th><th>No. Matrik</th><th>Darjah / Kelas</th><th>Penjaga</th><th>Telefon</th><th>Bil Tertunggak</th><th>Jumlah Baki</th></tr></thead><tbody>' +
        (r.tunggakan.map(function (t) { return '<tr><td><b>' + esc(t.Nama_Pelajar) + '</b></td><td>' + esc(t.No_Matrik) + '</td><td>' + esc(t.Kelas) + '</td><td>' + esc(t.Nama_Penjaga) + '</td><td>' + esc(t.No_Tel_Penjaga) + '</td><td>' + esc(t.bilTertunggak) + '</td><td><b>' + RM(t.jumlahBaki) + '</b></td></tr>'; }).join('') || kosong(7, 'Tiada tunggakan.')) + '</tbody></table></div>';
    });
  }
  function selCsv(v) {
    let s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;     // elak suntikan formula dalam Excel/Sheets
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function eksportTunggakan() {
    if (!st.laporan) return notif('Sila jana laporan terlebih dahulu.', 'ralat');
    const baris = [['Nama Pelajar', 'No. Matrik', 'Darjah / Kelas', 'Penjaga', 'Telefon', 'Bil Tertunggak', 'Jumlah Baki (RM)']].concat(
      st.laporan.tunggakan.map(function (t) { return [t.Nama_Pelajar, t.No_Matrik, t.Kelas, t.Nama_Penjaga, t.No_Tel_Penjaga, t.bilTertunggak, t.jumlahBaki.toFixed(2)]; }));
    const csv = '\uFEFF' + baris.map(function (b) { return b.map(selCsv).join(','); }).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'tunggakan-yuran-' + hariIni() + '.csv'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ===================== IBU BAPA ===================== */
  function muatYuranSaya() {
    api('yuranSaya').then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.yuranSaya = r; st.tanda = {};
      const k = $('kandunganYuranSaya');
      if (!r.bilanganAnak) { k.innerHTML = '<div class="card"><div class="kotak-nota"><div class="kt-tajuk">Makluman</div>Tiada anak dipautkan kepada akaun anda. Sila hubungi pejabat sekolah.</div></div>'; return; }
      const bank = r.bank || {};
      if (!bank.noAkaun && bank.lama && !/^Sila kemaskini/i.test(bank.lama)) bank.bank = bank.lama;
      const semua = r.bil.concat(r.itemBaru || []);
      const tahun = Array.from(new Set(semua.map(function (b) { return String(b.Tahun); }))).sort().reverse();
      let baki = 0; r.bil.forEach(function (b) { baki += b.Baki_Tunggakan_RM; });
      k.innerHTML = htmlKadBank(bank, false) +
        '<div class="card"><div class="card-header"><h3>Bil Yuran Anak</h3><span class="teks-kecil">Jumlah tunggakan: <b>' + RM(baki) + '</b></span></div>' +
        '<div class="bar-tapis"><select id="ysTahun" class="form-control" aria-label="Tahun"><option value="">Semua tahun</option>' + tahun.map(function (t) { return '<option' + (String(r.tahunSemasa) === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
        (r.anak.length > 1 ? '<select id="ysAnak" class="form-control" aria-label="Anak"><option value="">Semua anak</option>' + r.anak.map(function (a) { return '<option value="' + esc(a.ID_Pelajar) + '">' + esc(a.Nama_Pelajar) + '</option>'; }).join('') + '</select>' : '') +
        '<select id="ysStatus" class="form-control" aria-label="Status"><option value="">Semua status</option><option>Belum Bayar</option><option>Separa</option><option>Selesai</option></select>' +
        '<button type="button" class="btn btn-outline btn-sm" data-aksi="ys-tapis">Tapis</button><button type="button" class="btn btn-outline btn-sm" data-aksi="ys-csv">CSV</button></div>' +
        '<div class="table-responsive"><table><thead><tr><th style="width:40px;">&#9989;</th><th>Pelajar</th><th>Item Yuran</th><th>Tempoh</th><th>Jumlah</th><th>Dibayar</th><th>Baki</th><th>Status</th></tr></thead><tbody id="tbodyYuranSaya"></tbody></table></div>' +
        '<div class="bar-jumlah"><span>Item ditanda: <b id="ysBil">0</b> | Jumlah: <b id="ysJumlah">RM 0.00</b></span><button type="button" class="btn" id="btnBayarSekarang" data-aksi="ys-bayar" disabled>Bayar Sekarang</button></div></div>' +
        '<div class="card"><div class="card-header"><h3>Sejarah Bayaran dan Resit</h3></div><div class="table-responsive"><table><thead><tr><th>No. Rujukan</th><th>Tarikh</th><th>Pelajar</th><th>Item Yuran</th><th>Amaun</th><th>Kaedah</th><th>Status</th><th></th></tr></thead><tbody>' +
        (r.bayaran.map(function (p) {
          return '<tr><td>' + esc(p.No_Rujukan_Resit) + '</td><td>' + esc(p.Tarikh_Bayar) + '</td><td>' + esc(p.Nama_Pelajar) + '</td><td>' + esc(p.Nama_Yuran) + ' ' + esc(p.Label_Bulan === '-' ? '' : p.Label_Bulan) + ' ' + esc(p.Tahun) + '</td><td>' + RM(p.Amaun_Bayar_RM) + '</td><td>' + esc(p.Kaedah_Bayaran) + (p.Di_Kaunter ? '<br><span class="teks-kecil">Diterima: ' + esc(p.Diterima_Oleh) + '</span>' : '') + '</td><td>' + badgeBayar(p.Status_Pengesahan) + (p.Status_Pengesahan === 'Ditolak' && p.Catatan ? '<br><span class="teks-kecil">' + esc(p.Catatan) + '</span>' : '') + '</td><td>' +
            (p.Status_Pengesahan === 'Disahkan' ? '<button type="button" class="btn btn-outline btn-sm" data-aksi="resit-buka" data-no="' + esc(p.No_Rujukan_Resit) + '">Resit</button>' : '') + '</td></tr>';
        }).join('') || kosong(8, 'Belum ada bayaran.')) + '</tbody></table></div></div>';
      paparYuranSaya();
    });
  }
  function senaraiYuranSaya() {
    const r = st.yuranSaya; if (!r) return [];
    const th = $('ysTahun') ? $('ysTahun').value : '', an = $('ysAnak') ? $('ysAnak').value : '', stt = $('ysStatus') ? $('ysStatus').value : '';
    return r.bil.concat(r.itemBaru || []).filter(function (b) {
      return (!th || String(b.Tahun) === th) && (!an || b.ID_Pelajar === an) && (!stt || b.Status_Bil === stt);
    });
  }
  function paparYuranSaya() {
    const senarai = senaraiYuranSaya();
    $('tbodyYuranSaya').innerHTML = senarai.map(function (b) {
      const boleh = b.Boleh_Bayar_RM > 0, k = b.Kunci;
      return '<tr class="' + (st.tanda[k] ? 'dipilih' : '') + '"><td>' + (boleh ? '<input type="checkbox" class="sel-tanda ys-tanda" data-k="' + esc(k) + '"' + (st.tanda[k] ? ' checked' : '') + ' aria-label="Tanda ' + esc(b.Nama_Yuran) + '">' : (b.Status_Bil === 'Selesai' ? '&#10004;' : '')) + '</td>' +
        '<td>' + esc(b.Nama_Pelajar) + '<br><span class="teks-kecil">Tahun ' + esc(b.Darjah) + ' ' + esc(b.Kelas) + '</span></td><td><b>' + esc(b.Nama_Yuran) + '</b>' + (b.Baru ? '<span class="label-baru">Yuran ' + esc(b.Tahun) + ' (Tahun ' + esc(b.Darjah) + ')</span>' : '') + '</td><td>' + esc(tempoh(b)) + '</td><td>' + RM(b.Jumlah_Asal_RM) + '</td><td>' + RM(b.Jumlah_Dibayar_RM) + '</td>' +
        '<td>' + (b.Baki_Tunggakan_RM > 0 ? '<b>' + RM(b.Baki_Tunggakan_RM) + '</b>' : RM(0)) + (b.Baki_Tunggakan_RM > 0 && !boleh ? '<br><span class="teks-kecil">Menunggu pengesahan</span>' : '') + '</td><td>' + badgeBil(b.Status_Bil) + '</td></tr>';
    }).join('') || kosong(8, 'Tiada bil bagi tapisan ini.');
    kiraTanda();
  }
  function itemDitanda() {
    const r = st.yuranSaya;
    return r.bil.concat(r.itemBaru || []).filter(function (b) { return st.tanda[b.Kunci]; });
  }
  function kiraTanda() {
    const item = itemDitanda();
    const jum = item.reduce(function (a, b) { return a + b.Boleh_Bayar_RM; }, 0);
    $('ysBil').textContent = item.length; $('ysJumlah').textContent = RM(jum);
    $('btnBayarSekarang').disabled = !item.length;
  }
  function eksportYuranSaya() {
    const baris = [['Pelajar', 'Darjah', 'Item Yuran', 'Tempoh', 'Jumlah (RM)', 'Dibayar (RM)', 'Baki (RM)', 'Status']].concat(senaraiYuranSaya().map(function (b) {
      return [b.Nama_Pelajar, b.Darjah + ' ' + b.Kelas, b.Nama_Yuran, tempoh(b), b.Jumlah_Asal_RM.toFixed(2), b.Jumlah_Dibayar_RM.toFixed(2), b.Baki_Tunggakan_RM.toFixed(2), b.Status_Bil];
    }));
    muatTurunCsv(baris, 'yuran-anak-' + hariIni() + '.csv');
  }
  function muatTurunCsv(baris, nama) {
    const csv = '\uFEFF' + baris.map(function (b) { return b.map(selCsv).join(','); }).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = nama; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  let buktiData = '';
  function bukaBayar() {
    const item = itemDitanda();
    if (!item.length) return notif('Sila tandakan item yang hendak dibayar.', 'ralat');
    if (item.length > (st.yuranSaya.hadItem || 20)) return notif('Maksimum ' + (st.yuranSaya.hadItem || 20) + ' item bagi satu bayaran.', 'ralat');
    buktiData = ''; $('byBukti').value = ''; $('byPratonton').style.display = 'none';
    const b = st.yuranSaya.bank || {};
    $('byRingkas').innerHTML = b.noAkaun ? 'Pindahan ke <b>' + esc(b.bank) + '</b> | No. Akaun <b>' + esc(b.noAkaun) + '</b> | ' + esc(b.namaAkaun) : 'Sila semak maklumat akaun bank sekolah sebelum membuat pindahan.';
    $('byItem').innerHTML = item.map(function (x) {
      return '<tr><td>' + esc(x.Nama_Pelajar) + '</td><td>' + esc(x.Nama_Yuran) + '</td><td>' + esc(tempoh(x)) + '</td><td style="text-align:right;"><input type="number" class="form-control input-rm by-amaun" min="0.01" step="0.01" max="' + x.Boleh_Bayar_RM.toFixed(2) + '" value="' + x.Boleh_Bayar_RM.toFixed(2) + '" data-k="' + esc(x.Kunci) + '" aria-label="Amaun ' + esc(x.Nama_Yuran) + '"></td></tr>';
    }).join('');
    kiraBayar();
    $('byTarikh').value = hariIni(); $('byKaedah').value = 'Pindahan Bank'; $('byRujukan').value = '';
    bukaModal('modalBayar');
  }
  function kiraBayar() {
    let jum = 0; document.querySelectorAll('.by-amaun').forEach(function (i) { jum += Number(i.value) || 0; });
    $('byJumlah').textContent = RM(jum);
  }
  function mampatkanGambar(fail) {
    return new Promise(function (resolve, reject) {
      if (!/^image\/(jpeg|png)$/.test(fail.type)) return reject(new Error('Sila pilih gambar JPEG atau PNG.'));
      const url = URL.createObjectURL(fail), img = new Image();
      img.onload = function () {
        const maks = 1280, skala = Math.min(1, maks / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * skala); c.height = Math.round(img.height * skala);
        const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        let q = 0.82, d = c.toDataURL('image/jpeg', q);
        while (d.length * 0.75 > 1300000 && q > 0.35) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
        resolve(d);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Gambar tidak dapat dibaca.')); };
      img.src = url;
    });
  }
  function pilihBukti() {
    const f = $('byBukti').files[0];
    if (!f) { buktiData = ''; $('byPratonton').style.display = 'none'; return; }
    mampatkanGambar(f).then(function (d) { buktiData = d; $('byPratonton').src = d; $('byPratonton').style.display = 'block'; })
      .catch(function (e) { buktiData = ''; $('byBukti').value = ''; $('byPratonton').style.display = 'none'; notif(e.message, 'ralat'); });
  }
  function hantarBayar(e) {
    e.preventDefault();
    if (!buktiData) return notif('Sila muat naik bukti bayaran.', 'ralat');
    const item = [];
    document.querySelectorAll('.by-amaun').forEach(function (i) { item.push({ Kunci: i.getAttribute('data-k'), amaun: i.value }); });
    api('hantarBayaran', { item: item, kaedah: $('byKaedah').value, tarikh: $('byTarikh').value, rujukan: $('byRujukan').value, bukti: buktiData }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 8000);
      if (r.ok) { tutupModal('modalBayar'); muatYuranSaya(); }
    });
  }

  /* ===================== PENDAFTARAN KE DALAM SISTEM ===================== */
  S.muatPelajar = muatPelajar;
  S.halaman.Pelajar = muatPelajar; S.halaman.JenisYuran = function () { muatKelasMaster(); muatJenis(); muatKadBank(); }; S.halaman.Kelas = muatKelas; S.halaman.Bil = muatBil; S.halaman.Bayaran = muatBayaran;
  S.halaman.LaporanYuran = muatLaporan; S.halaman.YuranSaya = muatYuranSaya;
  Object.assign(S.aksi, {
    'pelajar-baharu': function () { bukaPelajar(null); },
    'pelajar-edit': function (el) { bukaPelajar(st.pelajar.find(function (p) { return p.ID_Pelajar === el.getAttribute('data-id'); })); },
    'tapis-pelajar': function (el) { st.tapisPelajar = el.getAttribute('data-tapis'); document.querySelectorAll('#subTabPelajar button').forEach(function (b) { b.classList.toggle('aktif', b === el); }); paparPelajar(); },
    'pelajar-padam': function (el) { padamPelajar([el.getAttribute('data-id')]); },
    'pelajar-padam-pilih': function () { padamPelajar(Array.from(document.querySelectorAll('.pilih-pelajar:checked')).map(function (e) { return e.getAttribute('data-id'); })); },
    'jenis-baharu': function () { bukaJenis(null); }, 'jenis-salin': salinYuran, 'jenis-cetak': function (el) { cetakSenaraiYuran(el.getAttribute('data-k')); },
    'kelas-baharu': function () { bukaKelas(null); }, 'kelas-edit': function (el) { bukaKelas(st.kelasMaster.find(function (k) { return k.ID_Kelas === el.getAttribute('data-id'); })); },
    'kelas-padam': function (el) { padamKelas(el.getAttribute('data-id')); },
    'jenis-padam': function (el) { padamJenis(el.getAttribute('data-id')); },
    'bil-edit': function (el) { editBil(el.getAttribute('data-id')); }, 'bil-padam': function (el) { padamBil(el.getAttribute('data-id')); },
    'jenis-edit': function (el) { bukaJenis(st.jenis.find(function (j) { return j.ID_Jenis_Yuran === el.getAttribute('data-id'); })); },
    'jana-bil-buka': bukaJanaBil, 'jana-bil-pratonton': pratontonBil, 'jana-bil-hantar': janaBil,
    'muat-bil': muatBil,
    'bil-bayar': function (el) { bukaRekodBayaran(el.getAttribute('data-id')); },
    'bil-batal': function (el) { batalBil(el.getAttribute('data-id')); },
    'muat-bayaran': muatBayaran,
    'tapis-bayaran': function (el) { st.statusBayaran = el.getAttribute('data-status'); document.querySelectorAll('#subTabBayaran button').forEach(function (b) { b.classList.toggle('aktif', b === el); }); muatBayaran(); },
    'bayar-semak': function (el) { bukaSemak(el.getAttribute('data-no')); },
    'bayar-batal': function (el) { batalBayaran(el.getAttribute('data-no')); },
    'sem-lulus': function () { keputusanBayaran('lulus'); }, 'sem-tolak': function () { keputusanBayaran('tolak'); },
    'resit-buka': function (el) { paparResit(el.getAttribute('data-no')); },
    'muat-laporan': muatLaporan, 'eksport-tunggakan': eksportTunggakan,
    'ys-bayar': bukaBayar, 'ys-tapis': paparYuranSaya, 'ys-csv': eksportYuranSaya,
    'salin-akaun': function (el) { salinTeks(el.getAttribute('data-no')); },
    'bank-edit': bukaBank
  });
  // Dikongsi dengan kewangan.js (halaman Kutipan Yuran)
  S.yuran = { bukaRekodBayaran: bukaRekodBayaran, paparResit: paparResit, RM: RM, tempoh: tempoh, badgeBil: badgeBil, muatTurunCsv: muatTurunCsv, hariIni: hariIni, pilihanBulan: pilihanBulan };

  $('borangPelajar').addEventListener('submit', simpanPelajar);
  $('borangJenis').addEventListener('submit', simpanJenis);
  $('borangKelas').addEventListener('submit', simpanKelas);
  $('plKelasPilih').addEventListener('change', selaraskanKelas);
  $('tapisTahunJenis').addEventListener('change', function () { st.jenisTahun = this.value; paparJenis(); });
  $('borangRekodBayaran').addEventListener('submit', simpanRekodBayaran);
  $('borangBayar').addEventListener('submit', hantarBayar);
  $('borangEditBil').addEventListener('submit', simpanEditBil);
  $('ebJenis').addEventListener('change', tukarJenisEdit);
  $('borangBank').addEventListener('submit', simpanBank);
  $('kandunganJenis').addEventListener('input', function (e) { if (e.target.classList.contains('kadar-edit')) kiraJumlahKump(e.target); });
  $('kandunganJenis').addEventListener('change', function (e) { if (e.target.classList.contains('kadar-edit')) simpanKadar(e.target); });
  $('kandunganJenis').addEventListener('keydown', function (e) { if (e.target.classList.contains('kadar-edit') && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
  $('borangRekodBayaran').addEventListener('change', function (e) { if (e.target.classList.contains('rb-tanda')) kiraRekod(); });
  $('borangRekodBayaran').addEventListener('input', function (e) { if (e.target.classList.contains('rb-amaun')) kiraRekod(); });
  $('borangBayar').addEventListener('input', function (e) { if (e.target.classList.contains('by-amaun')) kiraBayar(); });
  $('kandunganYuranSaya').addEventListener('change', function (e) {
    if (e.target.classList.contains('ys-tanda')) { const k = e.target.getAttribute('data-k'); if (e.target.checked) st.tanda[k] = true; else delete st.tanda[k]; e.target.closest('tr').classList.toggle('dipilih', e.target.checked); kiraTanda(); }
    else if (e.target.id === 'ysTahun' || e.target.id === 'ysStatus' || e.target.id === 'ysAnak') paparYuranSaya();
  });
  $('jbJenis').addEventListener('change', tukarJenisBil);
  $('jbBulan').addEventListener('change', function () { $('btnJanaBil').disabled = true; $('jbPratonton').style.display = 'none'; });
  $('byBukti').addEventListener('change', pilihBukti);
  $('carianPelajar').addEventListener('input', paparPelajar);
  $('pilihSemuaPelajar').addEventListener('change', function () { const v = this.checked; document.querySelectorAll('.pilih-pelajar').forEach(function (e) { e.checked = v; }); });
  $('tapisDarjahPelajar').addEventListener('change', paparPelajar);
  $('bilCari').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); muatBil(); } });
  ['plNama', 'plMatrik', 'plPenjaga', 'plBapa', 'plIbu', 'plAlamat', 'jnNama', 'jnDarjah', 'jnKuantiti', 'klNama', 'bilDarjah', 'byRujukan', 'rbPembayar', 'bkNama', 'bkNamaAkaun'].forEach(function (id) {
    $(id).addEventListener('input', function () { const s = this.selectionStart; this.value = this.value.toUpperCase(); try { this.setSelectionRange(s, s); } catch (x) {} });
  });
  ['plTel', 'plMyKid'].forEach(function (id) { $(id).addEventListener('input', function () { this.value = digit(this.value); }); });
  ['modalPelajar', 'modalImportPelajar', 'modalJenisYuran', 'modalJanaBil', 'modalRekodBayaran', 'modalBayar', 'modalSemakBayaran', 'modalCetak', 'modalKelas', 'modalEditBil', 'modalBank'].forEach(function (id) {
    $(id).addEventListener('click', function (e) { if (e.target === $(id)) tutupModal(id); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') ['modalPelajar', 'modalImportPelajar', 'modalJenisYuran', 'modalJanaBil', 'modalRekodBayaran', 'modalBayar', 'modalSemakBayaran', 'modalCetak', 'modalKelas', 'modalEditBil', 'modalBank'].forEach(tutupModal);
  });
})();
