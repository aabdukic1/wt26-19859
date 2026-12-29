
const broj = /^\d+_.{2,}$/;

console.log(broj.test("123_ab"));  
console.log(broj.test("7_xyz")); 
console.log(broj.test("123_a"));   
console.log(broj.test("abc_12"));  


const datum = /^(0[1-9]|[12]\d|3[01])-(0[1-9]|1[0-2])-\d{4}$/;

console.log(datum.test("29-12-2026"));  
console.log(datum.test("05-03-2025"));  
console.log(datum.test("32-12-2026"));  
console.log(datum.test("05/03/2025"));  


const oznaka = /\[([A-Z]{3})-\d{2}(\d{2})\]/g;

function pronadjiOznake(tekst) {
    return tekst.match(oznaka) || [];
}

function maskirajOznake(tekst, maskirajSve) {
    if (maskirajSve) {
        return tekst.replace(oznaka, "[$1-****]");
    }
    return tekst.replace(oznaka, "[$1-**$2]");
}

const biljeska = "Provjeri [ABC-1234] i [XYZ-5678]. Preskoči [abc-1234].";

console.log(pronadjiOznake(biljeska));
console.log(maskirajOznake(biljeska, true));
console.log(maskirajOznake(biljeska, false));
