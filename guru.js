/* SRIAS: Maklumat Guru dan penetapan Guru Kelas (Admin). Semua data dinamik dilepaskan (escape). */
(function () {
  'use strict';
  const S = window.SRIAS;
  const api = S.api, notif = S.notif, esc = S.esc, $ = S.$, kosong = S.jadualKosong;
  const st = { guru: [], kelas: [] };

  /* ===== Utiliti ===== */
  function namaGuruKelas(k) { return k.Guru.map(function (g) { return g.Nama_Penuh; }).join(', '); }
  function cariKelas(kunci) { return st.kelas.find(function (k) { return k.Kunci === kunci; }); }

  /** Pilihan kelas bagi satu guru. Kelas yang sudah ada guru lain ditanda supaya Admin nampak sebelum memilih. */
  function pilihanKelas(g) {
    const nilai = g.Kelas_Seliaan || '';
    let h = '<option value=""' + (nilai === '' ? ' selected' : '') + '>Belum ditetapkan</option>' +
      '<option value="SEMUA"' + (nilai === 'SEMUA' ? ' selected' : '') + '>SEMUA KELAS</option>';
    if (nilai && nilai !== 'SEMUA' && !cariKelas(nilai)) h += '<option value="' + esc(nilai) + '" selected>' + esc(nilai) + ' (tidak wujud)</option>';
    st.kelas.forEach(function (k) {
      const lain = k.Guru.filter(function (x) { return x.ID_Pengguna !== g.ID_Pengguna; });
      h += '<option value="' + esc(k.Kunci) + '"' + (nilai === k.Kunci ? ' selected' : '') + '>' + esc(k.Kunci) + (lain.length ? ' (guru: ' + esc(lain.map(function (x) { return x.Nama_Penuh; }).join(', ')) + ')' : '') + '</option>';
    });
    return h;
  }

  /** Pilihan guru aktif bagi satu kelas. */
  function pilihanGuru(k) {
    const semasa = k.Guru.length ? k.Guru[0].ID_Pengguna : '';
    return '<option value=""' + (semasa ? '' : ' selected') + '>Pilih guru</option>' + st.guru.filter(function (g) { return g.Status === 'Aktif'; }).map(function (g) {
      const label = g.Nama_Penuh + (g.Kelas_Seliaan && g.Kelas_Seliaan !== k.Kunci ? ' (kini: ' + g.Kelas_Seliaan + ')' : '');
      return '<option value="' + esc(g.ID_Pengguna) + '"' + (g.ID_Pengguna === semasa ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');
  }

  function kadRingkas(tajuk, nilai, amaran) {
    return '<div class="stat-card"><h4>' + esc(tajuk) + '</h4><div class="val' + (amaran ? ' amaran' : '') + '">' + esc(nilai) + '</div></div>';
  }

  /* ===== Paparan ===== */
  function paparRingkasan(r) {
    let h = '<div class="stats-grid">' + kadRingkas('Guru Aktif', r.guruAktif) + kadRingkas('Guru Tanpa Kelas', r.guruTanpaKelas, r.guruTanpaKelas > 0) +
      kadRingkas('Kelas Tanpa Guru Kelas', r.kelasTanpaGuru, r.kelasTanpaGuru > 0) + '</div>';
    const nota = [];
    if (r.kelasBertindih) nota.push(r.kelasBertindih + ' kelas mempunyai lebih daripada seorang guru kelas. Semak bahagian Guru Kelas Mengikut Kelas.');
    if (r.guruKelasTidakSah) nota.push(r.guruKelasTidakSah + ' guru mempunyai kelas seliaan yang tidak wujud dalam Senarai Kelas (bertanda "tidak wujud"). Guru tersebut tidak dapat melihat pelajar sehingga kelas dibetulkan.');
    if (nota.length) h += '<div class="kotak-nota" style="margin-top:12px;"><b>Perlu perhatian:</b><br>' + nota.map(esc).join('<br>') + '</div>';
    $('guruRingkasan').innerHTML = h;
  }

  function paparGuru() {
    const q = $('carianGuru').value.toLowerCase().trim();
    const senarai = st.guru.filter(function (g) {
      return !q || [g.Nama_Penuh, g.Nama_Pengguna, g.Emel, g.No_Telefon, g.Kelas_Seliaan].join(' ').toLowerCase().indexOf(q) > -1;
    });
    $('tbodyGuru').innerHTML = senarai.map(function (g) {
      const bolehUbah = g.Status === 'Aktif';
      return '<tr><td><b>' + esc(g.Nama_Penuh) + '</b>' + (g.Bendahari ? ' <span class="badge b-aktif">Guru Bendahari</span>' : '') + '<br><span class="teks-kecil">ID: ' + esc(g.Nama_Pengguna) + '</span></td>' +
        '<td>' + esc(g.Emel || '-') + '<br><span class="teks-kecil">' + esc(g.No_Telefon || '-') + '</span></td>' +
        '<td>' + S.badgeStatus(g.Status) + '</td>' +
        '<td><select class="form-control pilih-kelas-guru" data-id="' + esc(g.ID_Pengguna) + '" data-asal="' + esc(g.Kelas_Seliaan || '') + '"' + (bolehUbah ? '' : ' disabled') + ' aria-label="Kelas seliaan ' + esc(g.Nama_Penuh) + '">' + pilihanKelas(g) + '</select>' +
          (g.Kelas_Sah ? '' : '<span class="teks-kecil" style="color:var(--merah,#b42318);">Kelas ini tidak wujud. Pilih kelas yang betul.</span>') + '</td>' +
        '<td>' + esc(g.Bil_Pelajar) + '</td>' +
        '<td><div class="baris-btn">' + (bolehUbah ? '<button type="button" class="btn btn-primary btn-sm" data-aksi="guru-simpan" data-id="' + esc(g.ID_Pengguna) + '" disabled title="Simpan kelas seliaan">Simpan</button>' : '') +
          (g.Status === 'Menunggu Kelulusan' ? '<span class="teks-kecil">Luluskan melalui Pengurusan Pengguna</span>' : '<button type="button" class="btn btn-outline btn-sm" data-aksi="guru-edit" data-id="' + esc(g.ID_Pengguna) + '">Edit</button>') +
          '<button type="button" class="btn btn-bahaya btn-sm" data-aksi="guru-padam" data-id="' + esc(g.ID_Pengguna) + '">Padam</button></div></td></tr>';
    }).join('') || kosong(6, q ? 'Tiada guru sepadan dengan carian.' : 'Belum ada akaun guru. Tekan + Tambah Guru untuk mendaftar guru.');
  }

  function paparKelas() {
    const darjah = Array.from(new Set(st.kelas.map(function (k) { return k.Darjah; }))).sort(function (a, b) { return Number(a) - Number(b); });
    $('kandunganGuruKelas').innerHTML = darjah.map(function (d) {
      return '<h4 class="tajuk-darjah">Tahun ' + esc(d) + '</h4><div class="table-responsive"><table><thead><tr><th>Kelas</th><th>Bil. Pelajar Aktif</th><th>Guru Kelas Semasa</th><th>Tetapkan Guru Kelas</th></tr></thead><tbody>' +
        st.kelas.filter(function (k) { return k.Darjah === d; }).map(function (k) {
          const guru = k.Guru.length
            ? esc(namaGuruKelas(k)) + (k.Guru.length > 1 ? ' <span class="badge b-gantung">Bertindih</span>' : '')
            : '<span class="badge b-tunggu">Belum ada guru kelas</span>';
          return '<tr><td><b>' + esc(k.Kunci) + '</b>' + (k.Dalam_Senarai ? '' : '<br><span class="teks-kecil">Tiada dalam Senarai Kelas</span>') + '</td><td>' + esc(k.Bil) + '</td><td>' + guru + '</td>' +
            '<td><div class="baris-btn"><select class="form-control pilih-guru-kelas" data-kunci="' + esc(k.Kunci) + '" style="width:auto; min-width:200px;" aria-label="Guru kelas ' + esc(k.Kunci) + '">' + pilihanGuru(k) + '</select>' +
            '<button type="button" class="btn btn-primary btn-sm" data-aksi="guru-tetap-kelas" data-kunci="' + esc(k.Kunci) + '">Tetapkan</button>' +
            (k.Guru.length ? '<button type="button" class="btn btn-outline btn-sm" data-aksi="guru-kosong-kelas" data-kunci="' + esc(k.Kunci) + '">Kosongkan</button>' : '') + '</div></td></tr>';
        }).join('') + '</tbody></table></div>';
    }).join('') || '<div class="kosong-blok">Belum ada kelas. Tambah kelas melalui Pelajar dan Yuran, kemudian Senarai Kelas.</div>';
  }

  function muat() {
    api('senaraiGuru').then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.guru = r.guru; st.kelas = r.kelas;
      paparRingkasan(r.ringkasan); paparGuru(); paparKelas();
    });
  }

  /* ===== Tindakan ===== */
  /** Hantar penetapan. Jika kelas sudah ada guru lain, minta pengesahan untuk memindahkannya. */
  function tetap(id, kelas, ganti) {
    return api('tetapGuruKelas', { id: id, kelas: kelas, ganti: ganti === true }).then(function (r) {
      if (!r.ok && r.konflik) {
        return S.sahkan(r.mesej + ' Pindahkan kelas ini kepada guru yang dipilih? Guru kelas lama akan dikosongkan kelasnya.', { tajuk: 'Kelas Sudah Ada Guru Kelas', butang: 'Pindahkan', bahaya: true })
          .then(function (ya) { if (ya) return tetap(id, kelas, true); muat(); });
      }
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000);
      if (r.ok) { notif('Guru yang terlibat perlu log masuk semula untuk melihat kelas baharu.', 'ok', 7000); muat(); }
    });
  }

  function simpanDariGuru(el) {
    const id = el.getAttribute('data-id');
    const sel = document.querySelector('.pilih-kelas-guru[data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    if (!sel) return;
    const g = st.guru.find(function (x) { return x.ID_Pengguna === id; });
    const kelas = sel.value;
    if (!kelas && g && g.Kelas_Seliaan) {
      return S.sahkan('Kosongkan kelas seliaan ' + g.Nama_Penuh + ' (' + g.Kelas_Seliaan + ')? Guru ini tidak akan dapat melihat pelajar sehingga kelas ditetapkan semula.', { tajuk: 'Kosongkan Kelas Seliaan', butang: 'Kosongkan', bahaya: true })
        .then(function (ya) { if (ya) tetap(id, ''); });
    }
    tetap(id, kelas);
  }

  function tetapDariKelas(el) {
    const kunci = el.getAttribute('data-kunci');
    const sel = el.parentNode.querySelector('.pilih-guru-kelas');
    const id = sel ? sel.value : '';
    if (!id) return notif('Sila pilih guru terlebih dahulu.', 'ralat');
    const g = st.guru.find(function (x) { return x.ID_Pengguna === id; });
    const k = cariKelas(kunci);
    if (k && k.Guru.length === 1 && k.Guru[0].ID_Pengguna === id) return notif(g.Nama_Penuh + ' sudah menjadi guru kelas ' + kunci + '.', 'ok');
    if (g && g.Kelas_Seliaan && g.Kelas_Seliaan !== kunci) {
      return S.sahkan(g.Nama_Penuh + ' kini guru kelas ' + g.Kelas_Seliaan + '. Tukar kepada ' + kunci + '? Seorang guru hanya menyelia satu kelas.', { tajuk: 'Tukar Kelas Guru', butang: 'Tukar' })
        .then(function (ya) { if (ya) tetap(id, kunci); });
    }
    tetap(id, kunci);
  }

  function kosongkanKelas(el) {
    const k = cariKelas(el.getAttribute('data-kunci'));
    if (!k || !k.Guru.length) return;
    S.sahkan('Kosongkan guru kelas bagi ' + k.Kunci + ' (' + namaGuruKelas(k) + ')?', { tajuk: 'Kosongkan Guru Kelas', butang: 'Kosongkan', bahaya: true }).then(function (ya) {
      if (!ya) return;
      k.Guru.reduce(function (p, g) { return p.then(function () { return tetap(g.ID_Pengguna, ''); }); }, Promise.resolve());
    });
  }

  /* ===== Tambah / Edit / Padam guru ===== */
  function cariGuru(id) { return st.guru.find(function (x) { return x.ID_Pengguna === id; }); }
  function bukaBorang(g) {
    const baharu = !g;
    $('tajukModalGuru').textContent = baharu ? 'Tambah Guru' : 'Edit Maklumat Guru';
    $('grId').value = baharu ? '' : g.ID_Pengguna;
    $('grNama').value = baharu ? '' : (g.Nama_Penuh || '');
    $('grIdLogin').value = baharu ? '' : (g.Nama_Pengguna || '');
    $('grEmel').value = baharu ? '' : (g.Emel || '');
    $('grTel').value = baharu ? '' : (g.No_Telefon || '');
    $('grStatus').value = baharu || g.Status !== 'Digantung' ? 'Aktif' : 'Digantung';
    $('grKelas').innerHTML = pilihanKelas(g || { ID_Pengguna: '', Kelas_Seliaan: '' });
    $('grSetSemula').checked = false;
    $('grBendahari').checked = !baharu && !!g.Bendahari;
    $('grKotakSetSemula').style.display = baharu ? 'none' : 'block';
    $('grBantuanBaharu').style.display = baharu ? 'block' : 'none';
    S.bukaModal('modalGuru');
    setTimeout(function () { $('grNama').focus(); }, 50);
  }
  function hantarGuru(d) {
    return api('simpanGuru', d).then(function (r) {
      if (!r.ok && r.konflik) {
        return S.sahkan(r.mesej + ' Pindahkan kelas ini kepada ' + d.Nama_Penuh + '? Guru kelas lama akan dikosongkan kelasnya.', { tajuk: 'Kelas Sudah Ada Guru Kelas', butang: 'Pindahkan', bahaya: true })
          .then(function (ya) { if (ya) return hantarGuru(Object.assign({}, d, { ganti: true })); });
      }
      if (!r.ok) return notif(r.mesej, 'ralat', 8000);
      S.tutupModal('modalGuru');
      notif(r.mesej, 'ok', /sementara/.test(r.mesej) ? 30000 : 6000);
      muat();
    });
  }
  function simpanBorang(e) {
    e.preventDefault();
    const d = {
      ID_Pengguna: $('grId').value, Nama_Penuh: $('grNama').value.trim().toUpperCase(), Nama_Pengguna: $('grIdLogin').value.trim().toUpperCase(),
      Emel: $('grEmel').value.trim().toLowerCase(), No_Telefon: S.digit($('grTel').value), Status: $('grStatus').value,
      Kelas_Seliaan: $('grKelas').value, Set_Semula_KL: $('grSetSemula').checked, Bendahari: $('grBendahari').checked
    };
    if (d.Nama_Penuh.length < 3) return notif('Nama penuh guru adalah wajib.', 'ralat');
    if (!d.Nama_Pengguna) return notif('ID Pengguna (log masuk) adalah wajib.', 'ralat');
    if (!d.Emel) return notif('Alamat emel adalah wajib.', 'ralat');
    hantarGuru(d);
  }
  function padamGuru(el) {
    const g = cariGuru(el.getAttribute('data-id'));
    if (!g) return;
    S.sahkan('Padam akaun guru ' + g.Nama_Penuh + ' (ID ' + g.Nama_Pengguna + ')' + (g.Kelas_Seliaan ? ', guru kelas ' + g.Kelas_Seliaan : '') + '? Guru ini tidak lagi boleh log masuk dan tindakan ini tidak boleh dibatalkan. Jika guru hanya bercuti atau bertukar sementara, pilih Edit dan tukar status kepada Digantung.', { tajuk: 'Padam Akaun Guru', butang: 'Padam', bahaya: true })
      .then(function (ya) {
        if (!ya) return;
        api('padamGuru', { id: g.ID_Pengguna }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000); if (r.ok) muat(); });
      });
  }

  /* ===== Pendaftaran ===== */
  S.halaman.Guru = muat;
  Object.assign(S.aksi, {
    'guru-muat': muat, 'guru-simpan': simpanDariGuru, 'guru-baharu': function () { bukaBorang(null); },
    'guru-edit': function (el) { const g = cariGuru(el.getAttribute('data-id')); if (g) bukaBorang(g); }, 'guru-padam': padamGuru, 'guru-tetap-kelas': tetapDariKelas, 'guru-kosong-kelas': kosongkanKelas
  });
  $('carianGuru').addEventListener('input', paparGuru);
  $('borangGuru').addEventListener('submit', simpanBorang);
  $('modalGuru').addEventListener('click', function (e) { if (e.target === $('modalGuru')) S.tutupModal('modalGuru'); });
  document.addEventListener('change', function (e) {
    const sel = e.target.closest && e.target.closest('.pilih-kelas-guru');
    if (!sel) return;
    const btn = sel.closest('tr').querySelector('[data-aksi="guru-simpan"]');
    if (btn) btn.disabled = sel.value === sel.getAttribute('data-asal');
  });
})();
