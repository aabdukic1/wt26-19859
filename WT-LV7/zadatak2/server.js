const express = require('express')
const { vratiPonudu, vratiIzvjestaj } = require('./ponude')
const app = express()

// Konkretna putanja je prva. Tek onda isprobavamo putanju s parametrom.
app.get('/ponude/izvjestaj', vratiIzvjestaj)
app.get('/ponude/:id', vratiPonudu)

if (require.main === module) {
  app.listen(8081, () => console.log('http://localhost:8081/ponude/izvjestaj'))
}
module.exports = app
