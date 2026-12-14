// Jedan kontakt zauzima jedan red u imenik.txt. Polje sa zarezom
// ili navodnikom stavljamo u navodnike prema CSV pravilima.
function napraviRed(polja) {
  return polja.map(polje => {
    if (polje.includes(',') || polje.includes('"')) {
      return '"' + polje.replaceAll('"', '""') + '"'
    }
    return polje
  }).join(',')
}

function procitajRed(red) {
  const polja = []
  let polje = ''
  let podNavodnicima = false
  for (let i = 0; i < red.length; i++) {
    if (red[i] === '"') {
      if (podNavodnicima && red[i + 1] === '"') {
        polje += '"'
        i++
      } else {
        podNavodnicima = !podNavodnicima
      }
    } else if (red[i] === ',' && !podNavodnicima) {
      polja.push(polje)
      polje = ''
    } else {
      polje += red[i]
    }
  }
  polja.push(polje)
  return polja
}

// Tekst u ćeliji prikazujemo doslovno, uključujući znakove <, > i &.
function tekstZaHTML(tekst) {
  return tekst.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function napraviTabelu(sadrzaj) {
  const redovi = sadrzaj.split(/\r?\n/).filter(red => red !== '')
  const kontakti = redovi.map(red => {
    const polja = procitajRed(red)
    const celije = polja.map(polje => `<td>${tekstZaHTML(polje)}</td>`).join('')
    return `<tr>${celije}</tr>`
  }).join('\n')

  return `<!doctype html>
  <html lang="bs"><head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Imenik</title>
    <link rel="stylesheet" href="/stil.css">
  </head><body>
    <main class="siroko">
      <p class="oznaka">WT &nbsp; / &nbsp; 01 &nbsp; Imenik</p>
      <h1>Svi kontakti</h1>
      <div class="tabela">
        <table>
          <thead><tr><th>Ime</th><th>Prezime</th><th>Adresa</th><th>Broj telefona</th></tr></thead>
          <tbody>${kontakti}</tbody>
        </table>
      </div>
      <a href="/unos">Dodaj novi kontakt</a>
    </main>
  </body></html>`
}

module.exports = { napraviRed, napraviTabelu }
