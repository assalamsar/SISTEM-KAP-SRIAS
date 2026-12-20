/**
 * Kandungan rujukan pengguna: Notis Privasi (PDPA 2010), Terma & Syarat, Soalan Lazim, Versi.
 * Nota untuk pihak sekolah: kandungan ini ialah templat kerja. Sila semak bersama penasihat
 * undang-undang sekolah dan kemaskini butiran Pegawai Perlindungan Data dalam Tetapan Sistem.
 */
window.KANDUNGAN = (function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function blokDPO(info, bm) {
    const d = (info && info.dpo) || {};
    const nama = d.nama || (bm ? 'Belum ditetapkan (hubungi pejabat sekolah)' : 'Not yet designated (contact the school office)');
    const baris = [
      '<strong>' + (bm ? 'Pegawai Perlindungan Data' : 'Data Protection Officer') + ':</strong> ' + esc(nama)
    ];
    if (d.emel) baris.push('<strong>' + (bm ? 'Emel' : 'Email') + ':</strong> ' + esc(d.emel));
    if (d.telefon) baris.push('<strong>' + (bm ? 'Telefon' : 'Telephone') + ':</strong> ' + esc(d.telefon));
    if (info && info.alamat) baris.push('<strong>' + (bm ? 'Alamat' : 'Address') + ':</strong> ' + esc(info.alamat));
    return '<div class="kotak-nota">' + baris.join('<br>') + '</div>';
  }

  function privasiMS(info) {
    const v = esc((info && info.versiNotis) || '');
    return `
<p class="meta">Versi notis: ${v} &nbsp;|&nbsp; Dikeluarkan di bawah Akta Perlindungan Data Peribadi 2010 (Akta 709) dan pindaannya.</p>

<h4>1. Pengguna data</h4>
<p>Sekolah Rendah Islam As Salam (&ldquo;Sekolah&rdquo;) ialah pengguna data bagi data peribadi yang diproses melalui sistem ini. Notis ini dikeluarkan menurut Prinsip Notis dan Pilihan serta menjelaskan cara data anda dikendalikan.</p>

<h4>2. Data peribadi yang dikumpul</h4>
<ul>
<li>Identiti dan perhubungan: nama penuh, ID pengguna (dicipta sendiri semasa pendaftaran), alamat emel, No. telefon.</li>
<li>Maklumat akaun: peranan (Admin, Guru, Ibu Bapa / Penjaga), kelas seliaan, status akaun, kata laluan (disimpan dalam bentuk hash, bukan teks asal).</li>
<li>Bagi ibu bapa / penjaga: nama dan darjah pelajar di bawah jagaan bagi tujuan pengesahan, serta rekod pelajar yang dipautkan oleh Sekolah.</li>
<li>Rekod penggunaan: masa log masuk, tindakan dalam sistem (log audit), tarikh dan versi persetujuan anda.</li>
<li>Rekod akademik dan yuran pelajar apabila modul berkaitan diaktifkan.</li>
</ul>

<h4>3. Tujuan pemprosesan</h4>
<ul>
<li>Mendaftar, mengesahkan dan mengurus akaun pengguna.</li>
<li>Pengurusan pelajar, yuran, kewangan sekolah, peperiksaan dan keputusan UPKK.</li>
<li>Komunikasi rasmi antara Sekolah, guru dan ibu bapa / penjaga, termasuk peringatan yuran dan pemberitahuan melalui WhatsApp (boleh dihentikan oleh pengguna dalam Profil &amp; Privasi; penjaga tanpa akaun boleh memohon melalui pejabat sekolah).</li>
<li>Keselamatan sistem, pencegahan penyalahgunaan dan pemeriksaan audit.</li>
<li>Pematuhan keperluan undang-undang dan arahan pihak berkuasa yang berkaitan.</li>
</ul>
<p>Data anda tidak digunakan untuk pemasaran dan tidak dijual kepada mana-mana pihak.</p>

<h4>4. Persetujuan dan akibat tidak memberikan data</h4>
<p>Pendaftaran akaun memerlukan persetujuan nyata anda melalui kotak persetujuan yang tidak ditanda terlebih dahulu. Jika data wajib tidak diberikan, akaun tidak dapat didaftarkan atau diaktifkan. Anda boleh menarik balik persetujuan pada bila-bila masa melalui bahagian Profil &amp; Privasi; penarikan balik boleh menyebabkan akaun ditutup kerana data tersebut perlu bagi operasi sistem.</p>

<h4>5. Pendedahan kepada pihak ketiga</h4>
<ul>
<li>Data hanya diakses oleh pengguna yang dibenarkan mengikut peranan: Admin, guru bagi kelas seliaan mereka, dan ibu bapa bagi anak mereka sahaja.</li>
<li>Platform Google (Google Workspace / Apps Script / Drive) digunakan sebagai pemproses data untuk menyimpan pangkalan data dan sandaran.</li>
<li>Peringatan yuran dihantar oleh pentadbir melalui aplikasi WhatsApp sendiri (pautan WhatsApp). Kandungan mesej dan no. telefon penerima diproses oleh WhatsApp (Meta) sebagai penyedia perkhidmatan komunikasi; pemprosesan boleh berlaku di luar Malaysia.</li>
<li>GitHub hanya menghos fail paparan statik (halaman web dan imej) dan tidak menerima data peribadi pengguna.</li>
<li>Pendedahan kepada pihak berkuasa hanya dibuat apabila dikehendaki atau dibenarkan oleh undang-undang.</li>
</ul>

<h4>6. Pemindahan data ke luar Malaysia</h4>
<p>Pelayan Google mungkin terletak di luar Malaysia. Dengan memberi persetujuan, anda memahami bahawa data anda boleh diproses dan disimpan di luar Malaysia. Sekolah mengambil langkah munasabah supaya perlindungan yang setara dikekalkan.</p>

<h4>7. Keselamatan data</h4>
<ul>
<li>Kata laluan disimpan sebagai hash bergaram dengan pusingan berulang; kata laluan asal tidak boleh dilihat oleh sesiapa.</li>
<li>Kawalan akses berasaskan peranan, tamat sesi automatik, penguncian akaun selepas percubaan log masuk gagal berulang, dan pelogan audit.</li>
<li>Maklumat dikumpul mengikut keperluan sahaja: No. Kad Pengenalan pengguna tidak diminta semasa pendaftaran.</li>
<li>Sandaran pangkalan data disimpan dalam Google Drive pentadbir sekolah dengan akses terhad.</li>
<li>Jika berlaku pelanggaran data peribadi, Sekolah akan memaklumkan Pesuruhjaya Perlindungan Data Peribadi dan pengguna terjejas mengikut keperluan undang-undang.</li>
</ul>
<p>Anda juga berperanan menjaga kerahsiaan kata laluan dan tidak berkongsi akaun.</p>

<h4>8. Penyimpanan data</h4>
<p>Data disimpan selama diperlukan bagi tujuan di atas atau sepanjang tempoh yang dikehendaki oleh undang-undang. Log audit disimpan mengikut tempoh yang ditetapkan Sekolah (lalai 2 tahun). Log peringatan WhatsApp disimpan mengikut tempoh yang sama dengan log audit. Permohonan pendaftaran yang ditolak dipadam secara berkala (lalai 90 hari). Data yang tidak lagi diperlukan dipadam atau dinyahkenalpastikan.</p>

<h4>9. Hak anda</h4>
<p>Anda berhak untuk: mengakses data peribadi anda; meminta pembetulan; menarik balik persetujuan; meminta penghapusan atau had pemprosesan; meminta salinan data (kebolehpindahan data); dan membuat aduan. Selepas log masuk, bahagian <em>Profil &amp; Privasi</em> membolehkan anda melihat dan memuat turun data anda, mengedit maklumat profil, serta memadam akaun anda. Bagi permintaan lain, hubungi Pegawai Perlindungan Data sekolah (butiran di bawah); sekolah akan menjawab dalam tempoh 21 hari. Anda juga boleh mengemukakan aduan kepada Jabatan Perlindungan Data Peribadi Malaysia.</p>

<h4>10. Data pelajar dan kanak-kanak</h4>
<p>Data pelajar yang berumur di bawah 18 tahun diproses berdasarkan persetujuan dan tanggungjawab ibu bapa atau penjaga yang berdaftar. Hanya ibu bapa / penjaga yang dipautkan dan guru berkaitan boleh melihat rekod pelajar tersebut.</p>

<h4>11. Hubungi kami</h4>
${blokDPO(info, true)}

<h4>12. Bahasa</h4>
<p>Notis ini disediakan dalam Bahasa Melayu dan Bahasa Inggeris. Jika terdapat percanggahan, versi Bahasa Melayu diguna pakai.</p>`;
  }

  function privasiEN(info) {
    const v = esc((info && info.versiNotis) || '');
    return `
<p class="meta">Notice version: ${v} &nbsp;|&nbsp; Issued under the Personal Data Protection Act 2010 (Act 709), as amended.</p>

<h4>1. Data user</h4>
<p>Sekolah Rendah Islam As Salam (the &ldquo;School&rdquo;) is the data user for personal data processed through this system. This notice is issued under the Notice and Choice Principle.</p>

<h4>2. Personal data collected</h4>
<ul>
<li>Identity and contact: full name, user ID (created by you at registration), email address, telephone number.</li>
<li>Account information: role (Admin, Teacher, Parent / Guardian), assigned class, account status, password (stored only as a hash).</li>
<li>For parents / guardians: the name and grade of the student in your care for verification, and student records linked by the School.</li>
<li>Usage records: login time, actions in the system (audit log), date and version of your consent.</li>
<li>Student academic and fee records once the relevant modules are enabled.</li>
</ul>

<h4>3. Purposes</h4>
<ul>
<li>Registering, verifying and managing user accounts.</li>
<li>Student, fee, school finance, examination and UPKK result management.</li>
<li>Official communication between the School, teachers and parents / guardians, including fee reminders and notices via WhatsApp (which users may stop under Profile &amp; Privacy; guardians without an account may ask the school office).</li>
<li>System security, misuse prevention and audit.</li>
<li>Compliance with legal requirements and lawful requests from authorities.</li>
</ul>
<p>Your data is not used for marketing and is not sold.</p>

<h4>4. Consent and consequences of not providing data</h4>
<p>Registration requires your explicit consent through an unticked consent box. If mandatory data is not provided, the account cannot be registered or activated. You may withdraw consent at any time under Profile &amp; Privacy; withdrawal may result in account closure because the data is necessary to operate the system.</p>

<h4>5. Disclosure to third parties</h4>
<ul>
<li>Access is restricted by role: Admin; teachers for their assigned classes; parents for their own children only.</li>
<li>Google (Workspace / Apps Script / Drive) acts as data processor for the database and backups.</li>
<li>Fee reminders are sent by the administrator through their own WhatsApp application (WhatsApp link). The message content and recipient telephone number are processed by WhatsApp (Meta) as a communication service provider, possibly outside Malaysia.</li>
<li>GitHub only hosts static web files (pages and images) and receives no user personal data.</li>
<li>Disclosure to authorities is made only where required or permitted by law.</li>
</ul>

<h4>6. Transfers outside Malaysia</h4>
<p>Google servers may be located outside Malaysia. By consenting, you acknowledge that your data may be processed and stored outside Malaysia. The School takes reasonable steps to maintain equivalent protection.</p>

<h4>7. Security</h4>
<ul>
<li>Passwords are stored as salted, iterated hashes; the original password cannot be viewed by anyone.</li>
<li>Role-based access control, automatic session expiry, account lockout after repeated failed logins, and audit logging.</li>
<li>Data is collected on a need-only basis: your NRIC number is not requested at registration.</li>
<li>Database backups are stored in the School administrator&rsquo;s Google Drive with restricted access.</li>
<li>In the event of a personal data breach, the School will notify the Personal Data Protection Commissioner and affected users as required by law.</li>
</ul>

<h4>8. Retention</h4>
<p>Data is kept only as long as necessary for the purposes above or as required by law. Audit logs and WhatsApp reminder logs are kept for the period set by the School (default 2 years). Rejected registration requests are deleted periodically (default 90 days).</p>

<h4>9. Your rights</h4>
<p>You may request access to your personal data, correction, withdrawal of consent, deletion or restriction of processing, a copy of your data (data portability), and lodge a complaint. After logging in, <em>Profile &amp; Privacy</em> lets you view and download your data, edit your profile and delete your account. For other requests, contact the School's Data Protection Officer (details below); the School will respond within 21 days. You may also complain to the Personal Data Protection Department of Malaysia.</p>

<h4>10. Students and minors</h4>
<p>Data of students under 18 is processed on the basis of the consent and responsibility of the registered parent or guardian. Only linked parents / guardians and relevant teachers can view such records.</p>

<h4>11. Contact</h4>
${blokDPO(info, false)}`;
  }

  function terma(info) {
    return `
<p class="meta">Berkuat kuasa: ${esc((info && info.tarikhVersi) || '')}</p>
<h4>1. Penerimaan</h4>
<p>Dengan mendaftar atau menggunakan sistem ini, anda bersetuju dengan Terma &amp; Syarat ini dan Notis Privasi. Jika tidak bersetuju, sila hentikan penggunaan.</p>
<h4>2. Kelayakan dan akaun</h4>
<ul>
<li>Sistem ini disediakan untuk pentadbir, guru, serta ibu bapa / penjaga pelajar Sekolah Rendah Islam As Salam.</li>
<li>Pendaftaran sendiri tertakluk kepada pengesahan dan kelulusan pentadbir. Sekolah berhak menolak atau menggantung mana-mana akaun.</li>
<li>Anda mesti memberikan maklumat yang benar, tepat dan terkini.</li>
</ul>
<h4>3. Tanggungjawab pengguna</h4>
<ul>
<li>Menjaga kerahsiaan kata laluan dan tidak berkongsi akaun. Segala tindakan melalui akaun anda adalah tanggungjawab anda.</li>
<li>Melaporkan serta-merta sebarang penggunaan tanpa kebenaran atau kebocoran data kepada pihak sekolah.</li>
<li>Menggunakan data pelajar dan pengguna lain hanya bagi tujuan pendidikan yang sah.</li>
</ul>
<h4>4. Larangan</h4>
<ul>
<li>Cubaan mengakses akaun atau data pihak lain, menggodam, mengganggu atau melemahkan keselamatan sistem.</li>
<li>Memuat naik kandungan berbahaya, palsu, menyalahi undang-undang atau melanggar hak pihak lain.</li>
<li>Menyalin, mengubah suai atau mengedar sistem tanpa kebenaran bertulis.</li>
</ul>
<h4>5. Ketersediaan perkhidmatan</h4>
<p>Sistem disediakan sebagaimana adanya. Sekolah berusaha memastikan ketersediaan tetapi tidak menjamin sistem bebas gangguan, termasuk akibat penyelenggaraan atau gangguan perkhidmatan pihak ketiga. Data disandarkan secara berkala; pengguna digalakkan menyimpan salinan resit dan dokumen penting sendiri.</p>
<h4>6. Hak harta intelek</h4>
<p>Reka bentuk sistem, logo dan kandungan adalah hak Sekolah dan/atau pemegang hak masing-masing, dan dilindungi undang-undang hak cipta.</p>
<h4>7. Had tanggungan</h4>
<p>Setakat yang dibenarkan undang-undang, Sekolah tidak bertanggungjawab atas kerugian tidak langsung yang timbul daripada penggunaan atau ketidakupayaan menggunakan sistem, tanpa menjejaskan hak anda di bawah undang-undang Malaysia.</p>
<h4>8. Penamatan</h4>
<p>Akaun boleh digantung atau ditamatkan jika Terma ini dilanggar atau jika anda tidak lagi berkaitan dengan Sekolah. Anda boleh meminta penutupan akaun melalui bahagian Profil &amp; Privasi.</p>
<h4>9. Perubahan terma</h4>
<p>Terma boleh dikemas kini dari semasa ke semasa. Penggunaan berterusan selepas pindaan bermakna anda menerima terma yang dikemas kini.</p>
<h4>10. Undang-undang terpakai</h4>
<p>Terma ini ditadbir oleh undang-undang Malaysia.</p>`;
  }

  const FAQ_SENARAI = [
    ['Bagaimana cara mendaftar akaun?', 'Pada skrin log masuk, pilih Daftar Akaun, isi maklumat dengan huruf besar, cipta ID Pengguna dan kata laluan anda, baca Notis Privasi dan tanda kotak persetujuan. Selepas diluluskan, log masuk menggunakan ID Pengguna tersebut. Akaun akan aktif selepas diluluskan oleh pentadbir sekolah.'],
    ['Mengapa akaun saya tidak dapat log masuk selepas mendaftar?', 'Pendaftaran sendiri perlu disahkan oleh pentadbir. Status akan berubah kepada Aktif selepas kelulusan. Hubungi pejabat sekolah jika permohonan melebihi beberapa hari.'],
    ['Bagaimana saya log masuk?', 'Gunakan ID Pengguna yang anda cipta semasa mendaftar (bukan emel) bersama kata laluan anda. Jika akaun didaftarkan oleh pentadbir, ID dan kata laluan sementara diberikan oleh pihak sekolah.'],
    ['Saya terlupa kata laluan. Apa yang perlu dibuat?', 'Hubungi pentadbir sekolah untuk set semula. Kata laluan sementara akan diberikan dan anda wajib menukarnya semasa log masuk pertama.'],
    ['Apakah syarat kata laluan?', 'Sekurang-kurangnya 8 aksara dengan huruf besar, huruf kecil dan nombor. Jangan gunakan semula kata laluan akaun lain.'],
    ['Mengapa akaun saya dikunci?', 'Akaun dikunci sementara selama 15 minit selepas 5 percubaan log masuk gagal berturut-turut bagi melindungi akaun anda.'],
    ['Mengapa semua maklumat perlu dalam huruf besar?', 'Nama dan alamat diseragamkan dalam huruf besar supaya sepadan dengan rekod rasmi dan memudahkan semakan. Alamat emel dikecualikan.'],
    ['Bagaimana saya melihat atau membetulkan data peribadi saya?', 'Pergi ke Profil &amp; Privasi selepas log masuk. Anda boleh melihat dan memuat turun data, menekan Edit Profil untuk mengemas kini nama, emel dan no. telefon, atau Padam Akaun Saya untuk menutup akaun.'],
    ['Bagaimana pentadbir menetapkan guru kelas?', 'Admin pergi ke Pentadbiran, kemudian Maklumat Guru. Pilih kelas seliaan bagi guru dan tekan Simpan, atau gunakan bahagian Guru Kelas Mengikut Kelas. Guru perlu log masuk semula selepas kelasnya ditukar.'],
    ['Bagaimana menambah, mengedit atau memadam guru?', 'Admin pergi ke Pentadbiran, kemudian Maklumat Guru. Tekan + Tambah Guru untuk guru baharu (kata laluan sementara dipaparkan sekali sahaja), Edit untuk mengubah maklumat, atau Padam untuk memadam akaun. Bagi guru yang bercuti, tukar status kepada Digantung.'],
    ['Bagaimana menaikkan kelas pelajar pada akhir tahun?', 'Admin pergi ke Pentadbiran, kemudian Naik Kelas Akhir Tahun. Kunci semua sesi peperiksaan tahun ini, semak kelas baharu bagi setiap kelas, kecualikan pelajar yang mengulang darjah, kemudian tekan Jalankan Naik Kelas. Sandaran dibuat secara automatik.'],
    ['Bagaimana ibu bapa membayar beberapa yuran sekali gus?', 'Buat satu pindahan ke akaun sekolah, kemudian di halaman Yuran dan Resit tandakan item yang dibayar, tekan Bayar Sekarang dan muat naik bukti pindahan. Resit rasmi dikeluarkan selepas pengesahan.'],
    ['Bolehkah yuran dibayar secara tunai?', 'Boleh. Serahkan wang tunai kepada guru kelas atau pentadbir. Guru merekod bayaran di halaman Kutipan Tunai Kelas dan resit rasmi dikeluarkan serta-merta.'],
    ['Siapakah Guru Bendahari?', 'Guru yang ditetapkan oleh Admin di Maklumat Guru. Guru Bendahari boleh merekod kutipan semua kelas, mengesahkan bayaran ibu bapa dan mengurus Buku Tunai.'],
    ['Apakah Buku Tunai?', 'Rekod wang masuk dan keluar sekolah bagi tujuan audit. Bayaran yuran yang disahkan dicatat secara automatik; perbelanjaan dan penerimaan lain direkod secara manual. Entri tidak dipadam, hanya dibatalkan dengan sebab.'],
    ['Apa berlaku jika kadar yuran diubah?', 'Bil sedia ada yang menggunakan kadar lama dikemas kini kepada kadar baharu, dan guru serta ibu bapa terus melihat jumlah baharu. Bil yang telah diubah secara khusus dikekalkan.'],
    ['Adakah keputusan peperiksaan tahun lepas masih boleh dilihat selepas naik kelas?', 'Ya. Semua keputusan lama kekal mengikut kelas dan kedudukan pada masa peperiksaan. Ibu bapa boleh melihat dan mencetaknya melalui Keputusan Peperiksaan dan Prestasi, termasuk selepas anak tamat sekolah.'],
    ['Bagaimana melihat markah keseluruhan dan kedudukan pelajar?', 'Pergi ke Peperiksaan, kemudian Markah Keseluruhan. Pilih peperiksaan dan darjah, kemudian tekan Papar. Jadual menunjukkan kedudukan dalam kelas dan dalam darjah, dan boleh dicetak atau dimuat turun sebagai fail Excel.'],
    ['Siapa yang boleh melihat maklumat anak saya?', 'Hanya anda sebagai ibu bapa / penjaga yang dipautkan, guru kelas berkaitan dan pentadbir sekolah.'],
    ['Bagaimana memasang sistem ini pada telefon?', 'Android (Chrome): menu pelayar, pilih Pasang aplikasi atau Tambah ke skrin utama. iPhone (Safari): butang Kongsi, kemudian Tambah ke Skrin Utama. Logo sekolah akan muncul sebagai ikon aplikasi.'],
    ['Adakah data saya disandarkan?', 'Ya. Pentadbir boleh menjana sandaran pangkalan data ke Google Drive secara manual atau automatik setiap hari.'],
    ['Bagaimana mencetak resit yuran atau slip peperiksaan?', 'Buka Yuran dan Resit atau Keputusan Anak, tekan butang Resit atau Cetak Slip, kemudian tekan Cetak (A4) dan pilih pencetak atau Simpan sebagai PDF.'],
    ['Bagaimana menghentikan peringatan WhatsApp?', 'Pergi ke Profil &amp; Privasi dan nyahtanda pilihan Pemberitahuan WhatsApp. Pilihan anda dihormati serta-merta oleh sistem. Penjaga yang tidak mempunyai akaun boleh memohon melalui pejabat sekolah.'],
    ['Mengapa keputusan peperiksaan anak saya tidak dipaparkan?', 'Keputusan hanya dipaparkan selepas diterbitkan oleh sekolah. Keputusan juga boleh ditahan sementara oleh sekolah (contohnya menunggu penyelesaian yuran). Sebab dipaparkan pada halaman Keputusan Anak; sila hubungi pejabat sekolah.'],
    ['Siapa yang perlu dihubungi jika berlaku masalah atau aduan privasi?', 'Hubungi Pegawai Perlindungan Data sekolah melalui butiran dalam Notis Privasi, atau pejabat sekolah.']
  ];

  function faq() {
    return FAQ_SENARAI.map(function (q) {
      return '<details class="faq-item"><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>';
    }).join('');
  }

  function versi(info) {
    const v = esc((info && info.versi) || '');
    return `
<div class="kotak-nota"><strong>Versi sistem:</strong> ${v}<br><strong>Tarikh keluaran:</strong> ${esc((info && info.tarikhVersi) || '')}<br><strong>Versi Notis Privasi:</strong> ${esc((info && info.versiNotis) || '')}</div>
<h4>Versi 3.9.0</h4>
<ul>
<li>Halaman Yuran ibu bapa disusun semula: jadual Maklumat Pembayaran Yuran (Bank, No. Akaun dengan butang Salin, Nama Akaun), Cara Pembayaran dan nota bayaran tunai.</li>
<li>Ibu bapa menandakan &#9989; beberapa item yuran sekali gus, jumlah dikira automatik, dan satu bukti pindahan dihantar. Item yuran mengikut darjah setiap anak.</li>
<li>Kadar yuran boleh diedit terus pada Senarai Yuran. Jumlah keseluruhan dikira semula dan bil sedia ada dikemas kini untuk guru dan ibu bapa.</li>
<li>Bil tersalah isi boleh dibetulkan (jumlah, item, tahun, bulan) atau dipadam.</li>
<li>Bayaran tunai melalui guru kelas (kelas sendiri) dan Guru Bendahari (semua kelas), dengan resit rasmi gabungan.</li>
<li>Modul Kewangan: peranan Guru Bendahari dan Buku Tunai (entri automatik daripada bayaran, entri manual, pindahan tunai ke bank, cetak dan CSV).</li>
<li>Halaman Profil baharu bagi semua pengguna dan kotak maklumat yang lebih kemas dan formal.</li>
</ul>
<h4>Versi 3.8.0</h4>
<ul>
<li>Naik Kelas Akhir Tahun (Admin): naikkan semua pelajar ke darjah seterusnya sekali gus, dengan pratonton, pengecualian individu (ulang darjah, tamat, berpindah), sandaran automatik dan pilihan untuk membatalkan.</li>
<li>Pelajar darjah akhir ditandakan Tamat sekolah. Kelas baharu ditambah ke Senarai Kelas secara automatik, dan guru kelas boleh kekal atau ikut pelajar.</li>
<li>Keputusan peperiksaan lama kekal dalam sistem mengikut kelas, kedudukan dan guru kelas pada masa peperiksaan.</li>
<li>Ibu bapa boleh melihat dan mencetak semua keputusan lama anak, termasuk selepas anak naik kelas, tamat sekolah atau berpindah.</li>
</ul>
<h4>Versi 3.7.0</h4>
<ul>
<li>Maklumat Guru: butang Tambah Guru, Edit dan Padam terus pada halaman tersebut (termasuk set semula kata laluan dan status Digantung).</li>
<li>Peperiksaan: halaman baharu Markah Keseluruhan. Semua markah bagi satu darjah dalam satu jadual, dengan kedudukan dalam kelas dan kedudukan dalam darjah.</li>
<li>Jadual markah boleh dicetak (A4 melintang) atau dimuat turun sebagai satu fail Excel (satu helaian bagi darjah dan setiap kelas).</li>
</ul>
<h4>Versi 3.6.0</h4>
<ul>
<li>Halaman baharu Maklumat Guru (Admin): senarai guru, kelas seliaan, bilangan pelajar, kelas tanpa guru kelas.</li>
<li>Admin menetapkan guru kelas melalui senarai pilihan (mengikut guru atau mengikut kelas), dengan amaran jika kelas sudah mempunyai guru kelas.</li>
<li>Kelas seliaan guru disemak berdasarkan Senarai Kelas supaya kesilapan taip tidak menyekat akses guru.</li>
</ul>
<h4>Versi 3.5.1</h4>
<ul>
<li>Keselamatan: perlindungan suntikan formula dalam helaian pangkalan data bagi semua input pengguna.</li>
<li>Keselamatan: penukaran kata laluan sementara, persetujuan Notis Privasi dan kebenaran akses modul kini dikuatkuasa di pelayan.</li>
<li>Keselamatan: ID akaun tidak lagi dikitar semula selepas akaun dipadam; had percubaan log masuk diperketat.</li>
<li>Perubahan kelas seliaan atau akses modul memerlukan pengguna berkenaan log masuk semula.</li>
<li>Peringatan WhatsApp: pilihan tidak mahu menerima dikuatkuasa di pelayan; Admin boleh menanda penjaga tanpa akaun; log peringatan dibersihkan mengikut tempoh simpanan.</li>
<li>Import pelajar: nama kelas dalam lajur Darjah dikesan dengan betul; perlindungan tambahan bagi fail PDF.</li>
</ul>
<h4>Versi 3.5.0</h4>
<ul>
<li>Pembaikan: ID pengguna bertindih menyebabkan kelulusan akaun kedua gagal dan padam akaun memadam semua akaun. ID kini unik dan padam hanya membuang satu baris.</li>
<li>Papan pemuka baharu dengan salam, jam, graf dan pintasan pantas bagi Admin, Guru dan Ibu Bapa.</li>
<li>Reka bentuk lebih besar, jelas dan mesra semua peringkat umur; halaman profil diperbesarkan.</li>
<li>Resit rasmi baharu (A4) mengikut cetakan sekolah. Slip keputusan format Rekod Prestasi Pelajar (Jawi, markah penuh boleh ditetapkan, contoh 70).</li>
<li>Senarai kelas (Tahun 1 hingga 5), senarai yuran mengikut darjah dengan Edit, Padam dan Salin ke tahun baharu.</li>
<li>Modul Prestasi Pelajar dan Buku Rekod Prestasi Murid (A4).</li>
</ul>
<h4>Versi 3.4.0</h4>
<ul>
<li>Daftar pelajar daripada fail Excel, Word, PDF atau CSV oleh admin dan guru (semakan pratonton sebelum didaftarkan).</li>
<li>Butang Edit dan Padam ditambah pada profil, jenis yuran, bil dan senarai lain; Padam Akaun Saya dengan pengesahan kata laluan.</li>
<li>Papan pemuka: ditambah Ibu Bapa Aktif. Ciri permohonan PDPA dan hantaran WhatsApp Business dibuang; peringatan yuran melalui pautan WhatsApp sahaja.</li>
<li>Pembaikan: ralat modul peperiksaan tidak dijumpai, kelulusan akaun berturut-turut, susunan borang daftar.</li>
</ul>
<h4>Versi 3.3.0</h4>
<ul>
<li>Menu sisi disusun semula dan berkumpulan (buka apabila ditekan).</li>
<li>Peperiksaan: kemasukan markah oleh guru dan admin, skala gred boleh ditetapkan sendiri, slip peperiksaan A4.</li>
<li>Resit yuran baharu (A4), butang padam pelajar dan akaun, dialog pengesahan dalam halaman, peringatan WhatsApp dipermudahkan.</li>
</ul>
<h4>Versi 3.2.0</h4>
<ul>
<li>Butang Segar Semula dan kemas kini automatik untuk Admin (pendaftaran dan bayaran baharu).</li>
<li>Peringatan yuran melalui WhatsApp (pautan dan hantaran automatik) dengan pilihan henti oleh ibu bapa.</li>
<li>Tahanan keputusan peperiksaan daripada ibu bapa (manual, mengikut tunggakan atau semua).</li>
</ul>
<h4>Versi 3.1.0</h4>
<ul>
<li>Log masuk menggunakan ID Pengguna yang dicipta sendiri; pendaftaran tidak lagi meminta No. Kad Pengenalan.</li>
<li>Modul Pengurusan Pelajar dan Yuran: jenis yuran, jana bil, bayaran dengan bukti, pengesahan, resit cetak, laporan tunggakan.</li>
</ul>
<h4>Versi 3.0.0</h4>
<ul>
<li>Reka bentuk baharu dengan latar 3D, logo sekolah dan paparan formal tanpa ikon hiasan.</li>
<li>Pendaftaran sendiri dengan kelulusan pentadbir, persetujuan PDPA dan input huruf besar.</li>
<li>Peningkatan keselamatan: hash kata laluan berulang, penguncian akaun, kata laluan sementara, pengelakan XSS.</li>
<li>Hak data peribadi: akses, pembetulan, tarik balik persetujuan, penghapusan, muat turun data.</li>
<li>Sandaran ke Google Drive (manual dan automatik), sambungan GitHub, aplikasi telefon (PWA).</li>
</ul>
<h4>Versi 2.1.0 (Fasa 2)</h4>
<ul>
<li>Asas sistem, pangkalan data 14 helaian, log masuk, pengurusan pengguna, log audit.</li>
</ul>`;
  }

  return { esc: esc, privasiMS: privasiMS, privasiEN: privasiEN, terma: terma, faq: faq, versi: versi };
})();
