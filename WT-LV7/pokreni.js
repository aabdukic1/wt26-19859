// Svaki zadatak ima svoju Express aplikaciju i svoj port.
const imenik = require('./zadatak1/server')
const ponude = require('./zadatak2/server')
const aktivnosti = require('./zadatak3/server')

imenik.listen(8080, () => console.log('1. Imenik     http://localhost:8080/unos'))
ponude.listen(8081, () => console.log('2. Ponude     http://localhost:8081/ponude/izvjestaj'))
aktivnosti.listen(8082, () => console.log('3. Aktivnosti http://localhost:8082/'))
