import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const basePath = path.resolve(__dirname, '../src/data/baseQuestions.json');
const outPath = path.resolve(__dirname, '../src/data/questions.json');
const BASE_QUESTIONS = JSON.parse(fs.readFileSync(basePath, 'utf8'));

// Deterministic PRNG (Mulberry32) so output is reproducible
function createRng(seed = 20261207) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(42026);
const KEYS = ['A', 'B', 'C', 'D', 'E'];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeMcqOptions(correctText, distractors) {
  const uniqueDistractors = [];
  for (const d of distractors) {
    if (d !== correctText && !uniqueDistractors.includes(d)) {
      uniqueDistractors.push(d);
    }
    if (uniqueDistractors.length === 4) break;
  }
  const all = shuffle([
    { text: correctText, isCorrect: true },
    ...uniqueDistractors.map((text) => ({ text, isCorrect: false })),
  ]);
  let correctKey = 'A';
  const options = all.map((item, idx) => {
    const key = KEYS[idx];
    if (item.isCorrect) correctKey = key;
    return { key, text: item.text };
  });
  return { options, correctKey };
}

function makeNumericOptions(correctNum, formatFn = (n) => String(n)) {
  const candidates = new Set([correctNum]);
  const offsets = [-12, -8, -6, -4, -3, -2, -1, 1, 2, 3, 4, 6, 8, 10, 12, 15];
  for (const off of shuffle(offsets)) {
    const val = correctNum + off;
    if (val > 0 || correctNum <= 0) {
      candidates.add(val);
    }
    if (candidates.size === 5) break;
  }
  let extra = 1;
  while (candidates.size < 5) {
    candidates.add(correctNum + extra * 5);
    extra++;
  }
  const nums = shuffle([...candidates]);
  let correctKey = 'A';
  const options = nums.map((n, idx) => {
    const key = KEYS[idx];
    if (n === correctNum) correctKey = key;
    return { key, text: formatFn(n) };
  });
  return { options, correctKey };
}

// ============================================================================
// 1. TWK GENERATOR (320 soal tambahan -> total 340 TWK)
// ============================================================================
function generateTWK(startNum, count) {
  const results = [];
  const usedQuestions = new Set(BASE_QUESTIONS.map((q) => q.question));

  // Bank fakta UUD 1945 & Ketatanegaraan
  const uudFacts = [
    { pasal: 'Pasal 1 ayat (1)', isi: 'Negara Indonesia ialah Negara Kesatuan, yang berbentuk Republik', topik: 'Bentuk Negara' },
    { pasal: 'Pasal 1 ayat (2)', isi: 'Kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar', topik: 'Kedaulatan Rakyat' },
    { pasal: 'Pasal 1 ayat (3)', isi: 'Negara Indonesia adalah negara hukum', topik: 'Negara Hukum' },
    { pasal: 'Pasal 4 ayat (1)', isi: 'Presiden Republik Indonesia memegang kekuasaan pemerintahan menurut Undang-Undang Dasar', topik: 'Kekuasaan Eksekutif' },
    { pasal: 'Pasal 7', isi: 'Presiden dan Wakil Presiden memegang jabatan selama lima tahun, dan sesudahnya dapat dipilih kembali hanya untuk satu kali masa jabatan', topik: 'Masa Jabatan Presiden' },
    { pasal: 'Pasal 17 ayat (1)', isi: 'Presiden dibantu oleh menteri-menteri negara', topik: 'Kementerian Negara' },
    { pasal: 'Pasal 18 ayat (1)', isi: 'Negara Kesatuan Republik Indonesia dibagi atas daerah-daerah provinsi dan daerah provinsi itu dibagi atas kabupaten dan kota', topik: 'Pemerintahan Daerah' },
    { pasal: 'Pasal 20 ayat (1)', isi: 'Dewan Perwakilan Rakyat memegang kekuasaan membentuk undang-undang', topik: 'Kekuasaan Legislatif' },
    { pasal: 'Pasal 22D ayat (1)', isi: 'Dewan Perwakilan Daerah dapat mengajukan kepada DPR rancangan undang-undang yang berkaitan dengan otonomi daerah', topik: 'Kewenangan DPD' },
    { pasal: 'Pasal 23E ayat (1)', isi: 'Badan Pemeriksa Keuangan memeriksa pengelolaan dan tanggung jawab tentang keuangan negara secara bebas dan mandiri', topik: 'BPK' },
    { pasal: 'Pasal 24A ayat (1)', isi: 'Mahkamah Agung berwenang mengadili pada tingkat kasasi dan menguji peraturan perundang-undangan di bawah undang-undang terhadap undang-undang', topik: 'Mahkamah Agung' },
    { pasal: 'Pasal 24B ayat (1)', isi: 'Komisi Yudisial bersifat mandiri yang berwenang mengusulkan pengangkatan hakim agung', topik: 'Komisi Yudisial' },
    { pasal: 'Pasal 27 ayat (1)', isi: 'Segala warga negara bersamaan kedudukannya di dalam hukum dan pemerintahan dan wajib menjunjung hukum dan pemerintahan itu dengan tidak ada kecualinya', topik: 'Persamaan di Hadapan Hukum' },
    { pasal: 'Pasal 28A', isi: 'Setiap orang berhak untuk hidup serta berhak mempertahankan hidup dan kehidupannya', topik: 'Hak Hidup' },
    { pasal: 'Pasal 28E ayat (1)', isi: 'Setiap orang bebas memeluk agama dan beribadat menurut agamanya, memilih pendidikan, pekerjaan, serta kewarganegaraan', topik: 'Kebebasan Beragama' },
    { pasal: 'Pasal 29 ayat (2)', isi: 'Negara menjamin kemerdekaan tiap-tiap penduduk untuk memeluk agamanya masing-masing dan untuk beribadat menurut agamanya dan kepercayaannya itu', topik: 'Jaminan Beribadah' },
    { pasal: 'Pasal 30 ayat (1)', isi: 'Tiap-tiap warga negara berhak dan wajib ikut serta dalam usaha pertahanan dan keamanan negara', topik: 'Pertahanan dan Keamanan' },
    { pasal: 'Pasal 31 ayat (1)', isi: 'Setiap warga negara berhak mendapat pendidikan', topik: 'Hak Pendidikan' },
    { pasal: 'Pasal 31 ayat (4)', isi: 'Negara memprioritaskan anggaran pendidikan sekurang-kurangnya dua puluh persen dari APBN dan APBD', topik: 'Anggaran Pendidikan' },
    { pasal: 'Pasal 33 ayat (3)', isi: 'Bumi dan air dan kekayaan alam yang terkandung di dalamnya dikuasai oleh negara dan dipergunakan untuk sebesar-besar kemakmuran rakyat', topik: 'Perekonomian Nasional' },
    { pasal: 'Pasal 34 ayat (1)', isi: 'Fakir miskin dan anak-anak yang terlantar dipelihara oleh negara', topik: 'Kesejahteraan Sosial' },
    { pasal: 'Pasal 35', isi: 'Bendera Negara Indonesia ialah Sang Merah Putih', topik: 'Atribut Negara' },
    { pasal: 'Pasal 36', isi: 'Bahasa Negara ialah Bahasa Indonesia', topik: 'Bahasa Negara' },
    { pasal: 'Pasal 36A', isi: 'Lambang Negara ialah Garuda Pancasila dengan semboyan Bhinneka Tunggal Ika', topik: 'Lambang Negara' },
    { pasal: 'Pasal 36B', isi: 'Lagu Kebangsaan ialah Indonesia Raya', topik: 'Lagu Kebangsaan' },
  ];

  // Bank fakta Pancasila (Sila 1 - 5 & implementasi ASN)
  const pancasilaFacts = [
    { sila: 'Sila ke-1 (Ketuhanan Yang Maha Esa)', nilai: 'Mengembangkan sikap saling menghormati kebebasan menjalankan ibadah sesuai agama dan kepercayaan masing-masing', konteks: 'toleransi antarumat beragama di lingkungan kerja' },
    { sila: 'Sila ke-1 (Ketuhanan Yang Maha Esa)', nilai: 'Tidak memaksakan suatu agama dan kepercayaan terhadap Tuhan Yang Maha Esa kepada orang lain', konteks: 'pelayanan publik tanpa diskriminasi keyakinan' },
    { sila: 'Sila ke-2 (Kemanusiaan yang Adil dan Beradab)', nilai: 'Mengakui persamaan derajat, hak, dan kewajiban asasi setiap manusia tanpa membeda-bedakan suku, keturunan, agama, maupun kedudukan sosial', konteks: 'perlakuan adil terhadap seluruh pemohon layanan' },
    { sila: 'Sila ke-2 (Kemanusiaan yang Adil dan Beradab)', nilai: 'Mengembangkan sikap tenggang rasa, tepa selira, dan berani membela kebenaran serta keadilan', konteks: 'empati terhadap warga rentan dan disabilitas' },
    { sila: 'Sila ke-3 (Persatuan Indonesia)', nilai: 'Menempatkan persatuan, kesatuan, serta kepentingan dan keselamatan bangsa di atas kepentingan pribadi atau golongan', konteks: 'menjaga keutuhan NKRI dari isu perpecahan' },
    { sila: 'Sila ke-3 (Persatuan Indonesia)', nilai: 'Mengembangkan rasa cinta kepada tanah air dan bangga berkebangsaan Indonesia dalam keberagaman', konteks: 'penggunaan produk dalam negeri dan bahasa persatuan' },
    { sila: 'Sila ke-4 (Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan)', nilai: 'Mengutamakan musyawarah mufakat dalam mengambil keputusan untuk kepentingan bersama dengan semangat kekeluargaan', konteks: 'pengambilan keputusan rapat tim secara demokratis' },
    { sila: 'Sila ke-4 (Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan)', nilai: 'Tidak memaksakan kehendak kepada orang lain dan menghormati serta melaksanakan hasil keputusan musyawarah dengan tanggung jawab', konteks: 'penerimaan hasil evaluasi organisasi' },
    { sila: 'Sila ke-5 (Keadilan Sosial bagi Seluruh Rakyat Indonesia)', nilai: 'Mengembangkan perbuatan luhur yang mencerminkan sikap kekeluargaan dan kegotongroyongan serta bersikap adil terhadap sesama', konteks: 'pemerataan akses layanan publik hingga daerah terpencil' },
    { sila: 'Sila ke-5 (Keadilan Sosial bagi Seluruh Rakyat Indonesia)', nilai: 'Menjaga keseimbangan antara hak dan kewajiban serta menghargai hasil karya orang lain yang bermanfaat bagi kemajuan bersama', konteks: 'pencegahan penyalahgunaan wewenang dan pemborosan anggaran' },
  ];

  // Bank fakta Sejarah & Kebangsaan
  const sejarahFacts = [
    { peristiwa: 'Berdirinya Budi Utomo (20 Mei 1908)', tokoh: 'Dr. Sutomo dan Dr. Wahidin Sudirohusodo', makna: 'Tonggak awal kebangkitan nasional yang diperingati sebagai Hari Kebangkitan Nasional' },
    { peristiwa: 'Sumpah Pemuda (28 Oktober 1928)', tokoh: 'Kongres Pemuda II yang dipimpin Sugondo Djojopuspito', makna: 'Ikrar satu tanah air, satu bangsa, dan satu bahasa persatuan Indonesia' },
    { peristiwa: 'Sidang BPUPKI Pertama (29 Mei–1 Juni 1945)', tokoh: 'Moh. Yamin, Soepomo, dan Ir. Soekarno', makna: 'Perumusan dasar negara Indonesia merdeka hingga lahirnya istilah Pancasila pada 1 Juni 1945' },
    { peristiwa: 'Piagam Jakarta (22 Juni 1945)', tokoh: 'Panitia Sembilan', makna: 'Rumusan rancangan pembukaan hukum dasar yang kemudian disempurnakan pada 18 Agustus 1945 demi persatuan nasional' },
    { peristiwa: 'Peristiwa Rengasdengklok (16 Agustus 1945)', tokoh: 'Golongan muda (Sukarni, Wikana, Chaerul Saleh)', makna: 'Upaya mendesak Soekarno-Hatta segera memproklamasikan kemerdekaan tanpa campur tangan Jepang' },
    { peristiwa: 'Proklamasi Kemerdekaan (17 Agustus 1945)', tokoh: 'Ir. Soekarno dan Drs. Moh. Hatta', makna: 'Pernyataan resmi kemerdekaan dan berdirinya Negara Kesatuan Republik Indonesia' },
    { peristiwa: 'Perjanjian Renville (17 Januari 1948)', tokoh: 'Delegasi RI (Amir Syarifuddin) dan Belanda', makna: 'Pengakuan garis demarkasi Van Mook yang mempersempit wilayah de facto RI' },
    { peristiwa: 'Serangan Umum 1 Maret 1949', tokoh: 'Letkol Soeharto dan Sri Sultan Hamengkubuwono IX', makna: 'Membuktikan kepada dunia internasional bahwa TNI dan Republik Indonesia masih eksis' },
    { peristiwa: 'Perjanjian Roem-Royen (7 Mei 1949)', tokoh: 'Moh. Roem dan Herman van Roijen', makna: 'Kesepakatan pengembalian pemerintahan RI ke Yogyakarta dan persiapan KMB' },
    { peristiwa: 'Konferensi Meja Bundar / KMB (27 Desember 1949)', tokoh: 'Drs. Moh. Hatta (Ketua Delegasi RI)', makna: 'Pengakuan kedaulatan Indonesia oleh Kerajaan Belanda secara resmi' },
    { peristiwa: 'Dekrit Presiden 5 Juli 1959', tokoh: 'Presiden Soekarno', makna: 'Pembubaran Konstituante dan pemberlakuan kembali UUD 1945' },
    { peristiwa: 'Konferensi Asia-Afrika Bandung (1955)', tokoh: 'Ali Sastroamidjojo bersama lima negara pemrakarsa', makna: 'Lahirnya Dasasila Bandung yang mendorong kemerdekaan bangsa-bangsa Asia-Afrika dan Gerakan Non-Blok' },
  ];

  // Bank kata baku vs tidak baku EYD V
  const kataBakuPairs = [
    ['analisis', 'analisa'], ['apotek', 'apotik'], ['asas', 'azas'], ['atlet', 'atlit'],
    ['atmosfer', 'atmosfir'], ['efektif', 'efektip'], ['efektivitas', 'efektifitas'], ['ekosistem', 'ekosistim'],
    ['ekspor', 'eksport'], ['ekstra', 'extra'], ['februari', 'pebruari'], ['diagnosis', 'diagnosa'],
    ['frekuensi', 'frekwensi'], ['gizi', 'gisi'], ['hierarki', 'hirarki'], ['hipotesis', 'hipotesa'],
    ['ijazah', 'ijasah'], ['izin', 'ijin'], ['impor', 'import'], ['antre', 'antri'],
    ['inovatif', 'inovatip'], ['jadwal', 'jadual'], ['jenazah', 'jenasah'], ['jenderal', 'jendral'],
    ['karier', 'karir'], ['kategori', 'katagori'], ['kompleks', 'komplek'], ['konkret', 'kongkrit'],
    ['kreativitas', 'kreatifitas'], ['kualitas', 'kwalitas'], ['kuantitas', 'kwantitas'], ['kuitansi', 'kwitansi'],
    ['cedera', 'cidera'], ['manajemen', 'managemen'], ['metode', 'metoda'], ['miliar', 'milyar'],
    ['modern', 'moderen'], ['nasihat', 'nasehat'], ['objektif', 'obyektif'], ['otomatis', 'automatis'],
    ['paham', 'faham'], ['paradoks', 'paradox'], ['praktik', 'praktek'], ['provinsi', 'propinsi'],
    ['risiko', 'resiko'], ['sekretaris', 'sekertaris'], ['sintesis', 'sintesa'], ['sistem', 'sistim'],
    ['standar', 'standart'], ['subjektif', 'subyektif'], ['teknik', 'tehnik'], ['terampil', 'trampil'],
    ['azab', 'adzab'], ['utang', 'hutang'], ['zaman', 'jaman'], ['zona', 'sona'],
  ];

  // Bank nilai Integritas KPK (9 Nilai Integritas)
  const integritasValues = [
    { nilai: 'Jujur', definisi: 'Lurus hati, tidak berbohong, tidak curang, dan menyampaikan laporan keuangan apa adanya' },
    { nilai: 'Peduli', definisi: 'Memperhatikan dan membantu kesulitan masyarakat serta menjaga aset publik bersama' },
    { nilai: 'Mandiri', definisi: 'Tidak bergantung pada pihak lain dalam mengambil keputusan profesional yang bebas intervensi' },
    { nilai: 'Disiplin', definisi: 'Taat pada peraturan jam kerja, prosedur operasional standar, dan tata tertib instansi' },
    { nilai: 'Tanggung Jawab', definisi: 'Siap menanggung konsekuensi atas tugas yang diemban dan menyelesaikannya hingga tuntas' },
    { nilai: 'Kerja Keras', definisi: 'Berusaha sungguh-sungguh, pantang menyerah, dan fokus mencapai target pelayanan publik' },
    { nilai: 'Sederhana', definisi: 'Bersahaja, tidak berlebih-lebihan, dan tidak memamerkan kemewahan sebagai aparatur negara' },
    { nilai: 'Berani', definisi: 'Tegas menolak suap, gratifikasi, serta berani melaporkan pelanggaran etika' },
    { nilai: 'Adil', definisi: 'Tidak berat sebelah, memberikan hak sesuai porsi, dan bebas dari nepotisme' },
  ];

  // Bank Bela Negara & Wawasan Nusantara
  const belaNegaraItems = [
    { wujud: 'Cinta Tanah Air', contoh: 'Menggunakan produk dalam negeri dan melestarikan budaya daerah Nusantara' },
    { wujud: 'Sadar Berbangsa dan Bernegara', contoh: 'Mematuhi hukum yang berlaku dan membayar pajak tepat waktu' },
    { wujud: 'Setia pada Pancasila sebagai Ideologi Negara', contoh: 'Mengamalkan nilai musyawarah, keadilan sosial, dan menolak ideologi anti-Pancasila' },
    { wujud: 'Rela Berkorban untuk Bangsa dan Negara', contoh: 'Bersedia ditempatkan di wilayah terpencil, perbatasan, atau daerah 3T demi pengabdian' },
    { wujud: 'Kemampuan Awal Bela Negara', contoh: 'Menjaga kesehatan jasmani, meningkatkan literasi digital, dan kesiapsiagaan menghadapi bencana' },
  ];

  let idx = startNum;
  const addQ = (subtopic, difficulty, question, correctText, distractors, explanation) => {
    if (results.length >= count) return;
    if (usedQuestions.has(question)) return;
    usedQuestions.add(question);
    const { options, correctKey } = makeMcqOptions(correctText, distractors);
    results.push({
      id: `TWK-${String(idx).padStart(3, '0')}`,
      category: 'TWK',
      subtopic,
      difficulty,
      question,
      options,
      correctKey,
      explanation,
    });
    idx++;
  };

  // A. Soal UUD 1945 (2 variant per fakta = 50 soal)
  for (const f of uudFacts) {
    const others = uudFacts.filter((x) => x.pasal !== f.pasal);
    addQ(
      'UUD 1945',
      'Sedang',
      `Ketentuan dalam ${f.pasal} UUD Negara Republik Indonesia Tahun 1945 menegaskan tentang...`,
      f.isi,
      shuffle(others).slice(0, 4).map((x) => x.isi),
      `${f.pasal} UUD 1945 secara eksplisit mengatur mengenai ${f.topik}, yakni: "${f.isi}".`
    );
    addQ(
      'UUD 1945',
      'Sulit',
      `Pernyataan "${f.isi}" termaktub dalam UUD 1945 pada...`,
      f.pasal,
      shuffle(others).slice(0, 4).map((x) => x.pasal),
      `Bunyi ketentuan mengenai ${f.topik} tersebut tercantum pada ${f.pasal} UUD 1945.`
    );
  }

  // B. Soal Pancasila (30+ soal)
  for (let i = 0; i < pancasilaFacts.length; i++) {
    const f = pancasilaFacts[i];
    const otherSilas = [...new Set(pancasilaFacts.filter((x) => x.sila !== f.sila).map((x) => x.sila))];
    const otherValues = pancasilaFacts.filter((x) => x.sila !== f.sila).map((x) => x.nilai);
    addQ(
      'Pancasila',
      'Mudah',
      `Sikap ASN berupa "${f.nilai}" dalam ${f.konteks} merupakan pengamalan dari...`,
      f.sila,
      shuffle(otherSilas).slice(0, 4),
      `Perilaku tersebut mencerminkan butir pengamalan ${f.sila}.`
    );
    addQ(
      'Pancasila',
      'Sedang',
      `Contoh implementasi nyata ${f.sila} dalam ${f.konteks} adalah...`,
      f.nilai,
      shuffle(otherValues).slice(0, 4),
      `Dalam ${f.konteks}, wujud pengamalan ${f.sila} yang paling tepat adalah ${f.nilai.toLowerCase()}.`
    );
  }

  // C. Soal Sejarah Perjuangan (24+ soal)
  for (const s of sejarahFacts) {
    const others = sejarahFacts.filter((x) => x.peristiwa !== s.peristiwa);
    addQ(
      'Sejarah Perjuangan',
      'Sedang',
      `Makna historis dari peristiwa ${s.peristiwa} bagi perjalanan bangsa Indonesia adalah...`,
      s.makna,
      shuffle(others).slice(0, 4).map((x) => x.makna),
      `${s.peristiwa} yang melibatkan ${s.tokoh} memiliki makna penting: ${s.makna}.`
    );
    addQ(
      'Sejarah Perjuangan',
      'Mudah',
      `Peristiwa bersejarah yang ditandai dengan "${s.makna}" dan melibatkan ${s.tokoh} adalah...`,
      s.peristiwa,
      shuffle(others).slice(0, 4).map((x) => x.peristiwa),
      `Peristiwa yang dimaksud adalah ${s.peristiwa}.`
    );
  }

  // D. Soal Bahasa Indonesia / EYD V (56+ soal dari pasangan kata baku)
  for (let i = 0; i < kataBakuPairs.length; i++) {
    const [baku, nonBaku] = kataBakuPairs[i];
    const otherPairs = shuffle(kataBakuPairs.filter(([b]) => b !== baku)).slice(0, 4);
    const pairDisplay = i % 2 === 0 ? `${baku}/${nonBaku}` : `${nonBaku}/${baku}`;
    addQ(
      'Bahasa Indonesia',
      i % 3 === 0 ? 'Mudah' : 'Sedang',
      `Manakah di antara pernyataan berikut yang memuat penulisan kata BAKU sesuai KBBI dan EYD V (terkait "${pairDisplay}")?`,
      `Penulisan yang benar adalah "${baku}" (bukan "${nonBaku}")`,
      otherPairs.map(([b, nb]) => `Penulisan yang benar adalah "${nb}" (bukan "${b}")`),
      `Sesuai kaidah KBBI dan EYD V, bentuk baku adalah "${baku}", sedangkan "${nonBaku}" merupakan bentuk tidak baku.`
    );
  }

  // E. Soal Integritas & Anti-Korupsi (27+ soal)
  for (const iv of integritasValues) {
    const others = integritasValues.filter((x) => x.nilai !== iv.nilai);
    addQ(
      'Integritas',
      'Mudah',
      `Salah satu dari 9 nilai integritas KPK yang ditunjukkan dengan sikap "${iv.definisi}" adalah...`,
      iv.nilai,
      shuffle(others).slice(0, 4).map((x) => x.nilai),
      `Nilai integritas ${iv.nilai} bermakna: ${iv.definisi}.`
    );
    addQ(
      'Integritas',
      'Sedang',
      `Seorang ASN yang menerapkan nilai integritas "${iv.nilai}" dalam tugasnya akan menunjukkan perilaku...`,
      iv.definisi,
      shuffle(others).slice(0, 4).map((x) => x.definisi),
      `Penerapan nilai ${iv.nilai} terwujud melalui sikap: ${iv.definisi}.`
    );
  }

  // F. Bela Negara (15+ soal)
  for (const bn of belaNegaraItems) {
    const others = belaNegaraItems.filter((x) => x.wujud !== bn.wujud);
    addQ(
      'Bela Negara',
      'Mudah',
      `Nilai dasar bela negara berupa "${bn.wujud}" dapat diimplementasikan oleh warga negara dan ASN melalui tindakan...`,
      bn.contoh,
      shuffle(others).slice(0, 4).map((x) => x.contoh),
      `${bn.wujud} merupakan salah satu dari 5 nilai dasar bela negara, contohnya: ${bn.contoh}.`
    );
  }

  // G. Tambahan soal kontekstual kombinasi topik (untuk melengkapi tepat 320 soal TWK)
  const konteksInstansi = [
    'Kementerian Keuangan', 'Pemerintah Kabupaten', 'Dinas Kependudukan dan Pencatatan Sipil',
    'Kementerian Pendidikan', 'Rumah Sakit Umum Daerah', 'Kantor Pelayanan Pajak',
    'Badan Kepegawaian Negara', 'Pemerintah Provinsi', 'Kementerian Kesehatan',
    'Dinas Perhubungan', 'Kejaksaan Negeri', 'Kementerian Sosial',
    'Ombudsman Republik Indonesia', 'Lembaga Administrasi Negara', 'Kementerian Dalam Negeri',
    'Badan Pusat Statistik', 'Kementerian Lingkungan Hidup', 'Dinas Tenaga Kerja',
    'Kementerian Pertanian', 'Badan Pengawas Obat dan Makanan',
  ];

  const scenarioTemplates = [
    {
      subtopic: 'Nasionalisme',
      stem: (inst) => `Dalam rapat perumusan kebijakan di ${inst}, muncul usulan agar seluruh dokumen resmi menggunakan istilah asing secara dominan. Sikap yang mencerminkan nasionalisme sesuai UU No. 24 Tahun 2009 adalah...`,
      correct: 'Mengutamakan penggunaan bahasa Indonesia yang baik dan benar sebagai bahasa resmi negara',
      distractors: [
        'Menggunakan bahasa asing sepenuhnya agar terkesan modern',
        'Menghilangkan standar tata naskah dinas nasional',
        'Menggunakan bahasa daerah tertentu dalam dokumen lintas provinsi',
        'Mengabaikan pedoman EYD dalam korespondensi resmi',
      ],
      exp: 'UU No. 24 Tahun 2009 mewajibkan penggunaan Bahasa Indonesia dalam dokumen resmi instansi pemerintah sebagai wujud kedaulatan dan nasionalisme.',
    },
    {
      subtopic: 'Bhinneka Tunggal Ika',
      stem: (inst) => `Di ${inst}, pegawai berasal dari berbagai suku, agama, dan daerah di Indonesia. Cara terbaik pimpinan menjaga harmoni kebinekaan di unit kerja adalah...`,
      correct: 'Menerapkan kebijakan yang adil, inklusif, dan menghargai keberagaman latar belakang pegawai',
      distractors: [
        'Membentuk tim kerja hanya berdasarkan kesamaan daerah asal',
        'Membatasi perayaan hari besar keagamaan tertentu saja',
        'Menyeragamkan adat istiadat seluruh pegawai mengikuti mayoritas',
        'Menghindari kerja sama lintas divisi yang berbeda budaya',
      ],
      exp: 'Semboyan Bhinneka Tunggal Ika menuntut tata kelola organisasi yang menghargai keberagaman dalam bingkai persatuan dan kesetaraan.',
    },
    {
      subtopic: 'Integritas',
      stem: (inst) => `Seorang staf di ${inst} menerima tawaran uang pelicin dari pemohon izin agar berkasnya didahulukan dari antrean resmi. Tindakan yang sesuai prinsip antikorupsi adalah...`,
      correct: 'Menolak dengan tegas dan memproses permohonan sesuai prosedur antrean yang berlaku',
      distractors: [
        'Menerima uang tersebut sebagai uang lembur tambahan',
        'Meminta pemohon mentransfer ke rekening pribadi agar tidak terlihat',
        'Mendahulukan berkas tanpa mencatat di sistem antrean',
        'Menyuruh rekan lain menerima uang tersebut atas nama tim',
      ],
      exp: 'Menerima uang pelicin termasuk tindak pidana suap/pungli yang merusak integritas pelayanan publik.',
    },
    {
      subtopic: 'Pancasila',
      stem: (inst) => `Saat menyusun program bantuan sosial di ${inst}, tim memastikan penyaluran tepat sasaran kepada warga prasejahtera di daerah terpencil. Hal ini selaras dengan sila Pancasila yaitu...`,
      correct: 'Sila kelima: Keadilan Sosial bagi Seluruh Rakyat Indonesia',
      distractors: [
        'Sila pertama: Ketuhanan Yang Maha Esa',
        'Sila kedua: Kemanusiaan yang Adil dan Beradab semata tanpa dimensi pemerataan ekonomi',
        'Sila ketiga: Persatuan Indonesia secara militer',
        'Sila keempat: Kerakyatan tanpa mempertimbangkan kesejahteraan',
      ],
      exp: 'Pemerataan kesejahteraan dan perlindungan bagi masyarakat prasejahtera merupakan inti dari Sila ke-5 Pancasila.',
    },
    {
      subtopic: 'Bela Negara',
      stem: (inst) => `Pegawai baru di ${inst} mengikuti pelatihan kesiapsiagaan menjaga kerahasiaan data negara dan menolak penyebaran hoaks. Kegiatan tersebut merupakan bentuk...`,
      correct: 'Implementasi bela negara nonfisik dalam bidang keamanan informasi dan ideologi',
      distractors: [
        'Pelanggaran kebebasan berekspresi di ruang publik',
        'Tugas eksklusif militer yang tidak relevan bagi ASN',
        'Upaya pembatasan akses layanan masyarakat',
        'Kebijakan administratif tanpa kaitan dengan ketahanan nasional',
      ],
      exp: 'Menjaga data negara dan menangkal disinformasi adalah bagian dari bela negara nonfisik sesuai profesi ASN.',
    },
    {
      subtopic: 'NKRI & Otonomi Daerah',
      stem: (inst) => `Dalam koordinasi antara ${inst} dan pemerintah daerah terkait layanan dasar masyarakat, prinsip Negara Kesatuan Republik Indonesia menekankan bahwa...`,
      correct: 'Otonomi daerah dilaksanakan seluas-luasnya dalam kerangka tetap menjaga keutuhan NKRI',
      distractors: [
        'Setiap daerah memiliki kedaulatan terpisah dari pemerintah pusat',
        'Pemerintah daerah berhak membuat kebijakan pertahanan militer sendiri',
        'Pemerintah pusat tidak berwenang melakukan pembinaan terhadap daerah',
        'Undang-undang nasional tidak berlaku di wilayah otonomi khusus',
      ],
      exp: 'Pasal 18 UUD 1945 menegaskan otonomi daerah berada dalam bingkai Negara Kesatuan Republik Indonesia (NKRI).',
    },
  ];

  for (const inst of konteksInstansi) {
    for (const tmpl of scenarioTemplates) {
      if (results.length >= count) break;
      addQ(
        tmpl.subtopic,
        'Sedang',
        tmpl.stem(inst),
        tmpl.correct,
        tmpl.distractors,
        tmpl.exp
      );
    }
    if (results.length >= count) break;
  }

  // Jika masih kurang dari target count, tambah variasi fakta UUD/Pancasila berbasis studi kasus
  let extraCounter = 1;
  while (results.length < count) {
    const f = uudFacts[extraCounter % uudFacts.length];
    const others = uudFacts.filter((x) => x.pasal !== f.pasal);
    addQ(
      'UUD 1945',
      'Sulit',
      `[Latihan Pasal #${extraCounter}] Dalam penyelenggaraan pemerintahan yang konstitusional, dasar hukum mengenai "${f.topik}" merujuk pada...`,
      `${f.pasal} UUD 1945 (${f.isi})`,
      shuffle(others).slice(0, 4).map((x) => `${x.pasal} UUD 1945 (${x.isi})`),
      `Pengaturan konstitusional mengenai ${f.topik} terdapat pada ${f.pasal} UUD 1945.`
    );
    extraCounter++;
  }

  return results;
}

// ============================================================================
// 2. TIU GENERATOR (320 soal tambahan -> total 340 TIU)
// ============================================================================
function generateTIU(startNum, count) {
  const results = [];
  const usedQuestions = new Set(BASE_QUESTIONS.map((q) => q.question));
  let idx = startNum;

  const addQ = (subtopic, difficulty, question, options, correctKey, explanation) => {
    if (results.length >= count) return;
    if (usedQuestions.has(question)) return;
    usedQuestions.add(question);
    results.push({
      id: `TIU-${String(idx).padStart(3, '0')}`,
      category: 'TIU',
      subtopic,
      difficulty,
      question,
      options,
      correctKey,
      explanation,
    });
    idx++;
  };

  // A. Deret Angka (90 soal: aritmetika bertingkat, selang-seling, geometri)
  for (let i = 0; i < 45; i++) {
    const a1 = 2 + (i % 9);
    const d1 = 2 + (i % 5);
    const inc = 2 + Math.floor(i / 15);
    const seq = [a1];
    for (let k = 0; k < 5; k++) {
      seq.push(seq[seq.length - 1] + d1 + k * inc);
    }
    const nextVal = seq[seq.length - 1] + d1 + 5 * inc;
    const { options, correctKey } = makeNumericOptions(nextVal);
    addQ(
      'Deret Angka',
      'Sedang',
      `Tentukan angka selanjutnya dari deret berikut: ${seq.join(', ')}, ...`,
      options,
      correctKey,
      `Selisih antar suku bertambah +${inc} di setiap langkah (+${d1}, +${d1 + inc}, +${d1 + 2 * inc}, +${d1 + 3 * inc}, +${d1 + 4 * inc}). Selisih berikutnya adalah +${d1 + 5 * inc}, sehingga ${seq[5]} + ${d1 + 5 * inc} = ${nextVal}.`
    );
  }

  for (let i = 0; i < 45; i++) {
    const startA = 3 + (i % 7);
    const multA = 2;
    let startB = 11 + (i % 11) * 2;
    const addB = 4 + (i % 6);
    const makeSeq = (sb) => [
      startA,
      sb,
      startA * multA,
      sb + addB,
      startA * multA * multA,
      sb + 2 * addB,
      startA * multA * multA * multA,
    ];
    let seq = makeSeq(startB);
    // Pastikan tidak ada dua suku berurutan yang bernilai sama (mis. [28, 28])
    while (seq.some((v, k) => k > 0 && v === seq[k - 1])) {
      startB += 3;
      seq = makeSeq(startB);
    }
    const nextVal = startB + 3 * addB;
    const { options, correctKey } = makeNumericOptions(nextVal);
    addQ(
      'Deret Angka',
      'Sulit',
      `Tentukan suku ke-8 dari pola bilangan berikut: ${seq.join(', ')}, ...`,
      options,
      correctKey,
      `Deret menggunakan dua larik selang-seling. Larik ganjil dikali 2 (${startA}, ${startA * 2}, ${startA * 4}, ${startA * 8}). Larik genap ditambah ${addB} (${startB}, ${startB + addB}, ${startB + 2 * addB}), sehingga suku ke-8 adalah ${startB + 2 * addB} + ${addB} = ${nextVal}.`
    );
  }

  // B. Deret Huruf (40 soal)
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < 40; i++) {
    const start = i % 8;
    const step = 2 + (i % 3);
    const letters = [];
    for (let k = 0; k < 5; k++) {
      letters.push(ALPHABET[(start + k * step) % 26]);
    }
    const nextChar = ALPHABET[(start + 5 * step) % 26];
    const distractors = [];
    for (const off of [-2, -1, 1, 2, 3]) {
      const c = ALPHABET[(start + 5 * step + off + 26) % 26];
      if (c !== nextChar && !distractors.includes(c)) distractors.push(c);
    }
    const { options, correctKey } = makeMcqOptions(nextChar, distractors);
    addQ(
      'Deret Huruf',
      'Mudah',
      `Tentukan huruf selanjutnya dari pola berikut: ${letters.join(', ')}, ...`,
      options,
      correctKey,
      `Setiap huruf meloncat +${step} urutan pada abjad (${letters.join(' → ')}). Setelah ${letters[4]}, maju ${step} huruf menghasilkan ${nextChar}.`
    );
  }

  // C. Aritmetika Sosial & Persentase (60 soal)
  for (let i = 0; i < 30; i++) {
    const discountPct = [10, 15, 20, 25, 30][i % 5];
    const basePrice = (8 + (i % 15)) * 20000; // 160.000 - 440.000
    const finalPrice = (basePrice * (100 - discountPct)) / 100;
    const { options, correctKey } = makeNumericOptions(basePrice, (n) => `Rp${n.toLocaleString('id-ID')}`);
    addQ(
      'Persentase & Diskon',
      'Mudah',
      `Setelah mendapat diskon ${discountPct}%, harga sebuah barang menjadi Rp${finalPrice.toLocaleString('id-ID')}. Berapakah harga barang tersebut sebelum diskon?`,
      options,
      correctKey,
      `Harga setelah diskon adalah ${100 - discountPct}% dari harga asli. Maka Harga Asli = Rp${finalPrice.toLocaleString('id-ID')} / ${((100 - discountPct) / 100).toFixed(2)} = Rp${basePrice.toLocaleString('id-ID')}.`
    );
  }

  for (let i = 0; i < 30; i++) {
    const workers1 = 6 + (i % 6) * 2; // 6, 8, 10, 12, 14, 16
    const days1 = 15 + Math.floor(i / 6) * 5; // 15, 20, 25, 30, 35
    const totalManDays = workers1 * days1;
    // Cari pembagi agar bulat
    const factor = (i % 2 === 0) ? 2 : 3;
    const days2 = Math.max(5, Math.floor(days1 / factor) * (factor === 2 ? 1 : 2));
    // Agar pasti bulat, konstruksi dari targetWorkers
    const targetWorkers = workers1 + 2 + (i % 5) * 2;
    const exactDays1 = targetWorkers * (2 + (i % 3));
    const exactDays2 = workers1 * (2 + (i % 3));
    const extraWorkers = targetWorkers - workers1;
    const { options, correctKey } = makeNumericOptions(extraWorkers, (n) => `${n} orang`);
    addQ(
      'Perbandingan Berbalik Nilai',
      'Sedang',
      `Suatu pekerjaan penginputan data dapat diselesaikan oleh ${workers1} orang dalam waktu ${exactDays1} hari. Jika pekerjaan harus selesai dalam ${exactDays2} hari, berapa tambahan pekerja yang diperlukan?`,
      options,
      correctKey,
      `Perbandingan berbalik nilai: ${workers1} × ${exactDays1} = N × ${exactDays2} → N = ${targetWorkers} orang. Tambahan pekerja = ${targetWorkers} - ${workers1} = ${extraWorkers} orang.`
    );
  }

  // D. Perbandingan Kuantitatif (45 soal)
  for (let i = 0; i < 45; i++) {
    const pct = [20, 25, 30, 40, 50][i % 5];
    const baseA = 120 + (i % 9) * 20;
    const xVal = (pct / 100) * baseA;
    const num = [1, 2, 3][i % 3];
    const den = [4, 5, 6][Math.floor(i / 5) % 3];
    let baseB = den * (10 + (i % 12));
    let yVal = (num / den) * baseB;
    // Hindari rasio 2x agar opsi 'x = 2y' dan '2x = y' tidak bentrok dengan 'x > y' / 'x < y'
    while (xVal === 2 * yVal || yVal === 2 * xVal) {
      baseB += den;
      yVal = (num / den) * baseB;
    }

    let relation = 'x = y';
    if (xVal > yVal) relation = 'x > y';
    else if (xVal < yVal) relation = 'x < y';

    const { options, correctKey } = makeMcqOptions(relation, [
      'x > y',
      'x < y',
      'x = y',
      'x = 2y',
      '2x = y',
    ]);
    addQ(
      'Perbandingan Kuantitatif',
      'Sedang',
      `Diketahui x = ${pct}% dari ${baseA} dan y = ${num}/${den} dari ${baseB}. Hubungan antara x dan y yang tepat adalah...`,
      options,
      correctKey,
      `x = ${pct}% × ${baseA} = ${xVal}, sedangkan y = (${num}/${den}) × ${baseB} = ${yVal}. Dengan demikian ${relation}.`
    );
  }

  // E. Kecepatan, Jarak, dan Waktu (30 soal)
  for (let i = 0; i < 30; i++) {
    const v1 = 40 + (i % 5) * 10; // 40..80
    // Pilih selisih kecepatan yang membagi (v1 * headStartHours * 60) secara bulat
    const headStartHours = (i % 2 === 0) ? 1 : 0.5;
    let dv = 15 + (i % 3) * 5;
    while (Math.abs((v1 * headStartHours * 60) / dv - Math.round((v1 * headStartHours * 60) / dv)) > 1e-6) {
      dv += 5;
    }
    const v2 = v1 + dv;
    const catchUpMinutes = Math.round((v1 * headStartHours * 60) / dv);
    const catchUpHours = catchUpMinutes / 60;
    const distance = (v2 * catchUpMinutes) / 60;
    const roundedCatchUp = Number(catchUpHours.toFixed(2));
    const startHour = 7 + (i % 3);
    const startBHour = startHour + (headStartHours === 1 ? 1 : 0);
    const startMin = headStartHours === 0.5 ? 30 : 0;
    const totalMinutes = startBHour * 60 + startMin + catchUpMinutes;
    const arriveH = Math.floor(totalMinutes / 60);
    const arriveM = totalMinutes % 60;
    const timeStr = `${String(arriveH).padStart(2, '0')}.${String(arriveM).padStart(2, '0')}`;
    const distractors = [30, -30, 60, -60, 90, 120]
      .map((dm) => totalMinutes + dm)
      .filter((tm) => tm >= 0 && tm < 24 * 60 && tm !== totalMinutes)
      .slice(0, 4)
      .map((tm) => `${String(Math.floor(tm / 60)).padStart(2, '0')}.${String(tm % 60).padStart(2, '0')}`);
    const { options, correctKey } = makeMcqOptions(timeStr, distractors);
    addQ(
      'Kecepatan & Jarak',
      'Sulit',
      `Kendaraan A berangkat pukul ${String(startHour).padStart(2, '0')}.00 dengan kecepatan ${v1} km/jam. Pukul ${String(startBHour).padStart(2, '0')}.${headStartHours === 0.5 ? '30' : '00'}, kendaraan B menyusul dari titik yang sama dengan kecepatan ${v2} km/jam. Pada pukul berapa kendaraan B menyusul kendaraan A?`,
      options,
      correctKey,
      `Jarak duluan A = ${v1} × ${headStartHours} = ${v1 * headStartHours} km. Waktu susul = ${v1 * headStartHours} / (${v2} - ${v1}) = ${roundedCatchUp} jam (${catchUpMinutes} menit) setelah B berangkat, yaitu pukul ${timeStr} (jarak ${distance.toFixed(1)} km).`
    );
  }

  // F. Analogi Verbal (30 soal)
  const analogies = [
    ['MATA', 'MELIHAT', 'TELINGA : MENDENGAR', ['HIDUNG : BERJALAN', 'KULIT : BERBICARA', 'MULUT : MELIHAT', 'KAKI : MENULIS']],
    ['PENA', 'TINTA', 'MOBIL : BENSIN', ['BUKU : KERTAS', 'MEJA : KAYU', 'LAMPU : GELAP', 'PINTU : KUNCI']],
    ['API', 'PANAS', 'ES : DINGIN', ['AIR : KERING', 'BATU : LUNAK', 'ANGIN : DIAM', 'MATAHARI : GELAP']],
    ['LAPAR', 'MAKAN', 'HAUS : MINUM', ['LUKA : PISAU', 'DINGIN : API', 'LELAH : BERLARI', 'NGANTUK : BEKERJA']],
    ['KAYU', 'MEJA', 'BENANG : KAIN', ['BESI : KARAT', 'AIR : GELAS', 'DAUN : POHON', 'KACA : CAHAYA']],
    ['GURU', 'SEKOLAH', 'HAKIM : PENGADILAN', ['DOKTER : OBAT', 'PETANI : CANGKUL', 'NELAYAN : JARING', 'PILOT : PESAWAT']],
    ['SIANG', 'MATAHARI', 'MALAM : BULAN', ['HUJAN : PAYUNG', 'PAGI : EMBUN', 'PANAS : API', 'GELAP : LAMPU']],
    ['SEPATU', 'KAKI', 'TOPI : KEPALA', ['BAJU : LEMARI', 'CINCIN : JARI', 'TAS : BUKU', 'KACAMATA : HIDUNG']],
    ['KATA', 'KALIMAT', 'BAIT : PUISI', ['HURUF : KERTAS', 'ANGKA : BUKU', 'GARIS : PENSIL', 'WARNA : KUAS']],
    ['PEGAWAI', 'GAJI', 'PEDAGANG : LABA', ['SISWA : SEKOLAH', 'DOKTER : PASIEN', 'PENULIS : BUKU', 'ATLET : LARI']],
    ['OBAT', 'APOTEK', 'BUKU : PERPUSTAKAAN', ['ROTAN : HUTAN', 'IKAN : KOLAM', 'UANG : DOMPET', 'SURAT : AMPLOP']],
    ['KERING', 'BASAH', 'TERANG : GELAP', ['TINGGI : BESAR', 'CEPAT : LARI', 'PANAS : API', 'KUAT : KERAS']],
    ['KOMPAS', 'ARAH', 'TERMOMETER : SUHU', ['JAM : DETIK', 'PENGGARIS : PANJANG', 'NERACA : BERAT', 'KAMERA : LENSA']],
    ['PETANI', 'SAWAH', 'NELAYAN : LAUT', ['DOKTER : STETOSKOP', 'PILOT : BANDARA', 'KARYAWAN : GAJI', 'SOPIR : STIR']],
    ['AKAR', 'POHON', 'FONDASI : GEDUNG', ['ATAP : GENTENG', 'DAUN : RANTING', 'PINTU : RUMAH', 'JENDELA : KACA']],
    ['GEMPA', 'SEISMOGRAF', 'KECEPATAN : SPIDOMETER', ['SUHU : DINGIN', 'HUJAN : AWAN', 'ANGIN : BADAI', 'WAKTU : KALENDER']],
    ['TELUR', 'AYAM', 'KEPONGPONG : KUPU-KUPU', ['BIJI : TANAH', 'AIR : ES', 'SUSU : KEJU', 'KAYU : ABU']],
    ['SUARA', 'MIKROFON', 'GAMBAR : PROYEKTOR', ['MUSIK : TELINGA', 'LAMPU : SAKELAR', 'BUKU : PENA', 'KERTAS : PRINTER']],
    ['PRESIDEN', 'NEGARA', 'GUBERNUR : PROVINSI', ['CAMAT : KOTA', 'MENTERI : DPR', 'LURAH : KABUPATEN', 'KETUA : ANGGOTA']],
    ['KAPAL', 'PELABUHAN', 'PESAWAT : BANDARA', ['KERETA : REL', 'MOBIL : GARASI', 'SEPEDA : JALAN', 'BUS : PENUMPANG']],
    ['BIOLOGI', 'MAKHLUK HIDUP', 'ASTRONOMI : BENDA LANGIT', ['GEOGRAFI : SEJARAH', 'FISIKA : ANGKA', 'KIMIA : BATU', 'EKONOMI : HUKUM']],
    ['PENULIS', 'NOVEL', 'KOMPONIS : LAGU', ['PELUKIS : KANVAS', 'AKTOR : PANGGUNG', 'SUTRADARA : KAMERA', 'PENYANYI : MIKROFON']],
    ['GARAM', 'ASIN', 'GULA : MANIS', ['CABAI : MERAH', 'KOPI : HITAM', 'ASAM : JERUK', 'AIR : CAIR']],
    ['BENIH', 'PANEN', 'BELAJAR : PRESTASI', ['TIDUR : MIMPI', 'MAKAN : KENYANG', 'LARI : LELAH', 'KERJA : KANTOR']],
    ['KULIT', 'SISIK', 'BURUNG : BULU', ['KUCING : CAKAR', 'GAJAH : BELALAI', 'SAPI : TANDUK', 'KUDA : KUKU']],
    ['BINTANG', 'GALAKSI', 'PULAU : KEPULAUAN', ['GUNUNG : LEMBAH', 'SUNGAI : LAUT', 'POHON : DAUN', 'BATU : PASIR']],
    ['PENYAKIT', 'VAKSIN', 'KEBAKARAN : PEMADAM', ['HUJAN : AWAN', 'BANJIR : AIR', 'LAPAR : PUASA', 'DINGIN : SALJU']],
    ['DOMPET', 'UANG', 'ALBUM : FOTO', ['TAS : BAHU', 'MEJA : KURSI', 'RAK : SEPATU', 'GELAS : KACA']],
    ['PERAK', 'LOGAM', 'MELATI : BUNGA', ['EMAS : CINCIN', 'KAYU : HUTAN', 'AIR : SUNGAI', 'BATU : GUNUNG']],
    ['DISIPLIN', 'TERTIB', 'JUJUR : DIPERCAYA', ['MALAS : TIDUR', 'MARAH : DIAM', 'CEPAT : LARI', 'KAYA : HARTA']],
  ];

  for (const [a, b, corr, dists] of analogies) {
    const { options, correctKey } = makeMcqOptions(corr, dists);
    addQ(
      'Analogi Verbal',
      'Mudah',
      `${a} : ${b} = ... : ...`,
      options,
      correctKey,
      `Hubungan padanan kata "${a} : ${b}" setara dengan "${corr}".`
    );
  }

  // G. Rata-rata & Peluang (25 soal)
  for (let i = 0; i < 25; i++) {
    const n1 = 5 + (i % 5);
    const avg1 = 70 + (i % 6) * 2;
    const n2 = 5;
    const avgNew = avg1 + 2 + (i % 3);
    const sumTotal = (n1 + n2) * avgNew;
    const sum1 = n1 * avg1;
    const avg2 = (sumTotal - sum1) / n2;
    const { options, correctKey } = makeNumericOptions(avg2);
    addQ(
      'Rata-rata',
      'Sedang',
      `Rata-rata nilai ${n1} peserta adalah ${avg1}. Jika ditambah ${n2} peserta baru, rata-rata gabungannya menjadi ${avgNew}. Berapakah rata-rata nilai dari ${n2} peserta baru tersebut?`,
      options,
      correctKey,
      `Jumlah nilai awal = ${n1} × ${avg1} = ${sum1}. Jumlah nilai akhir = ${n1 + n2} × ${avgNew} = ${sumTotal}. Rata-rata ${n2} peserta baru = (${sumTotal} - ${sum1}) / ${n2} = ${avg2}.`
    );
  }

  // H. Operasi Aljabar & Pecahan (50 soal untuk memastikan total >= 340)
  for (let i = 0; i < 50; i++) {
    const a = 2 + (i % 7);
    const b = 3 + (Math.floor(i / 7) % 6);
    const k = 4 + (i % 5);
    const mult = a * b;
    const ans = (a + b) * k;
    const { options, correctKey } = makeNumericOptions(ans);
    addQ(
      'Pecahan & Aljabar',
      'Mudah',
      `Hasil dari (${k}/${a} + ${k}/${b}) × ${mult} adalah...`,
      options,
      correctKey,
      `(${k}/${a} × ${mult}) + (${k}/${b} × ${mult}) = ${k * b} + ${k * a} = ${ans}.`
    );
  }

  return results;
}

// ============================================================================
// 3. TKP GENERATOR (320 soal tambahan -> total 340 TKP)
// ============================================================================
function generateTKP(startNum, count) {
  const results = [];
  const usedQuestions = new Set(BASE_QUESTIONS.map((q) => q.question));
  let idx = startNum;

  const aspects = [
    {
      subtopic: 'Pelayanan Publik',
      contexts: [
        'loket pelayanan perizinan', 'puskesmas kecamatan', 'kantor samsat', 'mal pelayanan publik',
        'loket administrasi kependudukan', 'layanan pengaduan konsumen', 'kantor pertanahan',
        'unit layanan terpadu kampus', 'kantor pajak pratama', 'layanan administrasi perbankan daerah',
      ],
      situations: [
        'seorang pemohon tampak kebingungan memahami alur pengurusan berkas daring',
        'antrean warga membludak sementara satu rekan loket sedang izin mendadak',
        'seorang ibu membawa balita kesulitan berdiri lama menunggu giliran',
        'warga dari desa terpencil datang membawa berkas yang formatnya sudah kedaluwarsa',
        'pemohon meminta penjelasan mengenai keterlambatan penerbitan dokumennya',
        'seorang warga lansia tidak membawa ponsel untuk memindai kode QR antrean',
      ],
      opts: [
        { text: 'Menyambut ramah, membantu mengarahkan solusi secara cepat sesuai prosedur, dan memastikan warga terlayani dengan nyaman', score: 5 },
        { text: 'Memberikan penjelasan singkat lalu memintanya membaca papan pengumuman di ruang tunggu', score: 4 },
        { text: 'Tetap fokus melayani antrean reguler agar waktu pelayanan tidak terganggu', score: 3 },
        { text: 'Memintanya kembali esok hari setelah melengkapi seluruh persyaratan sendiri', score: 2 },
        { text: 'Mengabaikan keluhannya karena dianggap bukan bagian dari tugas utama Anda', score: 1 },
      ],
      exp: 'Pelayanan publik berorientasi pada kepuasan masyarakat: bersikap ramah, solutif, proaktif membantu tanpa melanggar SOP (poin 5).',
    },
    {
      subtopic: 'Profesionalisme',
      contexts: [
        'penyusunan laporan kinerja triwulan', 'audit internal anggaran', 'proyek digitalisasi arsip',
        'evaluasi capaian unit kerja', 'pelaksanaan rapat pimpinan', 'penyusunan rencana strategis',
        'pengelolaan dokumen rahasia negara', 'penilaian kinerja pegawai', 'pelaporan realisasi kegiatan',
        'penyelesaian tugas mendadak akhir pekan',
      ],
      situations: [
        'atasan meminta revisi mendadak padahal jadwal pulang kantor sudah hampir tiba',
        'Anda menemukan ketidaksesuaian data antara laporan lapangan dan rekapitulasi pusat',
        'beban kerja meningkat drastis menjelang penutupan tahun anggaran',
        'rekan satu tim meminta Anda menandatangani laporan yang belum selesai diverifikasi',
        'Anda ditugaskan menangani pekerjaan baru yang belum pernah Anda kerjakan sebelumnya',
        'muncul gangguan teknis pada perangkat kerja tepat sebelum presentasi penting',
      ],
      opts: [
        { text: 'Tetap tenang, memverifikasi data secara akurat, berkoordinasi dengan atasan, dan menuntaskan tugas sesuai standar mutu', score: 5 },
        { text: 'Mengerjakan bagian yang paling mudah dahulu sambil menunggu arahan lanjutan', score: 4 },
        { text: 'Menyelesaikan tugas seadanya agar tidak melewati tenggat waktu', score: 3 },
        { text: 'Meminta rekan lain mengambil alih tugas karena merasa bukan tanggung jawab Anda', score: 2 },
        { text: 'Menunda pengerjaan hingga minggu depan tanpa memberi kabar kepada atasan', score: 1 },
      ],
      exp: 'Profesionalisme ASN menuntut akuntabilitas, ketelitian, ketenangan di bawah tekanan, dan komitmen terhadap kualitas kerja (poin 5).',
    },
    {
      subtopic: 'Jejaring Kerja',
      contexts: [
        'tim lintas bidang', 'forum koordinasi antarinstansi', 'kelompok kerja inovasi layanan',
        'panitia acara peringatan hari nasional', 'satgas percepatan layanan publik', 'rapat sinergi pusat dan daerah',
        'proyek integrasi data kependudukan', 'tim penyusun standar operasional prosedur', 'komite penjaminan mutu',
        'kolaborasi dengan mitra masyarakat',
      ],
      situations: [
        'terjadi perbedaan pendapat yang tajam mengenai pembagian peran antarbagian',
        'salah satu anggota tim tertinggal progresnya karena kendala teknis',
        'komunikasi antarbidang terhambat akibat perbedaan jadwal rapat',
        'usulan Anda tidak disetujui oleh mayoritas peserta rapat koordinasi',
        'anggota baru tampak canggung dan belum memahami alur kerja tim',
        'pihak mitra eksternal mengajukan perubahan jadwal secara mendadak',
      ],
      opts: [
        { text: 'Membangun komunikasi terbuka, mendengarkan perspektif semua pihak, dan merumuskan solusi kolaboratif demi target bersama', score: 5 },
        { text: 'Mengikuti keputusan pimpinan rapat tanpa ikut memberi masukan tambahan', score: 4 },
        { text: 'Fokus menyelesaikan porsi tugas pribadi tanpa mencampuri kendala anggota lain', score: 3 },
        { text: 'Menyerahkan penyelesaian perbedaan pendapat kepada waktu tanpa mediasi', score: 2 },
        { text: 'Menolak bekerja sama dengan pihak yang berbeda pendapat dengan Anda', score: 1 },
      ],
      exp: 'Jejaring kerja menilai kemampuan berkolaborasi, komunikasi empatik, serta orientasi pada keberhasilan tim (poin 5).',
    },
    {
      subtopic: 'Sosial Budaya',
      contexts: [
        'unit kerja di daerah perbatasan', 'lingkungan kantor multikultural', 'kegiatan bakti sosial masyarakat',
        'penugasan mutasi ke provinsi baru', 'acara peringatan hari besar keagamaan', 'musyawarah warga binaan',
        'sosialisasi program pemerintah di desa adat', 'pertukaran pegawai antardaerah', 'pelayanan masyarakat pesisir',
        'kegiatan gotong royong lingkungan kantor',
      ],
      situations: [
        'terdapat perbedaan kebiasaan komunikasi dan tata krama antara Anda dan warga setempat',
        'rekan kerja baru memiliki logat dan tradisi daerah yang berbeda dari mayoritas pegawai',
        'sebagian warga masih ragu menerima program baru karena kekhawatiran terhadap budaya lokal',
        'terjadi kesalahpahaman kecil akibat perbedaan istilah bahasa daerah dalam percakapan',
        'Anda diundang menghadiri acara adat masyarakat setempat di luar jam dinas',
        'muncul candaan bernuansa stereotip suku di ruang istirahat kantor',
      ],
      opts: [
        { text: 'Bersikap inklusif, mempelajari serta menghormati kearifan lokal, dan menjalin komunikasi santun untuk menjaga kerukunan', score: 5 },
        { text: 'Tetap bersikap sopan meski lebih nyaman berinteraksi dengan rekan sedaerah', score: 4 },
        { text: 'Menjaga jarak agar tidak terjadi kesalahpahaman budaya', score: 3 },
        { text: 'Menganggap kebiasaan daerah asal Anda lebih baik dan mencoba menerapkannya', score: 2 },
        { text: 'Menghindari interaksi sosial dengan masyarakat maupun rekan yang berbeda latar belakang', score: 1 },
      ],
      exp: 'Kompetensi sosial budaya menuntut ASN menjadi perekat bangsa yang adaptif, toleran, dan menghargai keberagaman (poin 5).',
    },
    {
      subtopic: 'Teknologi Informasi (TIK)',
      contexts: [
        'penerapan aplikasi e-office baru', 'pengamanan data kepegawaian berbasis cloud', 'rapat koordinasi daring',
        'sistem pengarsipan digital terpadu', 'layanan pengaduan berbasis aplikasi seluler', 'pengisian laporan kinerja elektronik',
        'penggunaan tanda tangan elektronik tersertifikasi', 'portal layanan publik satu pintu', 'pelatihan literasi digital ASN',
        'pengelolaan website informasi instansi',
      ],
      situations: [
        'banyak rekan kerja senior merasa kesulitan beradaptasi dengan antarmuka aplikasi baru',
        'Anda menerima tautan mencurigakan yang mengatasnamakan pembaruan sistem kepegawaian',
        'aplikasi pelaporan mengalami pembaruan fitur tepat menjelang batas akhir pengumpulan',
        'dokumen kerja masih sering tercecer karena belum menggunakan penyimpanan bersama yang terstruktur',
        'ada rekan yang membagikan kata sandi akun sistem internal di grup percakapan umum',
        'masyarakat mengeluhkan formulir daring terlalu rumit diakses melalui ponsel',
      ],
      opts: [
        { text: 'Cepat mempelajari sistem baru, menjaga keamanan data/kata sandi, serta proaktif membantu rekan dan memberi masukan perbaikan', score: 5 },
        { text: 'Menguasai fitur yang diperlukan untuk tugas pribadi tanpa mengganggu rekan lain', score: 4 },
        { text: 'Menunggu jadwal pelatihan resmi sebelum mencoba menggunakan fitur baru', score: 3 },
        { text: 'Tetap memakai cara manual karena merasa lebih terbiasa dengan kertas', score: 2 },
        { text: 'Mengeluhkan sistem digital tersebut di media sosial karena dianggap merepotkan', score: 1 },
      ],
      exp: 'Penguasaan TIK mencakup kemampuan adaptasi digital, keamanan informasi, dan kesediaan berbagi pengetahuan kepada tim (poin 5).',
    },
    {
      subtopic: 'Anti-Radikalisme',
      contexts: [
        'grup percakapan internal pegawai', 'forum diskusi terbuka instansi', 'media sosial pribadi ASN',
        'rapat evaluasi kebijakan kepegawaian', 'kegiatan pembinaan ideologi Pancasila', 'lingkungan perumahan dinas',
        'seleksi panitia kegiatan kantor', 'publikasi konten informasi resmi', 'diskusi menjelang tahun politik',
        'orientasi CPNS baru',
      ],
      situations: [
        'seorang rekan membagikan informasi provokatif yang belum terverifikasi dan menyudutkan kelompok tertentu',
        'ada ajakan untuk bersikap tidak netral terhadap salah satu kontestan politik dengan alasan solidaritas',
        'muncul usulan kebijakan internal yang berpotensi mendiskriminasi latar belakang agama atau suku tertentu',
        'seorang anggota tim menolak bekerja sama dengan rekan lain karena perbedaan keyakinan',
        'beredar narasi di media sosial yang mempertentangkan Pancasila dengan nilai-nilai kehidupan bermasyarakat',
        'rekan kerja menyebarkan ujaran kebencian terhadap kebijakan pemerintah tanpa dasar fakta',
      ],
      opts: [
        { text: 'Menolak tegas secara santun, mengklarifikasi dengan fakta dan aturan netralitas ASN, serta menjaga persatuan dan kerukunan', score: 5 },
        { text: 'Tidak ikut menyebarkan pesan tersebut dan memilih diam agar tidak terjadi perdebatan', score: 4 },
        { text: 'Keluar dari forum diskusi tanpa memberikan penjelasan atau edukasi', score: 3 },
        { text: 'Membalas dengan emosi dan kata-kata kasar di hadapan umum', score: 2 },
        { text: 'Ikut menyebarkan pesan provokatif tersebut karena merasa menarik untuk dibahas', score: 1 },
      ],
      exp: 'Sikap anti-radikalisme ASN ditunjukkan dengan ketegasan menolak hoaks, diskriminasi, dan intoleransi secara santun, berlandaskan Pancasila dan hukum (poin 5).',
    },
  ];

  // 6 aspects × 10 contexts × 6 situations = 360 kombinasi unik! Kita ambil 320 soal.
  for (const asp of aspects) {
    for (const ctx of asp.contexts) {
      for (const sit of asp.situations) {
        if (results.length >= count) break;
        const question = `Saat Anda terlibat dalam ${ctx}, ${sit}. Sikap yang paling tepat Anda lakukan adalah...`;
        if (usedQuestions.has(question)) continue;
        usedQuestions.add(question);

        const shuffledOpts = shuffle(asp.opts);
        const options = [];
        const optionScores = {};
        let bestKey = 'A';
        shuffledOpts.forEach((o, i) => {
          const key = KEYS[i];
          options.push({ key, text: o.text });
          optionScores[key] = o.score;
          if (o.score === 5) bestKey = key;
        });

        results.push({
          id: `TKP-${String(idx).padStart(3, '0')}`,
          category: 'TKP',
          subtopic: asp.subtopic,
          difficulty: idx % 3 === 0 ? 'Sulit' : idx % 2 === 0 ? 'Sedang' : 'Mudah',
          question,
          options,
          optionScores,
          explanation: `${asp.exp.replace(/\(poin 5\)\.?$/, '')}(opsi ${bestKey} = 5).`,
        });
        idx++;
      }
      if (results.length >= count) break;
    }
    if (results.length >= count) break;
  }

  return results;
}

// ============================================================================
// BUILD & VALIDATE 1.020 SOAL
// ============================================================================
const twkBase = BASE_QUESTIONS.filter((q) => q.category === 'TWK');
const tiuBase = BASE_QUESTIONS.filter((q) => q.category === 'TIU');
const tkpBase = BASE_QUESTIONS.filter((q) => q.category === 'TKP');

const twkExtra = generateTWK(twkBase.length + 1, 320);
const tiuExtra = generateTIU(tiuBase.length + 1, 320);
const tkpExtra = generateTKP(tkpBase.length + 1, 320);

const ALL_QUESTIONS = [
  ...twkBase,
  ...twkExtra,
  ...tiuBase,
  ...tiuExtra,
  ...tkpBase,
  ...tkpExtra,
];

// Validasi ketat
const idSet = new Set();
const qSet = new Set();
for (const q of ALL_QUESTIONS) {
  if (idSet.has(q.id)) throw new Error(`Duplicate ID: ${q.id}`);
  if (qSet.has(q.question)) throw new Error(`Duplicate question text at ${q.id}`);
  idSet.add(q.id);
  qSet.add(q.question);
  if (!Array.isArray(q.options) || q.options.length !== 5) {
    throw new Error(`Invalid options count at ${q.id}`);
  }
  const optTexts = new Set(q.options.map((o) => o.text.trim()));
  if (optTexts.size !== 5) {
    throw new Error(`Duplicate option text at ${q.id}`);
  }
  if (q.category === 'TKP') {
    const scores = Object.values(q.optionScores || {}).sort((a, b) => a - b);
    if (JSON.stringify(scores) !== JSON.stringify([1, 2, 3, 4, 5])) {
      throw new Error(`Invalid TKP scores at ${q.id}`);
    }
  } else {
    if (!KEYS.includes(q.correctKey)) {
      throw new Error(`Invalid correctKey at ${q.id}`);
    }
  }
}

fs.writeFileSync(outPath, JSON.stringify(ALL_QUESTIONS, null, 2), 'utf8');
console.log(
  `Generated ${ALL_QUESTIONS.length} questions -> TWK: ${twkBase.length + twkExtra.length}, TIU: ${tiuBase.length + tiuExtra.length}, TKP: ${tkpBase.length + tkpExtra.length}`
);
