CREATE DATABASE IF NOT EXISTS wt_lv9
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wt_lv9;
SET NAMES utf8mb4;

-- Zadatak 1
CREATE TABLE IF NOT EXISTS artikli (
    id INT AUTO_INCREMENT PRIMARY KEY,
    naziv VARCHAR(100) NOT NULL,
    kolicina INT UNSIGNED NOT NULL
) ENGINE=InnoDB;

INSERT IGNORE INTO artikli (id, naziv, kolicina) VALUES
    (1, 'Sveska A5', 12),
    (2, 'Hemijska olovka', 25),
    (3, 'Fascikla', 4),
    (4, 'Marker', 0);

-- Zadatak 2
CREATE TABLE IF NOT EXISTS prijave (
    id INT AUTO_INCREMENT PRIMARY KEY,
    naziv VARCHAR(150) NOT NULL,
    kontakt VARCHAR(150) NOT NULL,
    internaNapomena TEXT NOT NULL
) ENGINE=InnoDB;

INSERT IGNORE INTO prijave (id, naziv, kontakt, internaNapomena) VALUES
    (1, 'Radionica web dizajna', 'lejla@example.com', 'Provjeriti termin sale.'),
    (2, 'Škola robotike', 'amar@example.com', 'Rezervisati opremu.'),
    (3, 'Takmičenje iz programiranja', 'sara@example.com', 'Potvrditi broj timova.'),
    (4, 'Kurs digitalne fotografije', 'emir@example.com', 'Dogovoriti termin s predavačem.');

-- Zadatak 3
CREATE TABLE IF NOT EXISTS stavka (
    id INT AUTO_INCREMENT PRIMARY KEY,
    naziv VARCHAR(100) NOT NULL,
    kategorija VARCHAR(100) NOT NULL,
    kolicina INT UNSIGNED NOT NULL
) ENGINE=InnoDB;

INSERT IGNORE INTO stavka (id, naziv, kategorija, kolicina) VALUES
    (1, 'Tastatura', 'Oprema', 5),
    (2, 'Radni sto', 'Namještaj', 3),
    (3, 'Sveska', 'Pribor', 12),
    (4, 'Miš', 'Oprema', 8),
    (5, 'Stolica', 'Namještaj', 7),
    (6, 'Olovka', 'Pribor', 20),
    (7, 'Gumica', 'Pribor', 6);
