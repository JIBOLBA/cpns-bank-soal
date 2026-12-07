import questionsData from './questions.json';

export const CATEGORIES = {
  TWK: {
    id: 'TWK',
    name: 'Tes Wawasan Kebangsaan',
    shortName: 'TWK',
    description: 'Menguji penguasaan pengetahuan dan kemampuan mengimplementasikan nilai-nilai kebangsaan Indonesia.',
    passingGradeFull: 65,
    fullCount: 30,
    maxScorePerQuestion: 5,
    color: '#2563eb',
    bgLight: '#eff6ff',
    borderLight: '#bfdbfe',
  },
  TIU: {
    id: 'TIU',
    name: 'Tes Intelegensia Umum',
    shortName: 'TIU',
    description: 'Menguji kemampuan verbal, numerik, figural, serta penalaran logis dan analitis.',
    passingGradeFull: 80,
    fullCount: 35,
    maxScorePerQuestion: 5,
    color: '#7c3aed',
    bgLight: '#f5f3ff',
    borderLight: '#ddd6fe',
  },
  TKP: {
    id: 'TKP',
    name: 'Tes Karakteristik Pribadi',
    shortName: 'TKP',
    description: 'Menguji perilaku, pelayanan publik, jejaring kerja, profesionalisme, sosial budaya, TIK, dan anti-radikalisme.',
    passingGradeFull: 166,
    fullCount: 45,
    maxScorePerQuestion: 5,
    color: '#059669',
    bgLight: '#ecfdf5',
    borderLight: '#a7f3d0',
  },
};

export const QUESTIONS = questionsData;
