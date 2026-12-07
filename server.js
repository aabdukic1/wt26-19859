const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

function posalji(res, status, tip, sadrzaj) {
    res.writeHead(status, { 'Content-Type': tip + '; charset=utf-8' });
    res.end(sadrzaj);
}

// Prvi red sadrži nazive kolona. Podaci u oba CSV-a su razdvojeni zarezom.
function procitajCSV(nazivDatoteke, callback) {
    fs.readFile(path.join(__dirname, nazivDatoteke), 'utf8', function (greska, tekst) {
        if (greska) {
            callback(greska);
            return;
        }
        const redovi = tekst.trim().split(/\r?\n/).slice(1);
        const zapisi = redovi.filter(red => red.trim() !== '')
                             .map(red => red.split(',').map(polje => polje.trim()));
        callback(null, zapisi);
    });
}

// Zadatak 2
function vratiSazetak(res, parametri) {
    const format = parametri.get('format') ?? 'json';
    if (format !== 'json' && format !== 'xml') {
        posalji(res, 400, 'text/plain', 'Nepodržan format. Izaberite json ili xml.');
        return;
    }

    procitajCSV('podaci.csv', function (greska, zapisi) {
        if (greska) {
            posalji(res, 500, 'text/plain', 'Greška pri čitanju datoteke podaci.csv.');
            return;
        }

        let ukupnoSati = 0;
        let ukupnoZadataka = 0;
        for (const [sati, zadaci] of zapisi) {
            ukupnoSati += Number(sati);
            ukupnoZadataka += Number(zadaci);
        }

        if (format === 'json') {
            posalji(res, 200, 'application/json', JSON.stringify({ ukupnoSati, ukupnoZadataka }));
        } else {
            const xml = `<sazetak>
    <ukupnoSati>${ukupnoSati}</ukupnoSati>
    <ukupnoZadataka>${ukupnoZadataka}</ukupnoZadataka>
</sazetak>`;
            posalji(res, 200, 'application/xml', xml);
        }
    });
}

// Zadatak 3
function provjeriArtikl(req, res) {
    const tip = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (tip !== 'application/x-www-form-urlencoded') {
        posalji(res, 415, 'application/xml', '<greska>Očekuje se x-www-form-urlencoded.</greska>');
        return;
    }

    let tijelo = '';
    req.setEncoding('utf8');
    req.on('data', function (dio) {
        tijelo += dio;
    });

    req.on('end', function () {
        const polja = new url.URLSearchParams(tijelo);
        const sifra = (polja.get('sifra') || '').trim();
        const unos = (polja.get('kolicina') || '').trim();
        const kolicina = Number(unos);

        if (sifra === '') {
            posalji(res, 400, 'application/xml', '<greska>Šifra je obavezna.</greska>');
            return;
        }
        if (!/^\d+$/.test(unos) || !Number.isSafeInteger(kolicina) || kolicina < 1) {
            posalji(res, 400, 'application/xml', '<greska>Količina mora biti pozitivan cijeli broj.</greska>');
            return;
        }

        procitajCSV('katalog.csv', function (greska, zapisi) {
            if (greska) {
                posalji(res, 500, 'application/xml', '<greska>Greška pri čitanju datoteke katalog.csv.</greska>');
                return;
            }
            const artikl = zapisi.find(red => red[0] === sifra);
            if (!artikl) {
                posalji(res, 404, 'application/xml', '<greska>Nepoznata šifra artikla.</greska>');
                return;
            }

            const dostupno = Number(artikl[2]);
            const mozeSeIzdati = kolicina <= dostupno;
            const xmlSifra = sifra.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
            const xml = `<provjera>
    <sifra>${xmlSifra}</sifra>
    <kolicina>${kolicina}</kolicina>
    <dostupno>${dostupno}</dostupno>
    <mozeSeIzdati>${mozeSeIzdati}</mozeSeIzdati>
</provjera>`;
            posalji(res, mozeSeIzdati ? 200 : 409, 'application/xml', xml);
        });
    });
}

http.createServer(function (req, res) {
    const adresa = new url.URL(req.url, 'http://localhost:8080');

    if (adresa.pathname === '/sazetak' && req.method === 'GET') {
        vratiSazetak(res, adresa.searchParams);
    } else if (adresa.pathname === '/provjera' && req.method === 'POST') {
        provjeriArtikl(req, res);
    } else if (adresa.pathname === '/sazetak' || adresa.pathname === '/provjera') {
        res.setHeader('Allow', adresa.pathname === '/sazetak' ? 'GET' : 'POST');
        posalji(res, 405, 'text/plain', 'Metoda nije dozvoljena za ovu rutu.');
    } else {
        posalji(res, 404, 'text/plain', 'Ruta ne postoji.');
    }
}).listen(8080, function () {
    console.log('Server je pokrenut na http://localhost:8080');
});
