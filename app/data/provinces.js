// app/data/provinces.js — Indonesia's 34 provinces as counted in the 2020 Population Census, with
// gross regional product (PDRB) at current prices for 2024.
//
// Two reconciliation checks were run when this file was frozen, and both must keep passing:
//   sum of population over the 34 rows = 270,203,917, the national census total published by BPS;
//   sum of PDRB 2024 over the 34 rows  = 22,004 trillion rupiah, the national total for that year.
// The 2023 provincial table was dropped because its rows sum to 20,501 while the published national
// total for 2023 is 20,071: a 430 trillion rupiah gap that could not be attributed to a single row,
// so the year is left out rather than shown with a number that does not add up.

export const PROVINCE_SOURCE = {
  population: 'BPS, Sensus Penduduk 2020 (census count, September 2020)',
  populationYear: 2020,
  pdrb: 'BPS, Produk Domestik Regional Bruto 34 provinsi, atas dasar harga berlaku',
  pdrbYear: 2024,
  pdrbUnit: 'trillion rupiah',
};

export const PROVINCES = [
  { id: 'aceh', name: 'Aceh', island: 'Sumatra', capital: 'Banda Aceh', population: 5274871, pdrb: 243 },
  { id: 'sumatera-utara', name: 'Sumatera Utara', island: 'Sumatra', capital: 'Medan', population: 14799361, pdrb: 1146 },
  { id: 'sumatera-barat', name: 'Sumatera Barat', island: 'Sumatra', capital: 'Padang', population: 5534472, pdrb: 333 },
  { id: 'riau', name: 'Riau', island: 'Sumatra', capital: 'Pekanbaru', population: 6394087, pdrb: 1112 },
  { id: 'jambi', name: 'Jambi', island: 'Sumatra', capital: 'Jambi', population: 3548228, pdrb: 322 },
  { id: 'sumatera-selatan', name: 'Sumatera Selatan', island: 'Sumatra', capital: 'Palembang', population: 8467432, pdrb: 663 },
  { id: 'bengkulu', name: 'Bengkulu', island: 'Sumatra', capital: 'Bengkulu', population: 2010670, pdrb: 104 },
  { id: 'lampung', name: 'Lampung', island: 'Sumatra', capital: 'Bandar Lampung', population: 9007848, pdrb: 483 },
  { id: 'bangka-belitung', name: 'Bangka Belitung', island: 'Sumatra', capital: 'Pangkal Pinang', population: 1455678, pdrb: 107 },
  { id: 'kepulauan-riau', name: 'Kepulauan Riau', island: 'Sumatra', capital: 'Tanjung Pinang', population: 2064564, pdrb: 352 },
  { id: 'jakarta', name: 'DKI Jakarta', island: 'Java', capital: 'Jakarta', population: 10562088, pdrb: 3679 },
  { id: 'jawa-barat', name: 'Jawa Barat', island: 'Java', capital: 'Bandung', population: 48274162, pdrb: 2823 },
  { id: 'jawa-tengah', name: 'Jawa Tengah', island: 'Java', capital: 'Semarang', population: 36516035, pdrb: 1817 },
  { id: 'yogyakarta', name: 'DI Yogyakarta', island: 'Java', capital: 'Yogyakarta', population: 3668719, pdrb: 193 },
  { id: 'jawa-timur', name: 'Jawa Timur', island: 'Java', capital: 'Surabaya', population: 40665696, pdrb: 3168 },
  { id: 'banten', name: 'Banten', island: 'Java', capital: 'Serang', population: 11904562, pdrb: 873 },
  { id: 'bali', name: 'Bali', island: 'Bali & Nusa Tenggara', capital: 'Denpasar', population: 4317404, pdrb: 299 },
  { id: 'nusa-tenggara-barat', name: 'Nusa Tenggara Barat', island: 'Bali & Nusa Tenggara', capital: 'Mataram', population: 5320092, pdrb: 182 },
  { id: 'nusa-tenggara-timur', name: 'Nusa Tenggara Timur', island: 'Bali & Nusa Tenggara', capital: 'Kupang', population: 5325566, pdrb: 132 },
  { id: 'kalimantan-barat', name: 'Kalimantan Barat', island: 'Kalimantan', capital: 'Pontianak', population: 5414390, pdrb: 300 },
  { id: 'kalimantan-tengah', name: 'Kalimantan Tengah', island: 'Kalimantan', capital: 'Palangka Raya', population: 2669969, pdrb: 223 },
  { id: 'kalimantan-selatan', name: 'Kalimantan Selatan', island: 'Kalimantan', capital: 'Banjarmasin', population: 4073584, pdrb: 287 },
  { id: 'kalimantan-timur', name: 'Kalimantan Timur', island: 'Kalimantan', capital: 'Samarinda', population: 3766039, pdrb: 858 },
  { id: 'kalimantan-utara', name: 'Kalimantan Utara', island: 'Kalimantan', capital: 'Tanjung Selor', population: 701814, pdrb: 147 },
  { id: 'sulawesi-utara', name: 'Sulawesi Utara', island: 'Sulawesi', capital: 'Manado', population: 2621923, pdrb: 187 },
  { id: 'sulawesi-tengah', name: 'Sulawesi Tengah', island: 'Sulawesi', capital: 'Palu', population: 2985734, pdrb: 377 },
  { id: 'sulawesi-selatan', name: 'Sulawesi Selatan', island: 'Sulawesi', capital: 'Makassar', population: 9073509, pdrb: 696 },
  { id: 'sulawesi-tenggara', name: 'Sulawesi Tenggara', island: 'Sulawesi', capital: 'Kendari', population: 2624875, pdrb: 189 },
  { id: 'gorontalo', name: 'Gorontalo', island: 'Sulawesi', capital: 'Gorontalo', population: 1171681, pdrb: 54 },
  { id: 'sulawesi-barat', name: 'Sulawesi Barat', island: 'Sulawesi', capital: 'Mamuju', population: 1419229, pdrb: 64 },
  { id: 'maluku', name: 'Maluku', island: 'Maluku & Papua', capital: 'Ambon', population: 1848923, pdrb: 63 },
  { id: 'maluku-utara', name: 'Maluku Utara', island: 'Maluku & Papua', capital: 'Sofifi', population: 1282937, pdrb: 95 },
  { id: 'papua-barat', name: 'Papua Barat', island: 'Maluku & Papua', capital: 'Manokwari', population: 1134068, pdrb: 113 },
  { id: 'papua', name: 'Papua', island: 'Maluku & Papua', capital: 'Jayapura', population: 4303707, pdrb: 320 },
];

export const ISLANDS = ['Sumatra', 'Java', 'Bali & Nusa Tenggara', 'Kalimantan', 'Sulawesi', 'Maluku & Papua'];

// Output per person in million rupiah. The denominator is the 2020 census and the numerator is 2024
// output, so this is a scale indicator for comparing provinces, not a precise per-capita income; the
// provinces view states that caveat under the table.
export function pdrbPerPerson(province) {
  return (province.pdrb * 1e12) / province.population / 1e6;
}

export function findProvince(id) {
  return PROVINCES.find((p) => p.id === id) ?? null;
}

// Totals recomputed from the rows above: a typo in any single row breaks the reconciliation against
// the published national figures, which is exactly what the check is for.
export function provinceTotals() {
  const population = PROVINCES.reduce((sum, p) => sum + p.population, 0);
  const pdrb = PROVINCES.reduce((sum, p) => sum + p.pdrb, 0);
  return { population, pdrb };
}

// Provinces ranked by a metric, used by the explorer's bar chart and by the sort control.
export function rankedBy(metric) {
  const read = metric === 'population'
    ? (p) => p.population
    : metric === 'density'
      ? (p) => p.population
      : (p) => p.pdrb;
  return [...PROVINCES].sort((a, b) => read(b) - read(a));
}