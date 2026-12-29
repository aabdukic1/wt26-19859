const express = require('express');
const Sequelize = require('sequelize');
const sequelize = require('./baza');
const router = express.Router();

const Artikal = sequelize.define('Artikal', {
    naziv: {
        type: Sequelize.STRING,
        allowNull: false
    },
    kolicina: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        validate: { isInt: true, min: 0 }
    }
}, {
    tableName: 'artikli',
    timestamps: false,
    engine: 'InnoDB'
});

async function dodajArtikle() {
    const artikli = [
        { id: 1, naziv: 'Sveska A5', kolicina: 12 },
        { id: 2, naziv: 'Hemijska olovka', kolicina: 25 },
        { id: 3, naziv: 'Fascikla', kolicina: 4 },
        { id: 4, naziv: 'Marker', kolicina: 0 }
    ];

    for (const artikal of artikli) {
        await Artikal.findOrCreate({
            where: { id: artikal.id },
            defaults: artikal
        });
    }
}

router.get('/artikli/:id', async function (req, res) {
    const id = Number(req.params.id);
    if (!/^[1-9][0-9]*$/.test(req.params.id) || !Number.isSafeInteger(id)) {
        return res.status(400).json({ poruka: 'Neispravan ID artikla.' });
    }

    try {
        const artikal = await Artikal.findByPk(id);
        if (!artikal) {
            return res.status(404).json({ poruka: 'Artikal nije pronađen.' });
        }
        res.json(artikal);
    } catch (greska) {
        console.error(greska);
        res.status(500).json({ poruka: 'Greška pri dohvatanju artikla.' });
    }
});

router.post('/izdaj', async function (req, res) {
    const id = req.body.id;
    const kolicina = req.body.kolicina;

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ poruka: 'Neispravan ID artikla.' });
    }
    if (!Number.isSafeInteger(kolicina) || kolicina <= 0) {
        return res.status(400).json({ poruka: 'Količina mora biti pozitivan cijeli broj.' });
    }

    try {
        const rezultat = await sequelize.transaction(async function (t) {
            // Drugi zahtjev za isti artikal čeka da se ova transakcija završi.
            const artikal = await Artikal.findByPk(id, {
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            if (!artikal) {
                return { status: 404, odgovor: { poruka: 'Artikal nije pronađen.' } };
            }
            if (artikal.kolicina < kolicina) {
                return { status: 409, odgovor: { poruka: 'Nema dovoljno artikala na zalihama.' } };
            }

            artikal.kolicina -= kolicina;
            await artikal.save({ transaction: t });

            return {
                status: 200,
                odgovor: {
                    poruka: 'Artikal je uspješno izdat.',
                    id: artikal.id,
                    naziv: artikal.naziv,
                    izdato: kolicina,
                    kolicina: artikal.kolicina
                }
            };
        });

        // Tek sada je transakcija potvrđena u bazi.
        res.status(rezultat.status).json(rezultat.odgovor);
    } catch (greska) {
        console.error(greska);
        res.status(500).json({ poruka: 'Greška pri izdavanju artikla.' });
    }
});

module.exports = { router, dodajArtikle };
