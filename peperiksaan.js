/* SRIAS Fasa 5: Peperiksaan (paparan): kemasukan markah, slip A4, tetapan sesi/subjek/skala gred, keputusan anak. */
(function () {
  'use strict';
  const S = window.SRIAS;
  const api = S.api, notif = S.notif, esc = S.esc, $ = S.$, bukaModal = S.bukaModal, tutupModal = S.tutupModal, kosong = S.jadualKosong;
  const BULAN = ['', 'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const SKALA_AE = [
    { Nama_Gred: 'A', Markah_Min: 80, Keterangan: 'Cemerlang', Lulus: 'Ya' }, { Nama_Gred: 'B', Markah_Min: 65, Keterangan: 'Kepujian', Lulus: 'Ya' },
    { Nama_Gred: 'C', Markah_Min: 50, Keterangan: 'Baik', Lulus: 'Ya' }, { Nama_Gred: 'D', Markah_Min: 40, Keterangan: 'Memuaskan', Lulus: 'Ya' },
    { Nama_Gred: 'E', Markah_Min: 0, Keterangan: 'Perlu Bimbingan', Lulus: 'Tidak' }];
  const SKALA_MUMTAZ = [
    { Nama_Gred: 'Mumtaz', Markah_Min: 85, Keterangan: 'Cemerlang', Lulus: 'Ya' }, { Nama_Gred: 'Jayyid Jiddan', Markah_Min: 75, Keterangan: 'Sangat Baik', Lulus: 'Ya' },
    { Nama_Gred: 'Jayyid', Markah_Min: 65, Keterangan: 'Baik', Lulus: 'Ya' }, { Nama_Gred: 'Maqbul', Markah_Min: 50, Keterangan: 'Lulus', Lulus: 'Ya' },
    { Nama_Gred: 'Rasib', Markah_Min: 0, Keterangan: 'Gagal', Lulus: 'Tidak' }];
  const st = { sesi: [], kelas: [], subjek: [], skalaEdit: [], mk: null, sl: null, kep: null, jm: null };

  const dua0 = function (n) { return n === null || n === undefined || n === '' ? '-' : String(Math.round(Number(n) * 100) / 100); };
  const dua = function (n) { return n === null || n === undefined || n === '' ? '-' : Number(n).toFixed(2); };
  const tarikhPanjang = function (s) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? parseInt(m[3], 10) + ' ' + BULAN[parseInt(m[2], 10)] + ' ' + m[1] : String(s || '-'); };
  function logoSumber() { const i = document.querySelector('.sidebar-logo img'); return (i && i.src) || 'logo.png'; }
  function pilihan(el, senarai, nilaiLama) {
    el.disabled = false;
    el.innerHTML = senarai.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
    if (nilaiLama && senarai.some(function (o) { return o[0] === nilaiLama; })) el.value = nilaiLama;
  }
  function gredDaripada(m, skala) { for (let i = 0; i < skala.length; i++) { if (m >= skala[i].Markah_Min - 1e-9) return skala[i]; } return skala[skala.length - 1]; }

  /* ===================== SLIP (A4) ===================== */
  const URUTAN_SUBJEK = ['AS', 'UPKK-AS', 'PCHI', 'UPKK-PCHI', 'AQ', 'UPKK-AQ', 'IB', 'UPKK-IB', 'AK', 'UPKK-AK', 'LQ', 'UPKK-LQ', 'AKH', 'UPKK-AKH', 'SR', 'UPKK-SR', 'AD', 'UPKK-AD'];
  const JAWI_LALAI = { AS: 'عملي صلاة', PCHI: 'PCHI', AQ: 'القراءن', IB: 'عبادة', AK: 'عقيدة', LQ: 'اللغة العربية', AKH: 'أخلاق', SR: 'سيرة', AD: 'ادب', JW: 'جاوي' };
  function susunSubjek(senarai) {
    const idx = function (k) { const i = URUTAN_SUBJEK.indexOf(k); return i < 0 ? 99 : i; };
    return senarai.slice().sort(function (a, b) { return idx(a.Kod) - idx(b.Kod); });
  }
  /* Slip Keputusan Darjah 5: format "Rekod Prestasi Pelajar" (Jawi, A4) ikut slip rasmi sekolah. */
  const PIN_SVG = '<svg class="sl5-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2l8 8-2 1-3-1-4 4 1 5-2 2-4-5-5 5H2v-1l5-5-5-4 2-2 5 1 4-4-1-3z" fill="#e8c51f" stroke="#7a6200" stroke-width="1"/></svg>';
  function htmlSlip5(s, sekolah, status) {
    const sementara = status !== 'Diterbitkan';
    const sub = susunSubjek(s.Subjek), n = sub.length, per = Math.max(1, Math.ceil(n / 3));
    const kump = ['تندا تاڠن ڬورو كلس :', 'تندا تاڠن ڬورو بسر :', 'تندا تاڠن واريث :'];
    const baris = sub.map(function (x, i) {
      const g = Math.floor(i / per);
      const tt = i % per === 0 ? '<td class="tt" rowspan="' + Math.min(per, n - i) + '"><div class="tt-label" lang="ar">' + kump[Math.min(g, 2)] + '</div></td>' : '';
      return '<tr><td class="subjek" lang="ar">' + esc(x.Jawi || JAWI_LALAI[x.Kod] || x.Nama) + '</td><td class="c">' + esc(x.Markah) + '</td><td class="c gred">' + esc(x.Gred) + '</td>' + tt + '</tr>';
    }).join('');
    const peratus = s.Purata === null || s.Purata === undefined ? '-' : Math.round(s.Purata);
    const r = function (label, nilai) { return '<div><span>' + label + '</span><i>:</i><b dir="ltr">' + nilai + '</b></div>'; };
    return '<div class="halaman-a4 slip-rasmi slip5">' + PIN_SVG + '<div class="sl5-lipat"></div>' + (sementara ? '<div class="cap-sementara">SEMENTARA</div>' : '') +
      '<div class="sl5-kepala"><img class="rs-logo" src="' + esc(logoSumber()) + '" alt="Logo"><div class="sl5-teks"><div class="sl5-jawi" lang="ar" dir="rtl">سكوله رنده اسلام السلام</div><div class="sl5-nama">Sekolah Rendah Islam As-Salam</div><div class="sl5-alamat">Kampung Padang Lalang, 14120 Simpang Ampat<br>Seberang Perai Selatan, Pulau Pinang</div></div></div><hr class="garis-kepala">' +
      '<h3 class="tajuk-jawi" lang="ar" dir="rtl">ريكود ڤريستاسي ڤلاجر ' + esc(s.Tahun) + '</h3>' +
      '<div class="maklumat-jawi" dir="rtl" lang="ar"><div><span>نام موريد :</span> <b>' + esc(s.Nama_Pelajar) + '</b></div><div><span>كلس :</span> <b>' + esc(s.Darjah) + ' ' + esc(s.Kelas) + '</b></div>' +
      '<div><span>نام ڬورو :</span> <b>' + esc(s.Guru_Kelas || '-') + '</b></div><div><span>ڤڤريقساٴن :</span> <b>' + esc(s.Peperiksaan) + '</b></div></div>' +
      '<table class="jadual-slip" dir="rtl" lang="ar"><thead><tr><th>سوبجيک</th><th>مرکه سوبجيک (' + esc(s.MarkahPenuh) + ')</th><th>ڬريد</th><th>تندا تاڠن</th></tr></thead><tbody>' + baris + '</tbody></table>' +
      '<div class="ringkas-jawi" dir="rtl" lang="ar">' + r('جوملە مرکه', s.JumlahPenuh ? dua0(s.Jumlah) + ' /' + dua0(s.JumlahPenuh) : '-') + r('ڤراتوس', peratus + ' %') +
      r('ڬريد', esc(s.Gred || '-')) + r('كدودوقن', s.Kedudukan ? esc(s.Kedudukan) + ' / ' + esc(s.JumlahPelajar) : '-') + '</div></div>';
  }
  /* Ulasan guru pilihan (boleh dipilih atau ditaip sendiri). */
  const ULASAN_PILIHAN = [
      "Tahniah atas kejayaan anda yang cemerlang. Teruskan berusaha untuk kejayaan lebih cemerlang untuk masa depan yang gemilang.",
      "Sekalung tahniah atas kejayaan anda. Teruskan usaha dengan lebih gigih untuk kejayaan lebih baik.",
      "Prestasi anda memberangsangkan. Usaha lagi untuk kejayaan yang lebih cemerlang.",
      "Pencapaian anda pada tahap yang memuaskan. Berikan lebih tumpuan kepada mata pelajaran tertentu.",
      "Kejayaan tertakluk kepada daya usaha anda. Oleh itu tingkatkan usaha anda untuk kejayaan yang lebih baik daripada hari ini.",
      "Usaha anda telah menunjukkan hasil yang agak baik. Gandakan usaha anda untuk mencapai kejayaan yang lebih baik.",
      "Tingkatkan usaha anda. Anda pasti akan berjaya dengan lebih baik daripada hari ini.",
      "Hargailah masa dan tingkatkan usaha anda.",
      "Pencapaian masih lemah. Tingkatkan usaha dan ubah sikap demi masa depan anda.",
      "Hargailah masa dan buangkan sikap kerap ponteng kelas.",
      "Pencapaian memuaskan. Teruskan usaha anda. Anda pasti berjaya.",
      "Berusaha dengan lebih gigih untuk berjaya.",
      "Pencapaian agak lemah. Perlu lebih banyak mengulangkaji pelajaran.",
      "Jangan jadikan kekurangan sebagai beban, itu hanya akan membuatmu sulit untuk berlari mengejar impianmu",
      "Anda seorang yang berpotensi untuk berjaya. Tingkatkan keyakinan anda dan berikan sepenuhnya tumpuan ketika belajar.",
      "Hidup adalah satu kesilapan yang berterusan di mana kita belajar untuk menjadi sempurna.",
      "Tanamkan minat sentiasa mahu belajar dan teruskan usaha.",
      "Kebolehan anda boleh digilap lagi. Teruskan usaha anda untuk lebih berjaya.",
      "Kegagalan hanyalah satu peluang untuk anda mencuba lagi untuk berjaya.",
      "Bertanggungjawab dalam melaksanakan tugasan yang diberikan.",
      "Tahniah. Teruskan usaha ini Tahniah kerana lulus bagi semua mata pelajaran.",
      "Pelajar ini telah menunjukkan kehadiran 100%.",
      "Anda sungguh bersemangat kerana kehadiran yang penuh dapat membantu ke arah kemerlangan dalam pelajaran",
      "Tahniah atas kecemerlangan. Teruskan berusaha untuk kejayaan lebih cemerlang untuk masa depan yang gemilang.",
      "Seorang yang tekun dan berkeupayaan menyiapkan tugasan yang diberi dengan baik, mampu menguasai dan memahami apa yang diajar oleh guru dengan baik dan berfokus, berpotensi tinggi untuk lebih cemerlang. Tingkatkan usaha."
  ];
  function pastikanSenaraiUlasan() {
    if (document.getElementById('senaraiUlasan')) return;
    const dl = document.createElement('datalist'); dl.id = 'senaraiUlasan';
    dl.innerHTML = ULASAN_PILIHAN.map(function (u) { return '<option value="' + esc(u) + '"></option>'; }).join('');
    document.body.appendChild(dl);
  }
  /* Darjah 5: slip hijau. Darjah 1-4: slip lengkap ungu: kulit hadapan, maklumat murid, rekod prestasi (markah), kulit belakang. */
  function htmlSlip(s, sekolah, status, tarikhCetak, gambar, murid) {
    if (String(s.Darjah) === '5' || !S.bukuRekod) return htmlSlip5(s, sekolah, status);
    const asas = { Nama_Pelajar: s.Nama_Pelajar, No_MyKid: s.No_MyKid || '', Darjah: s.Darjah, Kelas: s.Kelas, Guru_Kelas: s.Guru_Kelas };
    /* Kelas & guru ikut sesi peperiksaan ini (bukan kelas semasa). */
    const m = Object.assign({}, murid || {}, asas);
    const rek = Object.assign({}, s, { Status_Sesi: status });
    const B = S.bukuRekod;
    return (gambar ? B.halamanKulit(m, [rek], gambar) : '') + B.halamanMaklumat(m) + B.halamanRekod(m, rek) + (gambar ? B.halamanBelakang(gambar) : '');
  }
  /* Muatkan gambar kulit dan maklumat murid (bagi slip Darjah 1-4) sebelum mencetak. */
  function denganGambar(senarai, fn) {
    const ids = senarai.filter(function (s) { return String(s.Darjah) !== '5'; }).map(function (s) { return s.ID_Pelajar; }).filter(Boolean);
    const perlu = ids.length > 0;
    const g = perlu && S.muatGambarCetak ? S.muatGambarCetak().catch(function () { return null; }) : Promise.resolve(null);
    const kump = [];
    for (let i = 0; i < ids.length; i += 40) kump.push(ids.slice(i, i + 40));
    const m = Promise.all(kump.map(function (k) { return api('dataRekodMurid', { ids: k }).catch(function () { return { ok: false }; }); })).then(function (h) {
      const peta = {};
      h.forEach(function (r) { if (r && r.ok) r.data.forEach(function (d) { peta[d.murid.ID_Pelajar] = d.murid; }); });
      return peta;
    });
    Promise.all([g, m]).then(function (h) {
      if (perlu && !h[0]) notif('Gambar kulit slip tidak dijumpai. Pastikan fail gambar-cetak.js dimuat naik ke GitHub.', 'ralat', 8000);
      fn(h[0], h[1]);
    });
  }
  function cetakSlip(sesi, ids) {
    api('dataSlip', { sesi: sesi, ids: ids }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat', 8000);
      if (r.tiadaMarkah.length) notif('Tiada markah bagi: ' + r.tiadaMarkah.slice(0, 4).join(', ') + (r.tiadaMarkah.length > 4 ? ' ...' : '') + '. Slip dilangkau.', 'ralat', 7000);
      denganGambar(r.slip, function (gambar, murid) { S.cetak(r.slip.map(function (s) { return htmlSlip(s, r.sekolah, r.status, r.tarikhCetak, gambar, murid[s.ID_Pelajar]); }).join(''), 'Slip Peperiksaan (' + r.slip.length + ')'); });
    });
  }

  /* ===================== PILIHAN SESI DAN KELAS ===================== */
  /* Senarai peperiksaan dan kelas: diisi serta-merta daripada simpanan (jika ada), kemudian dikemas kini
     daripada pelayan. Semasa menunggu kali pertama, ruangan memaparkan "Memuatkan..." supaya tidak kelihatan kosong. */
  function memuatkan(el) { if (!el.options.length || el.disabled) { el.innerHTML = '<option value="">Memuatkan...</option>'; el.disabled = true; } }
  function muatPilihan(selSesi, selKelas, sesudah) {
    const a = S.senaraiPantas('senaraiSesi'), b = S.senaraiPantas('senaraiKelas');
    let dipanggil = false;
    const isi = function (rs, rk, akhir) {
      if (!rs.ok || !rk.ok) {
        if (akhir) { notif((rs.mesej || rk.mesej), 'ralat'); [$(selSesi), $(selKelas)].forEach(function (el) { if (el.disabled) { el.innerHTML = '<option value="">Gagal dimuatkan</option>'; } }); }
        return;
      }
      st.sesi = rs.data; st.kelas = rk.data;
      pilihan($(selSesi), st.sesi.map(function (s) { return [s.ID_Sesi_Exam, s.Nama_Peperiksaan + ' ' + s.Tahun + ' (' + s.Status_Kunci + ')']; }), $(selSesi).value);
      pilihan($(selKelas), st.kelas.map(function (k) { return [k.Kunci, 'Tahun ' + k.Kunci + ' (' + k.Bil + ' pelajar)']; }), $(selKelas).value);
      [selSesi, selKelas].forEach(function (id) { const el = $(id); el.title = el.selectedIndex >= 0 ? el.options[el.selectedIndex].text : ''; });
      if (akhir) {
        if (!st.sesi.length) notif('Belum ada sesi peperiksaan. Admin perlu menambahnya di Tetapan Peperiksaan.', 'ralat', 6000);
        else if (!st.kelas.length) notif('Tiada kelas untuk anda. Admin perlu menetapkan Kelas Seliaan anda.', 'ralat', 6000);
      }
      if (sesudah && !dipanggil) { dipanggil = true; sesudah(); }
    };
    if (a.segera && b.segera) isi(a.segera, b.segera, false);
    else { memuatkan($(selSesi)); memuatkan($(selKelas)); }
    Promise.all([a.segar, b.segar]).then(function (h) { isi(h[0], h[1], true); });
  }
  function kelasDipilih(sel) { return st.kelas.find(function (k) { return k.Kunci === $(sel).value; }); }

  /* ===================== KEMASUKAN MARKAH ===================== */
  function muatMarkahHalaman() { muatPilihan('mkSesi', 'mkKelas'); }
  function muatMarkah() {
    const k = kelasDipilih('mkKelas');
    if (!$('mkSesi').value || !k) return notif('Pilih peperiksaan dan kelas.', 'ralat');
    api('ambilMarkah', { sesi: $('mkSesi').value, darjah: k.Darjah, kelas: k.Kelas }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat', 8000);
      st.mk = r;
      const info = $('mkInfo'); info.style.display = 'block';
      info.innerHTML = '<b>' + esc(r.sesi.Nama_Peperiksaan) + ' ' + esc(r.sesi.Tahun) + '</b> | Markah penuh setiap subjek: <b>' + esc(r.sesi.Markah_Penuh) + '</b> | Status: <b>' + esc(r.sesi.Status_Kunci) + '</b> | ' + r.pelajar.length + ' pelajar' +
        (r.boleh_edit ? '<br>Taip markah 0 hingga ' + esc(r.sesi.Markah_Penuh) + ' (subjek bertanda <b>Gred</b> pilih gred), atau <b>TH</b> jika tidak hadir. Biarkan kosong jika belum ada. Tekan Enter untuk turun ke pelajar seterusnya. Jangan lupa tekan Simpan.' : '<br><b>Hanya baca:</b> sesi ini telah Dikunci atau Diterbitkan. Minta Admin membukanya semula jika perlu pindaan.');
      pastikanSenaraiUlasan();
      $('mkHead').innerHTML = '<tr><th>Bil</th><th class="kol-nama">Nama Pelajar</th>' + r.subjek.map(function (s) { return '<th class="th-subjek" title="' + esc(s.Kod) + '">' + esc(s.Nama) + (s.Jenis === 'Gred' ? '<br><small>Gred</small>' : '') + '</th>'; }).join('') + '<th>Jumlah</th><th>Peratus</th><th>Gred</th><th>Kedudukan</th><th>Ulasan Guru</th></tr>';
      $('mkBody').innerHTML = r.pelajar.map(function (p, i) {
        return '<tr data-id="' + esc(p.ID_Pelajar) + '"><td>' + (i + 1) + '</td><td class="kol-nama"><b>' + esc(p.Nama_Pelajar) + '</b></td>' +
          r.subjek.map(function (s) { const v = p.markah[s.Kod];
            if (s.Jenis === 'Gred') return '<td><select class="form-control in-markah in-gred" data-kod="' + esc(s.Kod) + '"' + (r.boleh_edit ? '' : ' disabled') + ' aria-label="' + esc(s.Nama) + ' ' + esc(p.Nama_Pelajar) + '"><option value=""></option>' + r.skala.map(function (g) { return '<option' + (v === g.Nama_Gred ? ' selected' : '') + '>' + esc(g.Nama_Gred) + '</option>'; }).join('') + '<option' + (v === 'TH' ? ' selected' : '') + '>TH</option></select></td>';
            return '<td><input class="form-control in-markah" data-kod="' + esc(s.Kod) + '" inputmode="decimal" maxlength="6" value="' + esc(v === undefined ? '' : v) + '"' + (r.boleh_edit ? '' : ' disabled') + ' aria-label="' + esc(s.Nama) + ' ' + esc(p.Nama_Pelajar) + '"></td>'; }).join('') +
          '<td class="c-jumlah"></td><td class="c-purata"></td><td class="c-gred"></td><td class="c-kedudukan"></td><td><input class="form-control in-ulasan" list="senaraiUlasan" maxlength="300" placeholder="Pilih atau taip ulasan" title="Klik untuk memilih ulasan, atau taip sendiri" value="' + esc(p.ulasan) + '"' + (r.boleh_edit ? '' : ' disabled') + ' aria-label="Ulasan ' + esc(p.Nama_Pelajar) + '"></td></tr>';
      }).join('') || kosong(r.subjek.length + 7, 'Tiada pelajar dalam kelas ini.');
      if (!r.subjek.length) notif('Tiada subjek aktif. Admin perlu menambah subjek di Tetapan Peperiksaan.', 'ralat', 7000);
      $('btnSimpanMarkah').disabled = !r.boleh_edit || !r.pelajar.length;
      kiraSemua();
    });
  }
  function bacaBaris(tr) {
    const markah = {}; let sah = true; const penuh = st.mk && st.mk.sesi ? st.mk.sesi.Markah_Penuh : 100;
    tr.querySelectorAll('.in-markah').forEach(function (inp) {
      const v = inp.value.trim().replace(',', '.');
      inp.classList.remove('ralat');
      if (v === '') return;
      if (v.toUpperCase() === 'TH') { markah[inp.getAttribute('data-kod')] = 'TH'; return; }
      if (inp.classList.contains('in-gred')) { markah[inp.getAttribute('data-kod')] = v; return; }
      const n = Number(v);
      if (!isFinite(n) || n < 0 || n > penuh) { inp.classList.add('ralat'); sah = false; return; }
      markah[inp.getAttribute('data-kod')] = n;
    });
    return { markah: markah, sah: sah };
  }
  function kiraSemua() {
    if (!st.mk) return;
    const baris = Array.from(document.querySelectorAll('#mkBody tr[data-id]')), data = [];
    baris.forEach(function (tr) {
      const b = bacaBaris(tr);
      let j = 0, n = 0;
      Object.keys(b.markah).forEach(function (k) { if (typeof b.markah[k] === 'number') { j += b.markah[k]; n++; } });
      const penuh = st.mk.sesi.Markah_Penuh || 100;
      const purata = n ? j / (n * penuh) * 100 : null;
      tr.querySelector('.c-jumlah').textContent = n ? j.toFixed(2) : '-';
      tr.querySelector('.c-purata').textContent = purata === null ? '-' : purata.toFixed(2);
      tr.querySelector('.c-gred').innerHTML = purata === null ? '-' : '<b>' + esc(gredDaripada(purata, st.mk.skala).Nama_Gred) + '</b>';
      data.push({ tr: tr, purata: purata });
    });
    const urut = data.filter(function (d) { return d.purata !== null; }).sort(function (a, b) { return b.purata - a.purata; });
    urut.forEach(function (d, i) { d.k = i > 0 && urut[i - 1].purata === d.purata ? urut[i - 1].k : i + 1; });
    data.forEach(function (d) { d.tr.querySelector('.c-kedudukan').textContent = d.purata === null ? '-' : d.k; });
  }
  function simpanMarkah() {
    const k = kelasDipilih('mkKelas');
    const baris = Array.from(document.querySelectorAll('#mkBody tr[data-id]'));
    const rows = [];
    for (let i = 0; i < baris.length; i++) {
      const b = bacaBaris(baris[i]);
      if (!b.sah) return notif('Terdapat markah tidak sah (ditanda merah). Gunakan 0 hingga 100 atau TH.', 'ralat', 7000);
      rows.push({ ID_Pelajar: baris[i].getAttribute('data-id'), markah: b.markah, ulasan: baris[i].querySelector('.in-ulasan').value });
    }
    api('simpanMarkah', { sesi: $('mkSesi').value, darjah: k.Darjah, kelas: k.Kelas, rows: rows }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000);
      if (r.ok) muatMarkah();
    });
  }

  /* ===================== SLIP DAN KEPUTUSAN KELAS ===================== */
  function muatSlipHalaman() { muatPilihan('slSesi', 'slKelas'); }
  function muatSlip() {
    const k = kelasDipilih('slKelas');
    if (!$('slSesi').value || !k) return notif('Pilih peperiksaan dan kelas.', 'ralat');
    api('ambilMarkah', { sesi: $('slSesi').value, darjah: k.Darjah, kelas: k.Kelas }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat', 8000);
      st.sl = r;
      $('slInfo').style.display = 'block';
      $('slInfo').innerHTML = '<b>' + esc(r.sesi.Nama_Peperiksaan) + ' ' + esc(r.sesi.Tahun) + '</b> | Status: <b>' + esc(r.sesi.Status_Kunci) + '</b>' + (r.sesi.Status_Kunci === 'Diterbitkan' ? '' : ' | Slip yang dicetak akan bertanda <b>SEMENTARA</b> sehingga sesi diterbitkan.');
      $('pilihSemuaSlip').checked = false;
      $('slBody').innerHTML = r.pelajar.map(function (p) {
        const ada = p.ada && Object.keys(p.markah).length > 0;
        const kep = p.lulus === true ? '<span class="badge b-aktif">Lulus</span>' : p.lulus === false ? '<span class="badge b-gantung">Perlu bimbingan</span>' : '-';
        return '<tr><td><input type="checkbox" class="sel-pilih pilih-slip" data-id="' + esc(p.ID_Pelajar) + '"' + (ada ? '' : ' disabled') + ' aria-label="Pilih ' + esc(p.Nama_Pelajar) + '"></td><td><b>' + esc(p.Nama_Pelajar) + '</b></td><td>' + esc(p.No_Matrik) + '</td><td>' + (ada ? dua(p.jumlah) : '-') + '</td><td>' + (ada ? dua(p.purata) : '-') + '</td><td>' + (p.gred ? '<b>' + esc(p.gred) + '</b>' : '-') + '</td><td>' + (p.kedudukan || '-') + '</td><td>' + kep + '</td><td>' +
          (ada ? '<button type="button" class="btn btn-outline btn-sm" data-aksi="sl-satu" data-id="' + esc(p.ID_Pelajar) + '">Slip</button>' : '<span class="teks-kecil">Belum ada markah</span>') + '</td></tr>';
      }).join('') || kosong(9, 'Tiada pelajar dalam kelas ini.');
    });
  }
  function cetakPilihan(semua) {
    if (!st.sl) return notif('Papar keputusan kelas terlebih dahulu.', 'ralat');
    const ids = semua ? st.sl.pelajar.filter(function (p) { return p.ada && Object.keys(p.markah).length; }).map(function (p) { return p.ID_Pelajar; })
      : Array.from(document.querySelectorAll('.pilih-slip:checked')).map(function (e) { return e.getAttribute('data-id'); });
    if (!ids.length) return notif(semua ? 'Tiada markah untuk dicetak.' : 'Pilih sekurang-kurangnya seorang pelajar.', 'ralat');
    cetakSlip($('slSesi').value, ids);
  }

  /* ===================== TETAPAN PEPERIKSAAN (ADMIN) ===================== */
  function tabExam(t) {
    ['sesi', 'subjek', 'skala'].forEach(function (x) { $('exam' + x.charAt(0).toUpperCase() + x.slice(1)).style.display = x === t ? 'block' : 'none'; });
    document.querySelectorAll('#subTabExam button').forEach(function (b) { b.classList.toggle('aktif', b.getAttribute('data-tab') === t); });
  }
  function muatTetapanExam() {
    tabExam('sesi');
    S.lupakanSenarai('senaraiSesi');
    api('senaraiSesi').then(function (r) { if (r.ok) { st.sesi = r.data; paparSesi(); } });
    api('senaraiSubjek', {}, true).then(function (r) { if (r.ok) { st.subjek = r.data; paparSubjek(); } });
    api('ambilSkala', {}, true).then(function (r) { if (r.ok) { st.skalaEdit = r.data.map(function (g) { return Object.assign({}, g); }); paparSkala(); } });
  }
  function paparSesi() {
    $('tbodySesi').innerHTML = st.sesi.map(function (s) {
      const opsyen = ['Buka Kemasukan', 'Dikunci', 'Diterbitkan'].map(function (o) { return '<option' + (o === s.Status_Kunci ? ' selected' : '') + '>' + o + '</option>'; }).join('');
      return '<tr><td>' + esc(s.ID_Sesi_Exam) + '</td><td><b>' + esc(s.Nama_Peperiksaan) + '</b><br><span class="teks-kecil">Markah penuh ' + esc(s.Markah_Penuh) + '</span></td><td>' + esc(s.Tahun) + '</td><td>' + esc(s.Darjah_Terlibat) + '</td><td>' + esc(s.Tarikh_Mula || '-') + (s.Tarikh_Tamat ? ' hingga ' + esc(s.Tarikh_Tamat) : '') + '</td><td>' + esc(s.Bil_Markah) + '</td>' +
        '<td><select class="form-control sel-status-sesi" data-id="' + esc(s.ID_Sesi_Exam) + '" data-lama="' + esc(s.Status_Kunci) + '" style="min-width:150px; padding:6px 8px;" aria-label="Status ' + esc(s.ID_Sesi_Exam) + '">' + opsyen + '</select></td>' +
        '<td><div class="baris-btn"><button type="button" class="btn btn-outline btn-sm" data-aksi="sesi-edit" data-id="' + esc(s.ID_Sesi_Exam) + '">Edit</button><button type="button" class="btn btn-bahaya btn-sm" data-aksi="sesi-padam" data-id="' + esc(s.ID_Sesi_Exam) + '">Padam</button></div></td></tr>';
    }).join('') || kosong(8, 'Belum ada sesi peperiksaan. Tekan Tambah Sesi.');
  }
  function bukaSesi(s) {
    $('tajukModalSesi').textContent = s ? 'Kemaskini Sesi (' + s.ID_Sesi_Exam + ')' : 'Tambah Sesi Peperiksaan';
    $('ssId').value = s ? s.ID_Sesi_Exam : ''; $('ssNama').value = s ? s.Nama_Peperiksaan : ''; $('ssTahun').value = s ? s.Tahun : new Date().getFullYear();
    $('ssDarjah').value = s ? s.Darjah_Terlibat : 'SEMUA'; $('ssPenuh').value = s ? s.Markah_Penuh : 100; $('ssMula').value = s ? s.Tarikh_Mula : ''; $('ssTamat').value = s ? s.Tarikh_Tamat : '';
    bukaModal('modalSesi');
  }
  function simpanSesi(e) {
    e.preventDefault();
    api('simpanSesi', { ID_Sesi_Exam: $('ssId').value, Nama_Peperiksaan: $('ssNama').value, Tahun: $('ssTahun').value, Darjah_Terlibat: $('ssDarjah').value, Tarikh_Mula: $('ssMula').value, Tarikh_Tamat: $('ssTamat').value, Markah_Penuh: $('ssPenuh').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 6000); if (r.ok) { tutupModal('modalSesi'); muatTetapanExam(); }
    });
  }
  function tukarStatus(sel) {
    const id = sel.getAttribute('data-id'), baru = sel.value, lama = sel.getAttribute('data-lama');
    if (baru === lama) return;
    const nota = baru === 'Diterbitkan' ? 'Ibu bapa akan dapat melihat dan mencetak slip (kecuali pelajar yang ditahan). Skala gred akan dikunci.' : baru === 'Dikunci' ? 'Guru tidak lagi boleh mengubah markah. Skala gred akan dikunci.' : 'Guru boleh mengubah markah semula dan skala gred dibuka semula.';
    S.sahkan('Tukar status ' + id + ' kepada "' + baru + '"? ' + nota, { tajuk: 'Tukar Status Sesi', butang: 'Tukar' }).then(function (ya) {
      if (!ya) { sel.value = lama; return; }
      api('tukarStatusSesi', { id: id, status: baru }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 6000); muatTetapanExam(); });
    });
  }
  function padamSesi(id) {
    const s = st.sesi.find(function (x) { return x.ID_Sesi_Exam === id; });
    S.sahkan('Padam sesi ' + (s ? s.Nama_Peperiksaan : id) + '? Semua rekod markah dalam sesi ini turut dipadam dan tidak boleh dipulihkan.', { tajuk: 'Padam Sesi', butang: 'Padam', bahaya: true }).then(function (ya) {
      if (!ya) return;
      api('padamSesi', { id: id }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000); muatTetapanExam(); });
    });
  }
  function paparSubjek() {
    $('tbodySubjek').innerHTML = st.subjek.map(function (s) {
      return '<tr><td><b>' + esc(s.Kod_Subjek) + '</b></td><td>' + esc(s.Nama_Subjek) + (s.Nama_Jawi ? ' <span lang="ar" class="jawi-kecil">' + esc(s.Nama_Jawi) + '</span>' : '') + '</td><td>' + esc(s.Kategori) + (s.Jenis_Nilai === 'Gred' ? ' <span class="badge b-tunggu">Gred</span>' : '') + '</td><td>' + (s.Status === 'Aktif' ? '<span class="badge b-aktif">Aktif</span>' : '<span class="badge b-gantung">Tidak Aktif</span>') + '</td>' +
        '<td><div class="baris-btn"><button type="button" class="btn btn-outline btn-sm" data-aksi="subjek-edit" data-kod="' + esc(s.Kod_Subjek) + '">Edit</button><button type="button" class="btn btn-bahaya btn-sm" data-aksi="subjek-padam" data-kod="' + esc(s.Kod_Subjek) + '">Padam</button></div></td></tr>';
    }).join('') || kosong(5, 'Tiada subjek.');
  }
  function bukaSubjek(s) {
    $('tajukModalSubjek').textContent = s ? 'Kemaskini Subjek' : 'Tambah Subjek';
    $('sbBaharu').value = s ? '' : 'ya'; $('sbKod').value = s ? s.Kod_Subjek : ''; $('sbKod').disabled = !!s;
    $('sbNama').value = s ? s.Nama_Subjek : ''; $('sbJawi').value = s ? (s.Nama_Jawi || '') : ''; $('sbJenis').value = s ? s.Jenis_Nilai : 'Markah'; $('sbKategori').value = s ? s.Kategori : 'Dalaman'; $('sbStatus').value = s ? s.Status : 'Aktif';
    bukaModal('modalSubjek');
  }
  function simpanSubjek(e) {
    e.preventDefault();
    api('simpanSubjek', { baharu: $('sbBaharu').value === 'ya', Kod_Subjek: $('sbKod').value, Nama_Subjek: $('sbNama').value, Kategori: $('sbKategori').value, Status: $('sbStatus').value, Nama_Jawi: $('sbJawi').value, Jenis_Nilai: $('sbJenis').value }).then(function (r) {
      notif(r.mesej, r.ok ? 'ok' : 'ralat', 6000); if (r.ok) { tutupModal('modalSubjek'); muatTetapanExam(); }
    });
  }
  function padamSubjek(kod) {
    S.sahkan('Padam subjek ' + kod + '? Jika subjek telah digunakan dalam markah, ia tidak boleh dipadam (tukar kepada Tidak Aktif).', { tajuk: 'Padam Subjek', butang: 'Padam', bahaya: true }).then(function (ya) {
      if (!ya) return;
      api('padamSubjek', { kod: kod }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 7000); muatTetapanExam(); });
    });
  }
  function paparSkala() {
    $('tbodySkala').innerHTML = st.skalaEdit.map(function (g, i) {
      return '<tr><td><input class="form-control in-skala" data-i="' + i + '" data-f="Nama_Gred" maxlength="25" value="' + esc(g.Nama_Gred) + '" aria-label="Nama gred"></td>' +
        '<td><input class="form-control in-skala" data-i="' + i + '" data-f="Markah_Min" type="number" min="0" max="100" step="0.5" value="' + esc(g.Markah_Min) + '" aria-label="Markah minimum" style="max-width:110px;"></td>' +
        '<td><input class="form-control in-skala" data-i="' + i + '" data-f="Keterangan" maxlength="40" value="' + esc(g.Keterangan) + '" aria-label="Keterangan"></td>' +
        '<td><input type="checkbox" class="sel-pilih in-skala-lulus" data-i="' + i + '"' + (g.Lulus === 'Ya' ? ' checked' : '') + ' aria-label="Lulus"></td>' +
        '<td><button type="button" class="btn btn-bahaya btn-sm" data-aksi="skala-buang" data-i="' + i + '">Buang</button></td></tr>';
    }).join('') || kosong(5, 'Tiada baris. Tekan Tambah Baris atau isi contoh.');
  }
  function simpanSkala() {
    api('simpanSkala', { data: st.skalaEdit }).then(function (r) { notif(r.mesej, r.ok ? 'ok' : 'ralat', 8000); if (r.ok) muatTetapanExam(); tabExam('skala'); });
  }

  /* ===================== KEPUTUSAN ANAK (IBU BAPA) ===================== */
  function muatKeputusanSaya() {
    api('keputusanSaya').then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat');
      st.kep = r;
      const k = $('kandunganKeputusanSaya');
      if (!r.anak.length) { k.innerHTML = '<div class="card"><div class="kotak-nota">Tiada anak dipautkan kepada akaun anda lagi. Sila hubungi pejabat sekolah.</div></div>'; return; }
      k.innerHTML = r.anak.map(function (a) {
        let isi;
        if (a.Ditahan) isi = '<div class="kotak-nota"><b>Keputusan tidak dapat dipaparkan.</b><br>' + esc(a.Sebab) + '</div>';
        else if (!a.Slip.length) isi = '<div class="kotak-info">Belum ada keputusan peperiksaan yang diterbitkan untuk anak anda.</div>';
        else isi = a.Slip.map(function (x, i) {
          return '<div style="margin-bottom:18px;"><div class="baris-btn" style="justify-content:space-between; align-items:center; margin:10px 0 6px;"><h4 style="margin:0;">' + esc(x.Peperiksaan) + ' (' + esc(x.Tahun) + ') <span class="teks-kecil">| Darjah ' + esc(x.Darjah) + ' ' + esc(x.Kelas) + '</span></h4><button type="button" class="btn btn-aksen btn-sm" data-aksi="kep-cetak" data-a="' + esc(a.ID_Pelajar) + '" data-i="' + i + '">Cetak Slip (A4)</button></div>' +
            '<div class="table-responsive"><table><thead><tr><th>Subjek</th><th>Markah</th><th>Gred</th><th>Keterangan</th></tr></thead><tbody>' +
            x.Subjek.map(function (s) { return '<tr><td>' + esc(s.Nama) + '</td><td>' + esc(s.Markah) + '</td><td><b>' + esc(s.Gred) + '</b></td><td>' + esc(s.Keterangan) + '</td></tr>'; }).join('') +
            '<tr class="baris-jumlah"><td>Jumlah / Peratus</td><td colspan="3">' + dua0(x.Jumlah) + ' / ' + dua0(x.JumlahPenuh) + ' (' + dua0(x.Purata) + '%) | Gred keseluruhan: <b>' + esc(x.Gred) + '</b> | Kedudukan: ' + (x.Kedudukan ? esc(x.Kedudukan) + ' daripada ' + esc(x.JumlahPelajar) : '-') + '</td></tr></tbody></table></div>' +
            (x.Ulasan ? '<p class="teks-kecil" style="margin-top:6px;">Ulasan guru: ' + esc(x.Ulasan) + '</p>' : '') + '</div>';
        }).join('');
        const label = a.Status_Pelajar === 'Tamat' ? 'Tamat sekolah (kelas terakhir: Darjah ' + a.Darjah + ' ' + a.Kelas + ')' : a.Status_Pelajar === 'Berpindah' ? 'Berpindah sekolah (kelas terakhir: Darjah ' + a.Darjah + ' ' + a.Kelas + ')' : 'Darjah ' + a.Darjah + ' ' + a.Kelas;
        return '<div class="card"><div class="card-header"><h3>' + esc(a.Nama_Pelajar) + '</h3><span class="teks-kecil">' + esc(label) + '</span></div>' + (a.Slip.length > 1 ? '<p class="teks-kecil" style="margin:0 0 6px;">' + a.Slip.length + ' keputusan peperiksaan (terkini dahulu), termasuk tahun-tahun lepas.</p>' : '') + isi + '</div>';
      }).join('');
    });
  }
  function cetakKeputusan(idPelajar, i) {
    const a = st.kep && st.kep.anak.find(function (x) { return x.ID_Pelajar === idPelajar; });
    if (!a || !a.Slip[i]) return;
    const sl = a.Slip[i];
    denganGambar([sl], function (gambar, murid) { S.cetak(htmlSlip(sl, st.kep.sekolah, 'Diterbitkan', new Date().toLocaleDateString('sv-SE'), gambar, murid[sl.ID_Pelajar]), 'Slip Peperiksaan'); });
  }

  /* ===================== JADUAL MARKAH KESELURUHAN (DARJAH / KELAS) ===================== */
  function muatJadualHalaman() {
    muatPilihan('jmSesi', 'jmKelasTersembunyi', function () {
      const darjah = Array.from(new Set(st.kelas.map(function (k) { return k.Darjah; }))).sort(function (a, b) { return Number(a) - Number(b) || (a < b ? -1 : 1); });
      pilihan($('jmDarjah'), darjah.map(function (d) { return [d, 'Darjah ' + d]; }), $('jmDarjah').value);
      isiKelasJadual();
    });
  }
  function isiKelasJadual() {
    const d = $('jmDarjah').value;
    const senarai = st.kelas.filter(function (k) { return k.Darjah === d; });
    pilihan($('jmKelas'), [['', 'Semua kelas dalam darjah']].concat(senarai.map(function (k) { return [k.Kelas, k.Kunci + ' (' + k.Bil + ' pelajar)']; })), $('jmKelas').value);
  }
  function nilaiSubjek(v) { return v === undefined || v === null ? '' : v; }
  function kedTeks(k, n) { return k ? k + ' / ' + n : '-'; }
  function susunPelajar(senarai, ikut, medan) {
    return senarai.slice().sort(function (a, b) {
      if (ikut === 'nama') return a.Nama_Pelajar < b.Nama_Pelajar ? -1 : 1;
      const ka = a[medan] || 1e9, kb = b[medan] || 1e9;
      return ka - kb || (a.Nama_Pelajar < b.Nama_Pelajar ? -1 : 1);
    });
  }
  /** Semua pelajar yang dipaparkan, digabungkan dan disusun mengikut kedudukan darjah. */
  function gabungDarjah(r) {
    const semua = [];
    r.kelas.forEach(function (k) { k.pelajar.forEach(function (p) { semua.push(p); }); });
    return susunPelajar(semua, 'kedudukan', 'kedudukanDarjah');
  }
  function jadualHtml(r, pelajar, nKelas, nDarjah, denganKelas, cetak) {
    const ths = '<th>Bil</th><th>No. Matrik</th><th class="kol-nama">Nama Pelajar</th>' + (denganKelas ? '<th>Kelas</th>' : '') +
      r.subjek.map(function (x) { return '<th class="th-subjek" title="' + esc(x.Kod) + '">' + esc(x.Nama) + '</th>'; }).join('') +
      '<th>Jumlah</th><th>%</th><th>Gred</th><th>Kedudukan Kelas</th><th>Kedudukan Darjah</th>';
    const isi = pelajar.map(function (p, i) {
      const nk = typeof nKelas === 'function' ? nKelas(p) : nKelas;
      return '<tr><td>' + (i + 1) + '</td><td>' + esc(p.No_Matrik) + '</td><td class="kol-nama">' + esc(p.Nama_Pelajar) + '</td>' + (denganKelas ? '<td>' + esc(p.Kelas) + '</td>' : '') +
        r.subjek.map(function (x) { const v = nilaiSubjek(p.markah[x.Kod]); return '<td class="c">' + (v === '' ? '-' : esc(v)) + '</td>'; }).join('') +
        '<td class="c">' + (p.purata === null ? '-' : dua0(p.jumlah)) + '</td><td class="c">' + (p.purata === null ? '-' : dua(p.purata)) + '</td><td class="c"><b>' + esc(p.gred || '-') + '</b></td>' +
        '<td class="c">' + kedTeks(p.kedudukanKelas, nk) + '</td><td class="c"><b>' + kedTeks(p.kedudukanDarjah, nDarjah) + '</b></td></tr>';
    }).join('') || '<tr><td colspan="' + (r.subjek.length + (denganKelas ? 9 : 8)) + '">Tiada pelajar.</td></tr>';
    return '<div class="table-responsive"><table class="' + (cetak ? 'jadual-cetak-markah' : 'jadual-markah') + '"><thead><tr>' + ths + '</tr></thead><tbody>' + isi + '</tbody></table></div>';
  }
  function statHtml(t) {
    const gred = Object.keys(t.gred).map(function (g) { return esc(g) + ': ' + t.gred[g]; }).join(' | ');
    return 'Pelajar: <b>' + t.bilPelajar + '</b> | Berkedudukan (ada markah): <b>' + t.bilBerkedudukan + '</b> | Lulus: <b>' + t.lulus + '</b>' +
      ' | Purata: <b>' + (t.purata === null ? '-' : dua(t.purata) + '%') + '</b> | Tertinggi: <b>' + (t.tertinggi === null ? '-' : dua(t.tertinggi) + '%') + '</b>' + (gred ? '<br>Taburan gred: ' + gred : '');
  }
  function petaBilKelas(r) { const m = {}; r.kelas.forEach(function (k) { m[k.Kelas] = k.statistik.bilBerkedudukan; }); return function (p) { return m[p.Kelas]; }; }
  function muatJadual() {
    if (!$('jmSesi').value || !$('jmDarjah').value) return notif('Pilih peperiksaan dan darjah.', 'ralat');
    api('jadualMarkah', { sesi: $('jmSesi').value, darjah: $('jmDarjah').value, kelas: $('jmKelas').value }).then(function (r) {
      if (!r.ok) return notif(r.mesej, 'ralat', 8000);
      st.jm = r;
      paparJadual();
    });
  }
  function paparJadual() {
    const r = st.jm; if (!r) return;
    const ikut = $('jmSusun').value, nD = r.darjahStatistik.bilBerkedudukan;
    let h = '<div class="kotak-info"><b>' + esc(r.sesi.Nama_Peperiksaan) + ' ' + esc(r.sesi.Tahun) + '</b> | Darjah <b>' + esc(r.darjah) + '</b> (' + r.bilKelasDarjah + ' kelas) | Markah penuh setiap subjek: ' + esc(r.sesi.Markah_Penuh) + ' | Status: <b>' + esc(r.sesi.Status_Kunci) + '</b><br>' +
      '<b>Keseluruhan darjah:</b> ' + statHtml(r.darjahStatistik) + '<br><span class="teks-kecil">Kedudukan dikira daripada peratus keseluruhan. Penyebut ialah bilangan pelajar yang mempunyai markah (kelas atau darjah). Markah sama menerima kedudukan yang sama.' + (r.semuaKelasDipapar ? '' : ' Hanya kelas yang anda dibenarkan dipaparkan; kedudukan darjah tetap dikira daripada semua kelas.') + '</span></div>';
    if (r.kelas.length > 1) {
      h += '<h4 class="tajuk-darjah">Kedudukan Keseluruhan Darjah ' + esc(r.darjah) + '</h4>' + jadualHtml(r, ikut === 'nama' ? susunPelajar(gabungDarjah(r), 'nama') : gabungDarjah(r), petaBilKelas(r), nD, true, false);
    }
    r.kelas.forEach(function (k) {
      h += '<h4 class="tajuk-darjah">Kelas ' + esc(k.Kunci) + ' <span class="teks-kecil">| Guru kelas: ' + esc(k.Guru_Kelas || '-') + '</span></h4><p class="teks-kecil" style="margin:0 0 6px;">' + statHtml(k.statistik) + '</p>' +
        jadualHtml(r, susunPelajar(k.pelajar, ikut, 'kedudukanKelas'), k.statistik.bilBerkedudukan, nD, false, false);
    });
    $('jmKandungan').innerHTML = h;
    $('btnJmCetak').disabled = false; $('btnJmExcel').disabled = false;
  }
  function cetakJadual() {
    const r = st.jm; if (!r) return notif('Papar jadual markah terlebih dahulu.', 'ralat');
    const ikut = $('jmSusun').value, nD = r.darjahStatistik.bilBerkedudukan;
    const kepala = function (tajuk, stat) {
      return '<div class="jm-kepala"><b>' + esc(r.sekolah) + '</b><br>JADUAL MARKAH ' + esc(r.sesi.Nama_Peperiksaan) + ' ' + esc(r.sesi.Tahun) + ' | ' + tajuk + '</div><div class="jm-stat">' + statHtml(stat) + '</div>';
    };
    const kaki = '<div class="jm-kaki">Kedudukan: x / bilangan pelajar yang mempunyai markah. Status sesi: ' + esc(r.sesi.Status_Kunci) + '. Dicetak ' + esc(tarikhPanjang(r.tarikhCetak)) + '. SULIT.</div>';
    let h = '<style>@page { size: A4 landscape; margin: 0; } .jm-a4 { width: 277mm; max-width: 100%; font-family: Arial, sans-serif; font-size: 8pt; } .jm-kepala { text-align: center; font-size: 10pt; margin-bottom: 4px; } .jm-stat { font-size: 7.5pt; margin-bottom: 4px; } .jm-kaki { font-size: 7pt; margin-top: 4px; } .jadual-cetak-markah { width: 100%; border-collapse: collapse; } .jadual-cetak-markah th, .jadual-cetak-markah td { border: 1px solid #555; padding: 2px 3px; font-size: 7.5pt; } .jadual-cetak-markah th { background: #eee; } .jadual-cetak-markah td.c { text-align: center; } .jadual-cetak-markah thead { display: table-header-group; } .jadual-cetak-markah tr { page-break-inside: avoid; } @media print { .jm-a4 { width: auto; } }</style>';
    if (r.kelas.length > 1) h += '<div class="halaman-a4 jm-a4">' + kepala('KESELURUHAN DARJAH ' + esc(r.darjah), r.darjahStatistik) + jadualHtml(r, ikut === 'nama' ? susunPelajar(gabungDarjah(r), 'nama') : gabungDarjah(r), petaBilKelas(r), nD, true, true) + kaki + '</div>';
    r.kelas.forEach(function (k) {
      h += '<div class="halaman-a4 jm-a4">' + kepala('KELAS ' + esc(k.Kunci) + ' | Guru kelas: ' + esc(k.Guru_Kelas || '-'), k.statistik) + jadualHtml(r, susunPelajar(k.pelajar, ikut, 'kedudukanKelas'), k.statistik.bilBerkedudukan, nD, false, true) + kaki + '</div>';
    });
    S.cetak(h, 'Jadual Markah Darjah ' + r.darjah);
  }
  function barisExcel(r, pelajar, nKelas, nD, denganKelas) {
    const tajuk = ['Bil', 'No. Matrik', 'Nama Pelajar'].concat(denganKelas ? ['Kelas'] : []).concat(r.subjek.map(function (x) { return x.Kod; }))
      .concat(['Jumlah', 'Peratus (%)', 'Gred', 'Kedudukan Kelas', 'Bil. Pelajar Kelas', 'Kedudukan Darjah', 'Bil. Pelajar Darjah']);
    return [tajuk].concat(pelajar.map(function (p, i) {
      const nk = typeof nKelas === 'function' ? nKelas(p) : nKelas;
      return [i + 1, p.No_Matrik, p.Nama_Pelajar].concat(denganKelas ? [p.Kelas] : []).concat(r.subjek.map(function (x) { return nilaiSubjek(p.markah[x.Kod]); }))
        .concat([p.purata === null ? '' : p.jumlah, p.purata === null ? '' : p.purata, p.gred || '', p.kedudukanKelas || '', nk, p.kedudukanDarjah || '', nD]);
    }));
  }
  function namaHelaian(n, guna) {
    let a = String(n).replace(/[\[\]:*?\/\\]/g, ' ').substring(0, 31).trim() || 'Helaian', b = a, i = 2;
    while (guna[b]) { b = a.substring(0, 28) + ' ' + i++; }
    guna[b] = true; return b;
  }
  function selCsvJm(v) { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }
  function muatTurunExcel() {
    const r = st.jm; if (!r) return notif('Papar jadual markah terlebih dahulu.', 'ralat');
    const ikut = $('jmSusun').value, nD = r.darjahStatistik.bilBerkedudukan;
    const helaian = [];
    if (r.kelas.length > 1) helaian.push(['Darjah ' + r.darjah, barisExcel(r, ikut === 'nama' ? susunPelajar(gabungDarjah(r), 'nama') : gabungDarjah(r), petaBilKelas(r), nD, true)]);
    r.kelas.forEach(function (k) { helaian.push([k.Kunci, barisExcel(r, susunPelajar(k.pelajar, ikut, 'kedudukanKelas'), k.statistik.bilBerkedudukan, nD, false)]); });
    const namaFail = ('markah-' + r.sesi.Nama_Peperiksaan + '-' + r.sesi.Tahun + '-darjah-' + r.darjah + ($('jmKelas').value ? '-' + $('jmKelas').value : '')).replace(/[^A-Za-z0-9_-]+/g, '-').toLowerCase();
    const tulisCsv = function () {
      const csv = '\uFEFF' + helaian.map(function (h) { return [[h[0]]].concat(h[1]).map(function (b) { return b.map(selCsvJm).join(','); }).join('\r\n'); }).join('\r\n\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = namaFail + '.csv'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      notif('Fail Excel tidak dapat dijana (xlsx.mini.min.js tiada). Fail CSV dimuat turun; ia boleh dibuka dengan Excel.', 'ok', 8000);
    };
    const muatXlsx = window.XLSX ? Promise.resolve() : new Promise(function (ok, gagal) {
      const sk = document.createElement('script'); sk.src = 'xlsx.mini.min.js'; sk.onload = ok; sk.onerror = gagal; document.head.appendChild(sk);
    });
    muatXlsx.then(function () {
      if (!window.XLSX || !XLSX.utils || !XLSX.writeFile) return tulisCsv();
      const wb = XLSX.utils.book_new(), guna = {};
      helaian.forEach(function (h) {
        const ws = XLSX.utils.aoa_to_sheet(h[1]);
        ws['!cols'] = h[1][0].map(function (t, i) { return { wch: i === 2 ? 34 : Math.max(6, String(t).length + 2) }; });
        XLSX.utils.book_append_sheet(wb, ws, namaHelaian(h[0], guna));
      });
      XLSX.writeFile(wb, namaFail + '.xlsx');
      notif('Fail Excel dimuat turun (' + helaian.length + ' helaian). Fail ini mengandungi data peribadi pelajar; simpan dengan selamat.', 'ok', 7000);
    }).catch(tulisCsv);
  }

  /* ===================== PENDAFTARAN KE DALAM SISTEM ===================== */
  S.halaman.Markah = muatMarkahHalaman; S.halaman.SlipExam = muatSlipHalaman; S.halaman.TetapanExam = muatTetapanExam; S.halaman.KeputusanSaya = muatKeputusanSaya; S.halaman.JadualMarkah = muatJadualHalaman;
  Object.assign(S.aksi, {
    'mk-muat': muatMarkah, 'mk-simpan': simpanMarkah,
    'sl-muat': muatSlip, 'sl-cetak-pilih': function () { cetakPilihan(false); }, 'sl-cetak-semua': function () { cetakPilihan(true); },
    'sl-satu': function (el) { cetakSlip($('slSesi').value, [el.getAttribute('data-id')]); },
    'tab-exam': function (el) { tabExam(el.getAttribute('data-tab')); },
    'sesi-baharu': function () { bukaSesi(null); },
    'sesi-edit': function (el) { bukaSesi(st.sesi.find(function (s) { return s.ID_Sesi_Exam === el.getAttribute('data-id'); })); },
    'sesi-padam': function (el) { padamSesi(el.getAttribute('data-id')); },
    'subjek-baharu': function () { bukaSubjek(null); },
    'subjek-edit': function (el) { bukaSubjek(st.subjek.find(function (s) { return s.Kod_Subjek === el.getAttribute('data-kod'); })); },
    'subjek-padam': function (el) { padamSubjek(el.getAttribute('data-kod')); },
    'skala-baris': function () { st.skalaEdit.push({ Nama_Gred: '', Markah_Min: '', Keterangan: '', Lulus: 'Ya' }); paparSkala(); },
    'skala-buang': function (el) { st.skalaEdit.splice(parseInt(el.getAttribute('data-i'), 10), 1); paparSkala(); },
    'skala-templat': function (el) { st.skalaEdit = (el.getAttribute('data-templat') === 'mumtaz' ? SKALA_MUMTAZ : SKALA_AE).map(function (g) { return Object.assign({}, g); }); paparSkala(); },
    'skala-simpan': simpanSkala,
    'jm-muat': muatJadual, 'jm-cetak': cetakJadual, 'jm-excel': muatTurunExcel,
    'kep-cetak': function (el) { cetakKeputusan(el.getAttribute('data-a'), parseInt(el.getAttribute('data-i'), 10)); }
  });
  $('mkBody').addEventListener('input', function (e) { if (e.target.classList.contains('in-markah')) kiraSemua(); });
  $('mkBody').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !e.target.classList.contains('in-markah')) return;
    e.preventDefault();
    const tr = e.target.closest('tr'), kod = e.target.getAttribute('data-kod');
    const seterusnya = tr.nextElementSibling && tr.nextElementSibling.querySelector('.in-markah[data-kod="' + kod + '"]');
    if (seterusnya) { seterusnya.focus(); seterusnya.select(); }
  });
  $('tbodySesi').addEventListener('change', function (e) { if (e.target.classList.contains('sel-status-sesi')) tukarStatus(e.target); });
  $('tbodySkala').addEventListener('input', function (e) {
    const i = parseInt(e.target.getAttribute('data-i'), 10);
    if (isNaN(i) || !st.skalaEdit[i]) return;
    if (e.target.classList.contains('in-skala-lulus')) st.skalaEdit[i].Lulus = e.target.checked ? 'Ya' : 'Tidak';
    else st.skalaEdit[i][e.target.getAttribute('data-f')] = e.target.value;
  });
  $('tbodySkala').addEventListener('change', function (e) {
    const i = parseInt(e.target.getAttribute('data-i'), 10);
    if (!isNaN(i) && st.skalaEdit[i] && e.target.classList.contains('in-skala-lulus')) st.skalaEdit[i].Lulus = e.target.checked ? 'Ya' : 'Tidak';
  });
  $('pilihSemuaSlip').addEventListener('change', function () { const v = this.checked; document.querySelectorAll('.pilih-slip:not(:disabled)').forEach(function (e) { e.checked = v; }); });
  $('jmDarjah').addEventListener('change', function () { isiKelasJadual(); });
  $('jmSusun').addEventListener('change', paparJadual);
  $('borangSesi').addEventListener('submit', simpanSesi);
  $('borangSubjek').addEventListener('submit', simpanSubjek);
  ['ssNama', 'ssDarjah', 'sbKod'].forEach(function (id) { $(id).addEventListener('input', function () { const s = this.selectionStart; this.value = this.value.toUpperCase(); try { this.setSelectionRange(s, s); } catch (x) {} }); });
  ['modalSesi', 'modalSubjek'].forEach(function (id) { $(id).addEventListener('click', function (e) { if (e.target === $(id)) tutupModal(id); }); });
})();
