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
      return '<div class="kump-yuran"><div class="kump-kepala"><div><h4>' + esc(tajukKumpulan(g)) + '</h4><span class="teks-kecil">' + g.item.length + ' item | Jumlah aktif <b>' + RM(jumlah) + '</b></span></div>' +
        '<div class="baris-btn"><button type="button" class="btn btn-outline btn-sm" data-aksi="jenis-cetak" data-k="' + esc(g.kunci) + '">Cetak Senarai</button></div></div>' +
        '<div class="table-responsive"><table><thead><tr><th>Bil</th><th>Perkara</th><th>Kuantiti</th><th>Kekerapan</th><th>Kadar</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>' +
        g.item.map(function (j, i) {
          return '<tr><td>' + (i + 1) + '</td><td><b>' + esc(j.Nama_Yuran) + '</b><br><span class="teks-kecil">' + esc(j.ID_Jenis_Yuran) + '</span></td><td>' + esc(j.Kuantiti || '-') + '</td><td>' + esc(j.Kekerapan) + '</td><td><b>' + RM(j.Kadar_RM) + '</b></td><td>' + (j.Status === 'Aktif' ? '<span class="badge b-aktif">Aktif</span>' : '<span class="badge b-gantung">Tidak Aktif</span>') + '</td>' +
            '<td><div class="baris-btn"><button type="button" class="btn btn-outline btn-sm" data-aksi="jenis-edit" data-id="' + esc(j.ID_Jenis_Yuran) + '">Edit</button><button type="button" class="btn btn-bahaya btn-sm" data-aksi="jenis-padam" data-id="' + esc(j.ID_Jenis_Yuran) + '">Padam</button></div></td></tr>';
        }).join('') + '<tr class="baris-jumlah"><td></td><td colspan="3">JUMLAH</td><td colspan="3">' + RM(jumlah) + '</td></tr></tbody></table></div></div>';
    }).join('') || '<div class="kosong-blok">Belum ada senarai yuran. Tekan + Tambah Yuran.</div>';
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
        if (b.Status_Bil !== 'Dibatalkan' && b.Baki_Tunggakan_RM > 0) t += '<button type="button" class="btn btn-primary btn-sm" data-aksi="bil-bayar" data-id="' + esc(b.ID_Bil) + '">Rekod Bayaran</button> ';
        if (b.Status_Bil === 'Belum Bayar') t += '<button type="button" class="btn btn-outline btn-sm" data-aksi="bil-edit" data-id="' + esc(b.ID_Bil) + '">Edit</button> <button type="button" class="btn btn-outline btn-sm" data-aksi="bil-batal" data-id="' + esc(b.ID_Bil) + '">Batal</button> ';
        if (b.Status_Bil === 'Belum Bayar' || b.Status_Bil === 'Dibatalkan') t += '<button type="button" class="btn btn-bahaya btn-sm" data-aksi="bil-padam" data-id="' + esc(b.ID_Bil) + '">Padam</button>';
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
  function bukaRekodBayaran(id) {
    const b = st.bil.find(function (x) { return x.ID_Bil === id; });
    if (!b) return;
    $('rbBil').value = b.ID_Bil;
    $('rbRingkas').innerHTML = '<b>' + esc(b.Nama_Pelajar) + '</b> | ' + esc(b.Nama_Yuran) + ' ' + esc(tempoh(b)) + '<br>No. bil ' + esc(b.ID_Bil) + ' | Baki ' + RM(b.Baki_Tunggakan_RM);
    $('rbAmaun').value = b.Baki_Tunggakan_RM.toFixed(2); $('rbKaedah').value = 'Tunai'; $('rbTarikh').value = hariIni(); $('rbCatatan').value = '';
    bukaModal('modalRekodBayaran');
  }
  function simpanRekodBayaran(e) {
    e.preventDefault();
    api('rekodBayaran', { ID_Bil: $('rbBil').value, amaun: $('rbAmaun').value, kaedah: $('rbKaedah').value, tarikh: $('rbTarikh').value, catatan: $('rbCatatan').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000);
      if (r.ok) { tutupModal('modalRekodBayaran'); muatBil(); if (r.no) paparResit(r.no); }
    });
  }
  function batalBil(id) {
    S.tanya('Batalkan bil ' + id + '?', { tajuk: 'Batal Bil', label: 'Sebab pembatalan', butang: 'Batalkan Bil', bahaya: true }).then(function (sebab) {
      if (!sebab) return;
      api('batalBil', { ID_Bil: id, sebab: sebab }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat'); if (r.ok) muatBil(); });
    });
  }

  function editBil(id) {
    const b = st.bil.find(function (x) { return x.ID_Bil === id; });
    if (!b) return;
    S.tanya('Jumlah baharu bagi bil ' + id + ' (' + b.Nama_Pelajar + ', ' + b.Nama_Yuran + '), dalam RM:', { tajuk: 'Edit Bil', label: 'Jumlah (RM)', nilai: Number(b.Jumlah_Asal_RM).toFixed(2), butang: 'Simpan' }).then(function (v) {
      if (!v) return;
      api('kemaskiniBil', { ID_Bil: id, amaun: v.replace(',', '.') }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat'); if (r.ok) muatBil(); });
    });
  }
  function padamBil(id) {
    S.dialog({ tajuk: 'Padam Bil', mesej: 'Padam bil ' + id + ' secara kekal? Tindakan ini tidak boleh dibatalkan. Bil yang mempunyai bayaran tidak boleh dipadam.', butang: 'Padam', bahaya: true }).then(function (r) {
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
        return '<tr><td><b>' + esc(p.No_Rujukan_Resit) + '</b></td><td>' + esc(p.Tarikh_Bayar) + '</td><td>' + esc(p.Nama_Pelajar) + '<br><span class="teks-kecil">' + esc(p.Darjah) + ' ' + esc(p.Kelas) + '</span></td><td>' + esc(p.Nama_Yuran) + ' ' + esc(p.Label_Bulan === '-' ? '' : p.Label_Bulan) + ' ' + esc(p.Tahun) + '</td><td>' + esc(p.Pembayar) + '</td><td>' + RM(p.Amaun_Bayar_RM) + '</td><td>' + esc(p.Kaedah_Bayaran) + '</td><td>' + badgeBayar(p.Status_Pengesahan) + '</td><td>' + t + '</td></tr>';
      }).join('') || kosong(9, 'Tiada rekod bayaran bagi tapisan ini.');
    });
  }
  function bukaSemak(no) {
    const p = st.bayaran.find(function (x) { return x.No_Rujukan_Resit === no; });
    if (!p) return;
    st.semak = p;
    $('smRingkas').innerHTML = '<b>' + esc(p.No_Rujukan_Resit) + '</b> | ' + esc(p.Nama_Pelajar) + ' | ' + esc(p.Nama_Yuran) + ' ' + esc(p.Label_Bulan === '-' ? '' : p.Label_Bulan) + ' ' + esc(p.Tahun) + '<br>Amaun <b>' + RM(p.Amaun_Bayar_RM) + '</b> | ' + esc(p.Kaedah_Bayaran) + ' | Tarikh ' + esc(p.Tarikh_Bayar) + ' | Pembayar: ' + esc(p.Pembayar) + (p.Catatan ? '<br>Catatan: ' + esc(p.Catatan) : '');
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
    api('semakBayaran', { no: st.semak.No_Rujukan_Resit, keputusan: keputusan, catatan: catatan }).then(function (r) {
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
  function htmlResit(r) {
    const x = r.resit, nama = String(x.Nama_Yuran || '').toUpperCase();
    let idx = -1;
    for (let i = 0; i < BARIS_RESIT.length; i++) if (BARIS_RESIT[i][1].test(nama)) { idx = i; break; }
    const jumlah = Number(x.Amaun_Bayar_RM || 0), rm = Math.floor(jumlah + 1e-9), sen = Math.round((jumlah - rm) * 100);
    const tempoh = x.Label_Bulan && x.Label_Bulan !== '-' ? ' (' + x.Label_Bulan + ' ' + x.Tahun + ')' : '';
    const kuantiti = r.Kuantiti || (r.Kekerapan === 'Bulanan' ? '1 BULAN' : '1');
    const tunai = /tunai/i.test(x.Kaedah_Bayaran);
    const baris = [];
    for (let i = 0; i < 10; i++) {
      let label = '', q = '', a = '', b = '';
      if (i < 8) label = BARIS_RESIT[i][0];
      if (i === idx || (idx === -1 && i === 8)) {
        if (i >= 8) label = esc(x.Nama_Yuran);
        else if (BARIS_RESIT[i][0].toUpperCase() !== nama) label += ' <small>(' + esc(x.Nama_Yuran) + ')</small>';
        q = esc(kuantiti); a = String(rm); b = ('0' + sen).slice(-2);
        if (tempoh) label += '<small>' + esc(tempoh) + '</small>';
      }
      baris.push('<tr><td class="c">' + (i + 1) + '.</td><td>' + label + '</td><td class="c">' + q + '</td><td class="kanan">' + a + '</td><td class="c">' + b + '</td></tr>');
    }
    return '<div class="halaman-a4 resit-rasmi">' +
      '<div class="kepala-rasmi"><img class="rs-logo" src="' + esc(logoSumber()) + '" alt="Logo S.R.I.A.S"><div class="kepala-teks"><div class="jawi-tajuk" lang="ar" dir="rtl">سكولة رندة إسلام السلام</div>' +
      '<div class="alamat-rasmi">SEKOLAH RENDAH ISLAM AS SALAM, KG.PADANG LALANG,<br>14120 SPG.AMPAT, SEBERANG PERAI SELATAN, PULAU PINANG</div></div></div>' +
      '<div class="reben"><span>RESIT RASMI SEKOLAH</span></div>' +
      '<div class="medan-resit"><div class="m-baris"><label>Tarikh</label><i>:</i><div class="kotak" style="max-width:58%;">' + esc(tarikhPanjang(x.Tarikh_Bayar)) + '</div><div class="no-resit">No.: <b>' + esc(x.No_Rujukan_Resit) + '</b></div></div>' +
      '<div class="m-baris"><label>Diterima Daripada</label><i>:</i><div class="kotak">' + esc(x.Pembayar) + '</div></div>' +
      '<div class="m-baris"><label>Nama Murid</label><i>:</i><div class="kotak">' + esc(x.Nama_Pelajar) + '</div></div>' +
      '<div class="m-baris"><label>Tahun / Darjah</label><i>:</i><div class="kotak">TAHUN ' + esc(x.Darjah) + ' ' + esc(x.Kelas) + '</div></div></div>' +
      '<table class="jadual-resit"><thead><tr><th style="width:9%;">Bil.</th><th>Perkara</th><th style="width:16%;">Kuantiti</th><th style="width:13%;">RM</th><th style="width:11%;">Sen</th></tr></thead><tbody>' + baris.join('') +
      '<tr class="jumlah-baris"><td></td><td class="kanan"><b>Jumlah Keseluruhan</b></td><td></td><td class="kanan"><b>' + rm + '</b></td><td class="c"><b>' + ('0' + sen).slice(-2) + '</b></td></tr></tbody></table>' +
      '<div class="kotak-bawah"><div><b>Kaedah Bayaran :</b><div class="pilih-bayar"><span class="kotak-semak">' + (tunai ? '&#10003;' : '') + '</span><b>TUNAI</b><span class="kotak-semak">' + (tunai ? '' : '&#10003;') + '</span><b>ONLINE</b></div></div>' +
      '<div class="pemisah"></div><div><b>Baki Yuran / Tunggakan :</b><div class="baki-rm"><b>RM</b> <span>' + (r.Baki_Tunggakan_RM > 0.004 ? r.Baki_Tunggakan_RM.toFixed(2) : '0.00') + '</span></div></div></div>' +
      '<div class="tt-penerima"><b>Tandatangan Penerima :</b><div class="garis-tt"></div><div class="cop">Nama / Cop Rasmi Sekolah</div></div>' +
      '<div class="moto"><span></span><em>Pendidikan Berkualiti, Insan Sejahtera</em><span></span></div></div>';
  }
  function paparResit(no) {
    api('dataResit', { no: no }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      S.cetak(htmlResit(r), 'Resit ' + no);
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
      st.yuranSaya = r;
      const k = $('kandunganYuranSaya');
      if (!r.bilanganAnak) { k.innerHTML = '<div class="card"><div class="kotak-nota">Tiada anak dipautkan kepada akaun anda lagi. Pihak sekolah akan memautkan anak anda selepas pengesahan. Sila hubungi pejabat sekolah jika perlu.</div></div>'; return; }
      let baki = 0; r.bil.forEach(function (b) { baki += b.Baki_Tunggakan_RM; });
      k.innerHTML = '<div class="card"><div class="card-header"><h3>Bil Yuran Anak</h3></div>' +
        '<div class="kotak-info"><b>Akaun bank sekolah:</b> ' + esc(r.maklumatBank) + '<br>Selepas membuat pindahan, tekan Bayar dan muat naik bukti. Bayaran disahkan oleh pihak sekolah sebelum resit dikeluarkan.</div>' +
        '<p style="margin-bottom:10px;">Jumlah baki tertunggak: <b>' + RM(baki) + '</b></p><div class="table-responsive"><table><thead><tr><th>Pelajar</th><th>Yuran</th><th>Tempoh</th><th>Jumlah</th><th>Dibayar</th><th>Baki</th><th>Status</th><th></th></tr></thead><tbody>' +
        (r.bil.map(function (b) {
          return '<tr><td>' + esc(b.Nama_Pelajar) + '</td><td>' + esc(b.Nama_Yuran) + '</td><td>' + esc(tempoh(b)) + '</td><td>' + RM(b.Jumlah_Asal_RM) + '</td><td>' + RM(b.Jumlah_Dibayar_RM) + '</td><td>' + (b.Baki_Tunggakan_RM > 0 ? '<b>' + RM(b.Baki_Tunggakan_RM) + '</b>' : RM(0)) + '</td><td>' + badgeBil(b.Status_Bil) + '</td><td>' +
            (b.Boleh_Bayar_RM > 0 ? '<button type="button" class="btn btn-primary btn-sm" data-aksi="saya-bayar" data-id="' + esc(b.ID_Bil) + '">Bayar</button>' : '') + '</td></tr>';
        }).join('') || kosong(8, 'Belum ada bil yuran.')) + '</tbody></table></div></div>' +
        '<div class="card"><div class="card-header"><h3>Sejarah Bayaran</h3></div><div class="table-responsive"><table><thead><tr><th>No. Rujukan</th><th>Tarikh</th><th>Pelajar</th><th>Yuran</th><th>Amaun</th><th>Status</th><th></th></tr></thead><tbody>' +
        (r.bayaran.map(function (p) {
          return '<tr><td>' + esc(p.No_Rujukan_Resit) + '</td><td>' + esc(p.Tarikh_Bayar) + '</td><td>' + esc(p.Nama_Pelajar) + '</td><td>' + esc(p.Nama_Yuran) + ' ' + esc(p.Label_Bulan === '-' ? '' : p.Label_Bulan) + ' ' + esc(p.Tahun) + '</td><td>' + RM(p.Amaun_Bayar_RM) + '</td><td>' + badgeBayar(p.Status_Pengesahan) + (p.Status_Pengesahan === 'Ditolak' && p.Catatan ? '<br><span class="teks-kecil">' + esc(p.Catatan) + '</span>' : '') + '</td><td>' +
            (p.Status_Pengesahan === 'Disahkan' ? '<button type="button" class="btn btn-outline btn-sm" data-aksi="resit-buka" data-no="' + esc(p.No_Rujukan_Resit) + '">Resit</button>' : '') + '</td></tr>';
        }).join('') || kosong(7, 'Belum ada bayaran dihantar.')) + '</tbody></table></div></div>';
    });
  }
  let buktiData = '';
  function bukaBayar(id) {
    const b = st.yuranSaya && st.yuranSaya.bil.find(function (x) { return x.ID_Bil === id; });
    if (!b) return;
    buktiData = ''; $('byBukti').value = ''; $('byPratonton').style.display = 'none';
    $('byBil').value = b.ID_Bil;
    $('byRingkas').innerHTML = '<b>' + esc(b.Nama_Pelajar) + '</b> | ' + esc(b.Nama_Yuran) + ' ' + esc(tempoh(b)) + '<br>Baki boleh dibayar: <b>' + RM(b.Boleh_Bayar_RM) + '</b>';
    $('byAmaun').value = b.Boleh_Bayar_RM.toFixed(2); $('byTarikh').value = hariIni(); $('byKaedah').value = 'Pindahan Bank'; $('byRujukan').value = '';
    bukaModal('modalBayar');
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
    api('hantarBayaran', { ID_Bil: $('byBil').value, amaun: $('byAmaun').value, kaedah: $('byKaedah').value, tarikh: $('byTarikh').value, rujukan: $('byRujukan').value, bukti: buktiData }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 8000);
      if (r.ok) { tutupModal('modalBayar'); muatYuranSaya(); }
    });
  }

  /* ===================== PENDAFTARAN KE DALAM SISTEM ===================== */
  S.muatPelajar = muatPelajar;
  S.halaman.Pelajar = muatPelajar; S.halaman.JenisYuran = function () { muatKelasMaster(); muatJenis(); }; S.halaman.Kelas = muatKelas; S.halaman.Bil = muatBil; S.halaman.Bayaran = muatBayaran;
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
    'saya-bayar': function (el) { bukaBayar(el.getAttribute('data-id')); }
  });

  $('borangPelajar').addEventListener('submit', simpanPelajar);
  $('borangJenis').addEventListener('submit', simpanJenis);
  $('borangKelas').addEventListener('submit', simpanKelas);
  $('plKelasPilih').addEventListener('change', selaraskanKelas);
  $('tapisTahunJenis').addEventListener('change', function () { st.jenisTahun = this.value; paparJenis(); });
  $('borangRekodBayaran').addEventListener('submit', simpanRekodBayaran);
  $('borangBayar').addEventListener('submit', hantarBayar);
  $('jbJenis').addEventListener('change', tukarJenisBil);
  $('jbBulan').addEventListener('change', function () { $('btnJanaBil').disabled = true; $('jbPratonton').style.display = 'none'; });
  $('byBukti').addEventListener('change', pilihBukti);
  $('carianPelajar').addEventListener('input', paparPelajar);
  $('pilihSemuaPelajar').addEventListener('change', function () { const v = this.checked; document.querySelectorAll('.pilih-pelajar').forEach(function (e) { e.checked = v; }); });
  $('tapisDarjahPelajar').addEventListener('change', paparPelajar);
  $('bilCari').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); muatBil(); } });
  ['plNama', 'plMatrik', 'plPenjaga', 'plBapa', 'plIbu', 'plAlamat', 'jnNama', 'jnDarjah', 'jnKuantiti', 'klNama', 'bilDarjah', 'byRujukan'].forEach(function (id) {
    $(id).addEventListener('input', function () { const s = this.selectionStart; this.value = this.value.toUpperCase(); try { this.setSelectionRange(s, s); } catch (x) {} });
  });
  ['plTel', 'plMyKid'].forEach(function (id) { $(id).addEventListener('input', function () { this.value = digit(this.value); }); });
  ['modalPelajar', 'modalImportPelajar', 'modalJenisYuran', 'modalJanaBil', 'modalRekodBayaran', 'modalBayar', 'modalSemakBayaran', 'modalCetak', 'modalKelas'].forEach(function (id) {
    $(id).addEventListener('click', function (e) { if (e.target === $(id)) tutupModal(id); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') ['modalPelajar', 'modalImportPelajar', 'modalJenisYuran', 'modalJanaBil', 'modalRekodBayaran', 'modalBayar', 'modalSemakBayaran', 'modalCetak', 'modalKelas'].forEach(tutupModal);
  });
})();
