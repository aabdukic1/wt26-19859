const ponude = [
  { id: 1, naziv: 'Tastatura', cijena: 40 },
  { id: 2, naziv: 'Miš', cijena: 25 },
  { id: 3, naziv: 'Monitor', cijena: 300 },
  { id: 4, naziv: 'Slušalice', cijena: 65 }
]

function vratiPonudu(req, res) {
  // Parametar iz URL-a je tekst, a u nizu su identifikatori brojevi.
  const id = Number(req.params.id)
  const ponuda = ponude.find(p => p.id === id)
  if (!ponuda) {
    return res.status(404).json({ greska: 'Ponuda nije pronađena.' })
  }
  res.json(ponuda)
}

function vratiIzvjestaj(req, res) {
  let ukupnaVrijednost = 0
  for (const ponuda of ponude) {
    ukupnaVrijednost += ponuda.cijena
  }
  res.json({ brojPonuda: ponude.length, ukupnaVrijednost })
}

module.exports = { vratiPonudu, vratiIzvjestaj }
