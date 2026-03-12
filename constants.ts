
import { ChecklistItem, SubstitutionItem } from './types';

export const SPIRITUAL_GEMS = [
  {
    verse: "إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ",
    ref: "QS. Az-Zumar: 10",
    meaning: "Sesungguhnya hanya orang-orang yang bersabarlah yang dicukupkan pahala mereka tanpa batas.",
    note: "Sabar dalam memasak menu Thayyib, sabar dalam membersamai ananda, semua ada hitungannya di sisi Allah."
  }
];

export const FOOD_SUBSTITUTIONS: SubstitutionItem[] = [
  {
    category: "Karbohidrat Pokok",
    avoid: ["Roti tawar terigu", "Mie instan terigu", "Sereal gandum"],
    replace: ["Nasi putih/merah", "Bihun beras", "Singkong/Ubi rebus", "Tepung Beras/Sagu"],
    notes: "Gunakan umbi-umbian lokal yang segar dan alami."
  },
  {
    category: "Produk Susu",
    avoid: ["Susu sapi cair/bubuk", "Keju sapi", "Yoghurt susu sapi"],
    replace: ["Susu kelapa (Santan)", "Susu Beras", "Susu Almond (jika tidak alergi)"],
    notes: "Kalsium bisa didapat dari sayuran hijau dan teri medan."
  }
];

export const IMPLEMENTATION_CHECKLIST: ChecklistItem[] = [
  { id: 'p1', label: 'Baca Bab 2: Gut-Brain Axis', completed: false, category: 'Edukasi' },
  { id: 'p2', label: 'Audit Dapur (Gluten & Casein)', completed: false, category: 'Persiapan' },
  { id: 'p3', label: 'Niat Lillah (Amanah & Sabar)', completed: false, category: 'Spiritual' }
];

export const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: 'd1', label: 'Sarapan GFCF', completed: false, category: 'Menu' },
  { id: 'd2', label: 'Makan Siang GFCF', completed: false, category: 'Menu' },
  { id: 'd3', label: 'Makan Malam GFCF', completed: false, category: 'Menu' }
];


