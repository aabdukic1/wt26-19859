const express = require('express');
const baza = require('./baza');
const router = express.Router();

router.get('/', (req, res) => {
    res.sendFile(__dirname + '/prijave.html');
});

router.get('/prijave', (req, res) => {
    // Početni SELECT * slao je i kontakt i internu napomenu u JSON-u.
    // Za javni prikaz već u bazi izdvajamo samo dozvoljene kolone.
    const upit = 'SELECT id, naziv FROM prijave ORDER BY id';
    baza.query(upit, (err, redovi) => {
        if (err) {
            return res.status(500).json({ poruka: 'Greška pri dohvatanju prijava.' });
        }
        res.json(redovi);
    });
});

router.get('/prijave/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!/^[1-9][0-9]*$/.test(req.params.id) || !Number.isSafeInteger(id)) {
        return res.status(400).json({ poruka: 'Neispravan ID prijave.' });
    }

    const upit = 'SELECT id, naziv FROM prijave WHERE id = ?';
    baza.query(upit, [id], (err, redovi) => {
        if (err) {
            return res.status(500).json({ poruka: 'Greška pri dohvatanju prijave.' });
        }
        if (redovi.length === 0) {
            return res.status(404).json({ poruka: 'Prijava nije pronađena.' });
        }
        res.json(redovi[0]);
    });
});

module.exports = router;
