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
    { id: 'der_mond',    article: 'der', word: 'Mond',    img: 'assets/hd/german/der_mond.png' },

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
    { id: 'die_ente',    article: 'die', word: 'Ente',    img: 'assets/hd/german/die_ente.png' },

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
    { id: 'das_schwein', article: 'das', word: 'Schwein', img: 'assets/hd/german/das_schwein.png' }
  ];

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.GermanWordBank = GERMAN_WORDS;
})();
