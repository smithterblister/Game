/**
 * Editable German "der / die / das" Word Bank for Smith Bros.
 *
 * HOW TO ADD A NEW WORD LATER:
 * 1. Save a small transparent square PNG icon into:  assets/hd/german/
 * 2. Copy one of the lines below and change:
 *      - id:      a unique short name (lowercase, no spaces)
 *      - article: 'der', 'die', or 'das'
 *      - word:    the German noun (without the article)
 *      - img:     path to the PNG icon in assets/hd/german/
 *
 * Example:
 *   { id: 'der_baer', article: 'der', word: 'Bär', img: 'assets/hd/german/der_baer.png' },
 */
(function () {
  'use strict';

  const GERMAN_WORDS = [
    // --- DER (Masculine) ---
    { id: 'der_hund',    article: 'der', word: 'Hund',    img: 'assets/hd/german/der_hund.png' },
    { id: 'der_apfel',   article: 'der', word: 'Apfel',   img: 'assets/hd/german/der_apfel.png' },
    { id: 'der_ball',    article: 'der', word: 'Ball',    img: 'assets/hd/german/der_ball.png' },
    { id: 'der_fisch',   article: 'der', word: 'Fisch',   img: 'assets/hd/german/der_fisch.png' },
    { id: 'der_baum',    article: 'der', word: 'Baum',    img: 'assets/hd/german/der_baum.png' },
    { id: 'der_hut',     article: 'der', word: 'Hut',     img: 'assets/hd/german/der_hut.png' },
    { id: 'der_frosch',  article: 'der', word: 'Frosch',  img: 'assets/hd/german/der_frosch.png' },
    { id: 'der_vogel',   article: 'der', word: 'Vogel',   img: 'assets/hd/german/der_vogel.png' },
    { id: 'der_stuhl',   article: 'der', word: 'Stuhl',   img: 'assets/hd/german/der_stuhl.png' },
    { id: 'der_mond',       article: 'der', word: 'Mond',      img: 'assets/hd/german/der_mond.png' },
    { id: 'der_baer',       article: 'der', word: 'Bär',       img: 'assets/hd/german/der_baer.png' },
    { id: 'der_tisch',      article: 'der', word: 'Tisch',     img: 'assets/hd/german/der_tisch.png' },
    { id: 'der_stern',      article: 'der', word: 'Stern',     img: 'assets/hd/german/der_stern.png' },
    { id: 'der_kaese',      article: 'der', word: 'Käse',      img: 'assets/hd/german/der_kaese.png' },
    { id: 'der_schuh',      article: 'der', word: 'Schuh',     img: 'assets/hd/german/der_schuh.png' },
    { id: 'der_zug',        article: 'der', word: 'Zug',       img: 'assets/hd/german/der_zug.png' },
    { id: 'der_pilz',       article: 'der', word: 'Pilz',      img: 'assets/hd/german/der_pilz.png' },
    { id: 'der_schluessel', article: 'der', word: 'Schlüssel', img: 'assets/hd/german/der_schluessel.png' },
    { id: 'der_kuchen',     article: 'der', word: 'Kuchen',    img: 'assets/hd/german/der_kuchen.png' },
    { id: 'der_loewe',      article: 'der', word: 'Löwe',      img: 'assets/hd/german/der_loewe.png' },

    // --- DIE (Feminine) ---
    { id: 'die_katze',   article: 'die', word: 'Katze',   img: 'assets/hd/german/die_katze.png' },
    { id: 'die_sonne',   article: 'die', word: 'Sonne',   img: 'assets/hd/german/die_sonne.png' },
    { id: 'die_blume',   article: 'die', word: 'Blume',   img: 'assets/hd/german/die_blume.png' },
    { id: 'die_maus',    article: 'die', word: 'Maus',    img: 'assets/hd/german/die_maus.png' },
    { id: 'die_uhr',     article: 'die', word: 'Uhr',     img: 'assets/hd/german/die_uhr.png' },
    { id: 'die_pizza',   article: 'die', word: 'Pizza',   img: 'assets/hd/german/die_pizza.png' },
    { id: 'die_wolke',   article: 'die', word: 'Wolke',   img: 'assets/hd/german/die_wolke.png' },
    { id: 'die_insel',   article: 'die', word: 'Insel',   img: 'assets/hd/german/die_insel.png' },
    { id: 'die_kuh',     article: 'die', word: 'Kuh',     img: 'assets/hd/german/die_kuh.png' },
    { id: 'die_ente',       article: 'die', word: 'Ente',      img: 'assets/hd/german/die_ente.png' },
    { id: 'die_banane',     article: 'die', word: 'Banane',    img: 'assets/hd/german/die_banane.png' },
    { id: 'die_biene',      article: 'die', word: 'Biene',     img: 'assets/hd/german/die_biene.png' },
    { id: 'die_krone',      article: 'die', word: 'Krone',     img: 'assets/hd/german/die_krone.png' },
    { id: 'die_lampe',      article: 'die', word: 'Lampe',     img: 'assets/hd/german/die_lampe.png' },
    { id: 'die_brille',     article: 'die', word: 'Brille',    img: 'assets/hd/german/die_brille.png' },
    { id: 'die_tasse',      article: 'die', word: 'Tasse',     img: 'assets/hd/german/die_tasse.png' },
    { id: 'die_tuer',       article: 'die', word: 'Tür',       img: 'assets/hd/german/die_tuer.png' },
    { id: 'die_schere',     article: 'die', word: 'Schere',    img: 'assets/hd/german/die_schere.png' },
    { id: 'die_kerze',      article: 'die', word: 'Kerze',     img: 'assets/hd/german/die_kerze.png' },
    { id: 'die_rakete',     article: 'die', word: 'Rakete',    img: 'assets/hd/german/die_rakete.png' },

    // --- DAS (Neuter) ---
    { id: 'das_haus',    article: 'das', word: 'Haus',    img: 'assets/hd/german/das_haus.png' },
    { id: 'das_auto',    article: 'das', word: 'Auto',    img: 'assets/hd/german/das_auto.png' },
    { id: 'das_buch',    article: 'das', word: 'Buch',    img: 'assets/hd/german/das_buch.png' },
    { id: 'das_schiff',  article: 'das', word: 'Schiff',  img: 'assets/hd/german/das_schiff.png' },
    { id: 'das_brot',    article: 'das', word: 'Brot',    img: 'assets/hd/german/das_brot.png' },
    { id: 'das_eis',     article: 'das', word: 'Eis',     img: 'assets/hd/german/das_eis.png' },
    { id: 'das_pferd',   article: 'das', word: 'Pferd',   img: 'assets/hd/german/das_pferd.png' },
    { id: 'das_bett',    article: 'das', word: 'Bett',    img: 'assets/hd/german/das_bett.png' },
    { id: 'das_herz',    article: 'das', word: 'Herz',    img: 'assets/hd/german/das_herz.png' },
    { id: 'das_schwein',    article: 'das', word: 'Schwein',   img: 'assets/hd/german/das_schwein.png' },
    { id: 'das_ei',         article: 'das', word: 'Ei',        img: 'assets/hd/german/das_ei.png' },
    { id: 'das_schaf',      article: 'das', word: 'Schaf',     img: 'assets/hd/german/das_schaf.png' },
    { id: 'das_fahrrad',    article: 'das', word: 'Fahrrad',   img: 'assets/hd/german/das_fahrrad.png' },
    { id: 'das_fenster',    article: 'das', word: 'Fenster',   img: 'assets/hd/german/das_fenster.png' },
    { id: 'das_flugzeug',   article: 'das', word: 'Flugzeug',  img: 'assets/hd/german/das_flugzeug.png' },
    { id: 'das_geschenk',   article: 'das', word: 'Geschenk',  img: 'assets/hd/german/das_geschenk.png' },
    { id: 'das_blatt',      article: 'das', word: 'Blatt',     img: 'assets/hd/german/das_blatt.png' },
    { id: 'das_zelt',       article: 'das', word: 'Zelt',      img: 'assets/hd/german/das_zelt.png' },
    { id: 'das_feuer',      article: 'das', word: 'Feuer',     img: 'assets/hd/german/das_feuer.png' },
    { id: 'das_schwert',    article: 'das', word: 'Schwert',   img: 'assets/hd/german/das_schwert.png' }
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.GermanWordBank = GERMAN_WORDS;
})();
