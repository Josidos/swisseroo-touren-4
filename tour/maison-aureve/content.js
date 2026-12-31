// Eigene Wörter der fünf Etagen. Die bestehenden Übersetzungen der anderen Rundgänge bleiben unberührt.
(() => {
  const sprache = window.SWI.l;
  const extra = {
    'Sanitaire': [null, 'Salle de bains'],
    'Explorer le sanitaire': [null, 'Découvrir la salle de bains'],
    'Survolez la porte pour découvrir le sanitaire': [null, 'Survolez la porte de la salle de bains'],
    'Cuisine ouverte avec îlot central et porte du sanitaire': [null, 'Cuisine ouverte avec îlot central et porte de la salle de bains'],
    "Sanitaire en pierre claire, douche à l'italienne et vasque": [null, 'Salle de bains en pierre claire avec douche à l’italienne et vasque'],
    'Three-bedroom plans held between the street façade and the quiet inner courtyard.': ['Die Wohnungen mit drei Schlafzimmern liegen zwischen der Strasse und dem ruhigen Innenhof.'],
    'The widest mix of plans, from compact two-bedrooms to four-bedroom corner apartments.': ['Die Auswahl reicht von kompakten Wohnungen mit zwei Schlafzimmern bis zu Eckwohnungen mit vier Schlafzimmern.'],
    'Tap a floor to explore': ['Etage antippen', 'Touchez un étage', 'Tocchi un piano'],
    'Full-floor possibilities with a double aspect over the avenue and the courtyard.': ['Eine Wohnung über die ganze Etage ist möglich, mit Blick zur Strasse und zum Innenhof.', 'Un appartement par étage est possible, avec vue sur l’avenue et la cour.', 'È possibile riunire il piano in un unico appartamento con vista sul viale e sul cortile.'],
    'Full-floor configurations': ['Ganze Etage möglich', 'Possibilité de réunir tout l’étage', 'Possibilità di occupare l’intero piano'],
    'Two planted terraces': ['Zwei begrünte Terrassen', 'Deux terrasses végétalisées', 'Due terrazze piantumate'],
    'Private lift lobby': ['Privater Liftvorraum', 'Palier d’ascenseur privé', 'Atrio privato dell’ascensore'],
    'The upper level, held under the roof line with a continuous terrace along the west façade.': ['Das oberste Geschoss liegt unter dem Dach. Die Terrasse erstreckt sich über die gesamte Westfassade.', 'Au dernier étage, la terrasse longe toute la façade ouest sous la toiture.', 'All’ultimo piano, la terrazza si estende lungo l’intera facciata ovest.'],
    'Wrap-around terrace': ['Umlaufende Terrasse', 'Terrasse périphérique', 'Terrazza perimetrale'],
    'Double-height glazed corner': ['Verglaste Ecke über zwei Geschosse', 'Angle vitré sur deux niveaux', 'Angolo vetrato a doppia altezza'],
    'City and sea outlook': ['Blick auf Stadt und Meer', 'Vue sur la ville et la mer', 'Vista sulla città e sul mare'],
    'Lobby — not part of the visit': ['Eingangshalle ausserhalb des Rundgangs', 'Hall hors visite', 'Atrio escluso dalla visita'],
    'Revenir à la cuisine': ['Zurück zur Küche', 'Revenir à la cuisine', 'Tornare in cucina', 'Back to the kitchen'],
    'Fin de la visite · Revenez au séjour': ['Ende des Rundgangs · Zurück über die Küche', 'Fin de la visite · Retour par la cuisine', 'Fine della visita · Ritorno dalla cucina', 'End of the tour · Return through the kitchen'],
    'Touchez une zone pour explorer': ['Markierten Bereich antippen', 'Touchez une zone à explorer', 'Tocchi una zona da esplorare', 'Tap a marked area to explore'],
    'Touchez la porte pour découvrir le sanitaire': ['Tür zum Bad antippen', 'Touchez la porte de la salle de bains', 'Tocchi la porta del bagno', 'Tap the bathroom door'],
    'Visite de l\'appartement': ['Wohnungsbesichtigung', 'Visite de l’appartement', 'Visita dell’appartamento', 'Apartment tour'],
    'Contrôles de la visite': ['Rundgang steuern', 'Commandes de visite', 'Comandi della visita', 'Tour controls']
  };
  const i = ['de', 'fr', 'it', 'en'].indexOf(sprache);
  for (const [key, values] of Object.entries(extra)) {
    if (values[i]) window.SWI_T[key] = values[i];
  }
})();

/* ═══════════════════════════════════════════════════════════════
   THE RESIDENCE — COPY DECK
   Every visitor-facing string lives here. Edit text only; no code.
   Strings marked (placeholder) are demonstrative and must be
   replaced with the project's real facts before launch.
   ═══════════════════════════════════════════════════════════════ */

window.RESIDENCE_CONTENT = {
  /* ── Exterior hero ─────────────────────────────── */
  exterior: {
    eyebrow: "Swisseroo",              // (placeholder) city
    project: "Maison Aurève",                 // (placeholder) project name
    intro: "Six levels of glass and stone, set around a single curved corner.",
    hint: "Hover a floor to explore · Click to step inside",
    hintTouch: "Tap a floor to explore"
  },

  /* ── Interior HUD ──────────────────────────────── */
  interior: {
    levelWord: "Niveau",                      // "Niveau 03 · Appartement témoin"
    levelSuffix: "Appartement témoin",
    exit: "Quitter",
    fullscreen: "Plein écran",
    /* one hint per room, mouse first, touch second */
    hints: {
      living: {
        pointer: "Survolez une zone pour explorer",
        touch: "Touchez une zone pour explorer"
      },
      kitchen: {
        pointer: "Survolez la porte pour découvrir le sanitaire",
        touch: "Touchez la porte pour découvrir le sanitaire"
      },
      bathroom: {
        pointer: "Fin de la visite · Revenez au séjour",
        touch: "Fin de la visite · Revenez au séjour"
      }
    },
    /* the room-aware back control, top-left of the interior */
    back: {
      living:   { label: "Façade",  aria: "Revenir à la façade" },
      kitchen:  { label: "Séjour",  aria: "Revenir au séjour" },
      bathroom: { label: "Cuisine", aria: "Revenir à la cuisine" }
    }
  },

  /* ── Floor panel chrome ────────────────────────── */
  panel: {
    levelWord: "Level",                       // "Level 03 / Residences"
    cta: "Explore this floor",
    secondary: "Click the floor to enter",
    indicative: "Indicative information",
    planSoon: "Plan coming soon",
    planAlt: "Floor plan",
    close: "Close floor details",
    lobby: "Lobby — not part of the visit",
    lobbyNote: "Ground-floor glazed lobby and pilotis"
  }
};
