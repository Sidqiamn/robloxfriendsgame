const berkas = import.meta.glob('./gambar/*.webp', { eager: true, import: 'default' })
const ambil = k => Object.fromEntries(
  ['kepala', 'badan', 'lengan', 'kaki', 'penuh'].map(p => [p, berkas[`./gambar/${p}-${k}.webp`]]),
)

export const TOKOH = [
  { k: 'pink', nama: 'Pink', w: '#a8605a', bisa: 'Lompat dua kali', gambar: ambil('pink') },
  { k: 'bob', nama: 'Ungu', w: '#5a56a8', bisa: 'Magnet kerupuk', gambar: ambil('bob') },
  { k: 'zaitun', nama: 'Zaitun', w: '#66531f', bisa: 'Tameng penghancur', gambar: ambil('zaitun') },
]
