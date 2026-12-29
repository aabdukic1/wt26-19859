const express = require('express');
const sequelize = require('./baza');
const zadatak1 = require('./zadatak1');
const zadatak2 = require('./zadatak2');
const zadatak3 = require('./zadatak3');

const app = express();
app.use(express.json());
app.use(zadatak1.router);
app.use(zadatak2.router);
app.use(zadatak3.router);

async function pokreniServer() {
    await sequelize.sync();
    await zadatak1.dodajArtikle();
    await zadatak2.dodajPrijave();
    await zadatak3.dodajOpremu();

    app.listen(8080, function () {
        console.log('Server je pokrenut na http://localhost:8080');
    });
}

pokreniServer().catch(function (greska) {
    console.error('Greška pri pokretanju servera:', greska.message);
    process.exit(1);
});
