const express = require('express')
const fs = require('fs')
const path = require('path')
const { napraviRed, napraviTabelu } = require('./tabela')
const app = express()

// Testovi koriste zasebnu datoteku. Inače se imenik čuva uz server.js.
const datoteka = process.env.IMENIK_PUTANJA || path.join(__dirname, 'imenik.txt')
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, '../javno')))

app.get('/unos', (req, res) => {
  res.sendFile(path.join(__dirname, 'forma.html'))
})

app.post('/', (req, res) => {
  const tijelo = req.body || {}
  const polja = [tijelo.ime, tijelo.prezime, tijelo.adresa, tijelo.broj_telefona]

  // Provjera i na serveru jer zahtjev može doći i bez HTML forme.
  for (const polje of polja) {
    if (typeof polje !== 'string' || polje.trim() === '' || /[\r\n]/.test(polje)) {
      return res.status(400).send('Popuni sva četiri polja bez preloma reda.')
    }
  }

  const novaLinija = napraviRed(polja.map(polje => polje.trim()))
  fs.appendFile(datoteka, novaLinija + '\r\n', err => {
    if (err) return res.status(500).send('Upis u imenik nije uspio.')

    // Čitamo tek nakon što se upis uspješno završi.
    fs.readFile(datoteka, 'utf8', (err, sadrzaj) => {
      if (err) return res.status(500).send('Čitanje imenika nije uspjelo.')
      res.send(napraviTabelu(sadrzaj))
    })
  })
})

if (require.main === module) {
  app.listen(8080, () => console.log('http://localhost:8080/unos'))
}
module.exports = app
