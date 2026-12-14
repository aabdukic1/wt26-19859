const express = require('express')
const path = require('path')
const app = express()
const PRAG = 30 // minute

// Express bira odgovarajuću obradu prema zaglavlju Content-Type.
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, '../javno')))

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'forma.html'))
})

app.post('/procjena', (req, res) => {
  const { naziv, trajanje } = req.body || {}
  if (typeof naziv !== 'string' || naziv.trim() === '') {
    return res.status(400).json({ greska: 'Unesi naziv aktivnosti.' })
  }

  // Odbijamo npr. true i [15] jer ih Number može pretvoriti u brojeve.
  if (typeof trajanje !== 'number' && typeof trajanje !== 'string') {
    return res.status(400).json({ greska: 'Trajanje mora biti broj ili tekst koji predstavlja broj.' })
  }
  const minute = Number(trajanje)
  if (!Number.isFinite(minute) || minute <= 0) {
    return res.status(400).json({ greska: 'Trajanje mora biti konačan broj veći od nule.' })
  }

  const oznaka = minute < PRAG ? 'kratka' : 'duga'
  res.json({ naziv: naziv.trim(), oznaka })
})

// Neispravan JSON može zaustaviti obradu i prije ulaska u rutu.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ greska: 'Neispravno tijelo zahtjeva.' })
  }
  next(err)
})

if (require.main === module) {
  app.listen(8082, () => console.log('http://localhost:8082/'))
}
module.exports = app
