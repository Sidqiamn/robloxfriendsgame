import { useCallback, useEffect, useRef, useState } from 'react'
import { buatMesin } from './mesin.js'
import { TOKOH } from './tokoh.js'

const baca = (kunci, bawaan) => {
  try { return JSON.parse(localStorage.getItem(kunci)) ?? bawaan } catch { return bawaan }
}
const simpan = (kunci, nilai) => {
  try { localStorage.setItem(kunci, JSON.stringify(nilai)) } catch { /* penyimpanan diblokir */ }
}
const HUD_AWAL = { jarak: 0, kerupuk: 0, laju: 1, regu: [0, 1, 2], tameng: 100 }
const TOMBOL_LOMPAT = [' ', 'ArrowUp', 'w', 'W']

export default function LariBertiga() {
  const kanvas = useRef(null)
  const mesin = useRef(null)
  const [layar, setLayar] = useState('menu') // menu | main | jeda | tamat
  const [nama, setNama] = useState(() => baca('lari3-nama', ['', '', '']))
  const [rekor, setRekor] = useState(() => baca('lari3-rekor', 0))
  const [hud, setHud] = useState(HUD_AWAL)
  const [hasil, setHasil] = useState(null)
  const [suara, setSuara] = useState(true)

  const namaTokoh = i => (nama[i] || '').trim() || TOKOH[i].nama
  const terbaru = useRef({})
  useEffect(() => { terbaru.current = { namaTokoh, rekor } })

  useEffect(() => {
    const m = buatMesin(kanvas.current, {
      namaTokoh: i => terbaru.current.namaTokoh(i),
      saatHud: setHud,
      saatTamat: h => {
        const baru = h.skor > terbaru.current.rekor
        if (baru) { setRekor(h.skor); simpan('lari3-rekor', h.skor) }
        setHasil({ ...h, baru })
        setLayar('tamat')
      },
    })
    mesin.current = m
    return () => m.hancurkan()
  }, [])

  useEffect(() => { mesin.current.aturBunyi(suara) }, [suara])
  useEffect(() => { simpan('lari3-nama', nama) }, [nama])

  const mulai = useCallback(() => { mesin.current.mulai(); setLayar('main'); document.activeElement?.blur() }, [])
  const keMenu = useCallback(() => { mesin.current.menu(); setLayar('menu') }, [])
  const jeda = useCallback(() => { mesin.current.jeda(); setLayar('jeda') }, [])
  const lanjut = useCallback(() => { mesin.current.lanjut(); setLayar('main'); document.activeElement?.blur() }, [])

  useEffect(() => {
    const turun = e => {
      if (e.target.tagName === 'INPUT') return
      if (layar === 'main' && TOMBOL_LOMPAT.includes(e.key)) {
        e.preventDefault()
        if (!e.repeat) mesin.current.loncat()
      } else if (['1', '2', '3'].includes(e.key)) mesin.current.pimpin(Number(e.key) - 1)
      else if (['p', 'P', 'Escape'].includes(e.key)) {
        if (layar === 'main') jeda()
        else if (layar === 'jeda') lanjut()
      }
    }
    const naik = e => {
      if (!TOMBOL_LOMPAT.includes(e.key)) return
      if (layar === 'main') e.preventDefault()
      mesin.current.lepas()
    }
    const lepas = () => mesin.current.lepas()
    const sembunyi = () => { if (document.hidden && layar === 'main') jeda() }
    window.addEventListener('keydown', turun)
    window.addEventListener('keyup', naik)
    window.addEventListener('pointerup', lepas)
    window.addEventListener('pointercancel', lepas)
    document.addEventListener('visibilitychange', sembunyi)
    return () => {
      window.removeEventListener('keydown', turun)
      window.removeEventListener('keyup', naik)
      window.removeEventListener('pointerup', lepas)
      window.removeEventListener('pointercancel', lepas)
      document.removeEventListener('visibilitychange', sembunyi)
    }
  }, [layar, jeda, lanjut])

  return (
    <>
      <canvas
        id="layar" ref={kanvas}
        aria-label="Arena permainan. Tekan spasi untuk melompat."
        onPointerDown={() => mesin.current.loncat()}
      />

      {(layar === 'main' || layar === 'jeda') && (
        <div id="hud">
          <div className="atas">
            <div className="skor">
              <div><b className="angka">{hud.jarak}</b>meter</div>
              <div><b className="angka">{hud.kerupuk}</b>kerupuk</div>
              <div><b className="angka">{hud.laju.toFixed(1).replace('.', ',')}×</b>cepat</div>
            </div>
            <div className="alat">
              <button aria-pressed={suara} onClick={e => { setSuara(!suara); e.currentTarget.blur() }}>
                Suara: {suara ? 'nyala' : 'mati'}
              </button>
              <button onClick={jeda}>Jeda</button>
            </div>
          </div>
          <div id="regu">
            {TOKOH.map((t, i) => (
              <button
                key={t.k} style={{ '--w': t.w }}
                className={hud.regu[0] === i ? 'depan' : ''}
                disabled={!hud.regu.includes(i)}
                aria-label={`${namaTokoh(i)}: ${t.bisa}`}
                onClick={() => mesin.current.pimpin(i)}
              >
                <img src={t.gambar.kepala} alt="" />
                {i === 2 && <i style={{ width: `${hud.tameng}%` }} />}
                <span>{namaTokoh(i)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {layar === 'menu' && (
        <section id="mulai" className="panel">
          <h1>Lari Bertiga</h1>
          <p>Lompati rintangan, kumpulkan kerupuk, dan terus bertahan karena larinya makin lama makin cepat!</p>
          <div className="trio">
            {TOKOH.map((t, i) => (
              <div key={t.k} style={{ '--w': t.w }}>
                <img src={t.gambar.penuh} alt={`Karakter balok ${t.nama}`} />
                <input
                  maxLength={12} placeholder={t.nama} autoComplete="off"
                  aria-label={`Nama karakter ${i + 1}`}
                  value={nama[i] || ''}
                  onChange={e => { const v = e.target.value; setNama(TOKOH.map((_, n) => (n === i ? v : nama[n] || ''))) }}
                  onKeyDown={e => e.key === 'Enter' && mulai()}
                />
                <small>{t.bisa}</small>
              </div>
            ))}
          </div>
          <button className="utama" onClick={mulai}>Mulai lari</button>
          <p>Ketuk layar atau tekan spasi untuk lompat. Ganti pemimpin lewat tombol wajah atau angka 1, 2, 3.</p>
        </section>
      )}

      {layar === 'jeda' && (
        <section id="henti" className="panel">
          <div className="kartu">
            <h2>Istirahat dulu</h2>
            <button className="utama" autoFocus onClick={lanjut}>Lanjut lari</button>
            <button className="lain" onClick={keMenu}>Kembali ke awal</button>
          </div>
        </section>
      )}

      {layar === 'tamat' && hasil && (
        <section id="habis" className="panel">
          <div className="kartu">
            <h2>Semua terbang!</h2>
            <b className="angka" id="total">{hasil.skor}</b>
            <p>{hasil.meter} meter + {hasil.kerupuk} kerupuk × 5</p>
            <p>{hasil.baru ? 'Rekor baru!' : `Rekor terbaik: ${rekor}`}</p>
            <button className="utama" autoFocus onClick={mulai}>Lari lagi</button>
            <button className="lain" onClick={keMenu}>Kembali ke awal</button>
          </div>
        </section>
      )}
    </>
  )
}
