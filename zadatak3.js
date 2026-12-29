const express = require('express');
const Sequelize = require('sequelize');
const sequelize = require('./baza');
const router = express.Router();

const stanja = ['dostupna', 'zauzeta', 'naServisu'];

// Oprema se mora vratiti prije slanja na servis i prije ponovnog izdavanja.
const dozvoljenePromjene = {
    dostupna: ['zauzeta', 'naServisu'],
    zauzeta: ['dostupna'],
    naServisu: ['dostupna']
};

const Oprema = sequelize.define('Oprema', {
    naziv: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
    },
    stanje: {
        type: Sequelize.STRING,
        allowNull: false,
        validate: {
            isIn: {
                args: [stanja],
                msg: 'Stanje mora biti dostupna, zauzeta ili naServisu.'
            }
        }
    }
}, {
    tableName: 'oprema',
    timestamps: false
});

async function dodajOpremu() {
    const oprema = [
        { naziv: 'Laptop', stanje: 'dostupna' },
        { naziv: 'Projektor', stanje: 'zauzeta' },
        { naziv: 'Kamera', stanje: 'naServisu' }
    ];

    // Pri ponovnom pokretanju zadržavamo stanje koje je upisano u bazu.
    for (const predmet of oprema) {
        await Oprema.findOrCreate({
            where: { naziv: predmet.naziv },
            defaults: { stanje: predmet.stanje }
        });
    }
}

router.put('/oprema/:id/stanje', async function (req, res) {
    const id = Number(req.params.id);
    const novoStanje = req.body.stanje;

    if (!/^[1-9][0-9]*$/.test(req.params.id) || !Number.isSafeInteger(id)) {
        return res.status(400).json({ poruka: 'ID opreme mora biti pozitivan cijeli broj.' });
    }

    if (!stanja.includes(novoStanje)) {
        return res.status(400).json({ poruka: 'Stanje mora biti dostupna, zauzeta ili naServisu.' });
    }

    try {
        const oprema = await Oprema.findByPk(id);
        if (!oprema) {
            return res.status(404).json({ poruka: 'Oprema nije pronađena.' });
        }

        const trenutnoStanje = oprema.stanje;
        if (!dozvoljenePromjene[trenutnoStanje].includes(novoStanje)) {
            return res.status(409).json({
                poruka: 'Promjena iz stanja ' + trenutnoStanje + ' u stanje ' + novoStanje + ' nije dozvoljena.'
            });
        }

        // Upisujemo promjenu samo ako se stanje u međuvremenu nije promijenilo.
        const [brojIzmjena] = await Oprema.update(
            { stanje: novoStanje },
            { where: { id: id, stanje: trenutnoStanje } }
        );

        if (brojIzmjena === 0) {
            return res.status(409).json({ poruka: 'Stanje je u međuvremenu promijenjeno. Pokušajte ponovo.' });
        }

        res.json({
            poruka: 'Stanje opreme je promijenjeno.',
            id: oprema.id,
            naziv: oprema.naziv,
            prethodnoStanje: trenutnoStanje,
            stanje: novoStanje
        });
    } catch (greska) {
        console.error(greska);
        res.status(500).json({ poruka: 'Greška pri promjeni stanja opreme.' });
    }
});

module.exports = { router, dodajOpremu };
