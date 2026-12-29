const express = require('express');
const baza = require('./baza');
const router = express.Router();

router.get('/artikli/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!/^[1-9][0-9]*$/.test(req.params.id) || !Number.isSafeInteger(id)) {
        return res.status(400).json({ poruka: 'Neispravan ID artikla.' });
    }

    const upit = 'SELECT id, naziv, kolicina FROM artikli WHERE id = ?';
    baza.query(upit, [id], (err, redovi) => {
        if (err) {
            return res.status(500).json({ poruka: 'Greška pri čitanju zaliha.' });
        }
        if (redovi.length === 0) {
            return res.status(404).json({ poruka: 'Artikal nije pronađen.' });
        }
        res.json(redovi[0]);
    });
});

router.post('/izdaj', (req, res) => {
    const id = req.body.id;
    const kolicina = req.body.kolicina;

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ poruka: 'Neispravan ID artikla.' });
    }
    if (!Number.isSafeInteger(kolicina) || kolicina <= 0) {
        return res.status(400).json({ poruka: 'Količina mora biti pozitivan cijeli broj.' });
    }

    // Baza u istoj naredbi provjerava zalihu i umanjuje količinu.
    const upit = 'UPDATE artikli SET kolicina = kolicina - ? WHERE id = ? AND kolicina >= ?';
    baza.query(upit, [kolicina, id, kolicina], (err, rezultat) => {
        if (err) {
            return res.status(500).json({ poruka: 'Greška pri izdavanju artikla.' });
        }
        if (rezultat.affectedRows === 1) {
            return res.json({ poruka: 'Artikal je uspješno izdat.', id: id, izdato: kolicina });
        }

        // Ako nije ažuriran nijedan red, utvrđujemo razlog odbijanja.
        baza.query('SELECT id FROM artikli WHERE id = ?', [id], (err, redovi) => {
            if (err) {
                return res.status(500).json({ poruka: 'Greška pri provjeri artikla.' });
            }
            if (redovi.length === 0) {
                return res.status(404).json({ poruka: 'Artikal nije pronađen.' });
            }
            res.status(409).json({ poruka: 'Nedovoljna količina na zalihama.' });
        });
    });
});

module.exports = router;
