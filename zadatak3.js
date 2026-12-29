const express = require('express');
const baza = require('./baza');
const router = express.Router();

router.get('/pregled', (req, res) => {
    const upit = 'SELECT kategorija, kolicina FROM stavka ORDER BY id';

    baza.query(upit, (err, redovi) => {
        if (err) {
            return res.status(500).json({ poruka: 'Greška pri dohvatanju stavki iz baze.' });
        }
        if (redovi.length === 0) {
            return res.json({
                poruka: 'Evidencija stavki je prazna.',
                kategorije: [],
                ukupanBrojStavki: 0,
                ukupnaKolicina: 0
            });
        }

        const grupe = Object.create(null);
        let ukupnaKolicina = 0;

        redovi.forEach((stavka) => {
            const kategorija = stavka.kategorija;

            // Za prvu stavku svake kategorije postavljamo oba brojača na nulu.
            if (!grupe[kategorija]) {
                grupe[kategorija] = {
                    kategorija: kategorija,
                    brojStavki: 0,
                    ukupnaKolicina: 0
                };
            }

            grupe[kategorija].brojStavki++;
            grupe[kategorija].ukupnaKolicina += stavka.kolicina;
            ukupnaKolicina += stavka.kolicina;
        });

        res.json({
            kategorije: Object.values(grupe),
            ukupanBrojStavki: redovi.length,
            ukupnaKolicina: ukupnaKolicina
        });
    });
});

module.exports = router;
