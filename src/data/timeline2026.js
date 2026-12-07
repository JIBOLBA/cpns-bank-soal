export const TIMELINE_SOURCE = {
  title: 'SSCASN — Sistem Seleksi Calon Aparatur Sipil Negara (BKN)',
  url: 'https://sscasn.bkn.go.id/',
  category: 'Seleksi CASN Nasional 2026',
  checkedAt: '7 Desember 2026',
};

export const TIMELINE_2026 = [
  {
    id: 1,
    title: 'Pengumuman Lowongan',
    displayDate: '25 Nov – 9 Des 2026',
    startDate: '2026-11-25',
    endDate: '2026-12-09',
    phase: 'Pendaftaran & Administrasi',
  },
  {
    id: 2,
    title: 'Pendaftaran',
    displayDate: '27 Nov – 21 Des 2026',
    startDate: '2026-11-27',
    endDate: '2026-12-21',
    phase: 'Pendaftaran & Administrasi',
  },
  {
    id: 3,
    title: 'Pengumuman Hasil Seleksi Administrasi',
    displayDate: '5 – 8 Jan 2027',
    startDate: '2027-01-05',
    endDate: '2027-01-08',
    phase: 'Pendaftaran & Administrasi',
  },
  {
    id: 4,
    title: 'Masa Sanggah Administrasi',
    displayDate: '9 – 11 Jan 2027',
    startDate: '2027-01-09',
    endDate: '2027-01-11',
    phase: 'Pendaftaran & Administrasi',
  },
  {
    id: 5,
    title: 'Pengumuman Pasca Sanggah Administrasi',
    displayDate: '14 – 16 Jan 2027',
    startDate: '2027-01-14',
    endDate: '2027-01-16',
    phase: 'Pendaftaran & Administrasi',
  },
  {
    id: 6,
    title: 'Pengumuman Jadwal SKD/Selkom',
    displayDate: '27 Jan – 1 Feb 2027',
    startDate: '2027-01-27',
    endDate: '2027-02-01',
    phase: 'Tahap SKD',
  },
  {
    id: 7,
    title: 'Pelaksanaan SKD/Selkom',
    displayDate: '2 – 21 Feb 2027',
    startDate: '2027-02-02',
    endDate: '2027-02-21',
    phase: 'Tahap SKD',
    highlightSkd: true,
  },
  {
    id: 8,
    title: 'Pengumuman Hasil SKD/Selkom',
    displayDate: '1 – 7 Mar 2027',
    startDate: '2027-03-01',
    endDate: '2027-03-07',
    phase: 'Tahap SKD',
  },
  {
    id: 9,
    title: 'Pengumuman Jadwal SKB/SKT/SKTT',
    displayDate: '24 – 29 Mar 2027',
    startDate: '2027-03-24',
    endDate: '2027-03-29',
    phase: 'Tahap SKB',
  },
  {
    id: 10,
    title: 'Pelaksanaan SKB CAT/SKT CAT/SKTT CAT Metode CAT',
    displayDate: '30 Mar – 6 Apr 2027',
    startDate: '2027-03-30',
    endDate: '2027-04-06',
    phase: 'Tahap SKB',
  },
  {
    id: 11,
    title: 'Pelaksanaan SKB Tambahan/SKT non CAT/SKTT non CAT',
    displayDate: '3 – 12 Apr 2027',
    startDate: '2027-04-03',
    endDate: '2027-04-12',
    phase: 'Tahap SKB',
  },
  {
    id: 12,
    title: 'Pengumuman Pra Sanggah Hasil Integrasi Akhir',
    displayDate: '15 – 20 Apr 2027',
    startDate: '2027-04-15',
    endDate: '2027-04-20',
    phase: 'Kelulusan & DRH',
  },
  {
    id: 13,
    title: 'Masa Sanggah Hasil Integrasi Akhir',
    displayDate: '21 – 23 Apr 2027',
    startDate: '2027-04-21',
    endDate: '2027-04-23',
    phase: 'Kelulusan & DRH',
  },
  {
    id: 14,
    title: 'Pengumuman Pasca Sanggah Hasil Integrasi Akhir',
    displayDate: '29 Apr – 2 Mei 2027',
    startDate: '2027-04-29',
    endDate: '2027-05-02',
    phase: 'Kelulusan & DRH',
  },
  {
    id: 15,
    title: 'Pengisian DRH',
    displayDate: '3 – 17 Mei 2027',
    startDate: '2027-05-03',
    endDate: '2027-05-17',
    phase: 'Kelulusan & DRH',
  },
];

export function getStageStatus(startDate, endDate, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const msPerDay = 24 * 60 * 60 * 1000;

  if (today > end) {
    return { code: 'done', label: 'Selesai', diffDays: 0 };
  }
  if (today >= start && today <= end) {
    const daysLeft = Math.round((end - today) / msPerDay);
    return {
      code: 'active',
      label: daysLeft === 0 ? 'Hari Terakhir' : `Berlangsung (${daysLeft} hari lagi)`,
      diffDays: daysLeft,
    };
  }
  const daysToStart = Math.round((start - today) / msPerDay);
  return {
    code: 'upcoming',
    label: `${daysToStart} hari lagi`,
    diffDays: daysToStart,
  };
}
