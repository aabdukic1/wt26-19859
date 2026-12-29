const express = require('express');
const Sequelize = require('sequelize');
const sequelize = require('./baza');
const router = express.Router();

const Prijava = sequelize.define('Prijava', {
    naziv: { type: Sequelize.STRING, allowNull: false },
    kontakt: { type: Sequelize.STRING, allowNull: false },
    internaNapomena: { type: Sequelize.TEXT, allowNull: false }
}, {
    tableName: 'prijave',
    timestamps: false
});

async function dodajPrijave() {
    const prijave = [
        { id: 1, naziv: 'Radionica web dizajna', kontakt: 'lejla@example.com', internaNapomena: 'Provjeriti termin sale.' },
        { id: 2, naziv: 'Škola robotike', kontakt: 'amar@example.com', internaNapomena: 'Rezervisati opremu.' },
        { id: 3, naziv: 'Takmičenje iz programiranja', kontakt: 'sara@example.com', internaNapomena: 'Potvrditi broj timova.' },
        { id: 4, naziv: 'Kurs digitalne fotografije', kontakt: 'emir@example.com', internaNapomena: 'Dogovoriti termin s predavačem.' }
    ];

    for (const prijava of prijave) {
        await Prijava.findOrCreate({
            where: { id: prijava.id },
            defaults: prijava
        });
    }
}

router.get('/', function (req, res) {
    res.sendFile(__dirname + '/prijave.html');
});

router.get('/prijave', async function (req, res) {
    try {
        // Početna verzija s Prijava.findAll() slala je i kontakt i internu napomenu.
        // Sada već u upitu biramo samo javne kolone.
        const prijave = await Prijava.findAll({
            attributes: ['id', 'naziv'],
            order: [['id', 'ASC']]
        });
        res.json(prijave);
    } catch (greska) {
        console.error(greska);
        res.status(500).json({ poruka: 'Greška pri dohvatanju prijava.' });
    }
});

router.get('/prijave/:id', async function (req, res) {
    const id = Number(req.params.id);
    if (!/^[1-9][0-9]*$/.test(req.params.id) || !Number.isSafeInteger(id)) {
        return res.status(400).json({ poruka: 'Neispravan ID prijave.' });
    }

    try {
        const prijava = await Prijava.findByPk(id, { attributes: ['id', 'naziv'] });
        if (!prijava) {
            return res.status(404).json({ poruka: 'Prijava nije pronađena.' });
        }
        res.json(prijava);
    } catch (greska) {
        console.error(greska);
        res.status(500).json({ poruka: 'Greška pri dohvatanju prijave.' });
    }
});

module.exports = { router, dodajPrijave };
