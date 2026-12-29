const express = require('express');
const baza = require('./baza');
const app = express();

app.use(express.json());
app.use(require('./zadatak1'));
app.use(require('./zadatak2'));
app.use(require('./zadatak3'));

baza.getConnection((err, konekcija) => {
    if (err) {
        console.error('Povezivanje s bazom nije uspjelo:', err.message);
        process.exit(1);
    }

    konekcija.release();
    app.listen(8080, () => {
        console.log('Server je pokrenut na http://localhost:8080');
    });
});
