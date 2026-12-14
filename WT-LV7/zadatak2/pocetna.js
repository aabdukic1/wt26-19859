// NAMJERNA GREŠKA iz postavke. Pokreni pomoću npm run greska.
const express = require('express')
const { vratiPonudu, vratiIzvjestaj } = require('./ponude')
const app = express()

// Prva ruta prihvati i riječ "izvjestaj" pa vrati 404.
app.get('/ponude/:id', vratiPonudu)
app.get('/ponude/izvjestaj', vratiIzvjestaj)

if (require.main === module) {
  app.listen(8083, () => console.log('Početna verzija http://localhost:8083/ponude/izvjestaj'))
}
module.exports = app
