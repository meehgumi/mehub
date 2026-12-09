// Contenu statique du hub. Ajouter une matière, un TD ou un projet = ajouter une entrée ici.
export const MATIERES = [
  {
    id: "haskell",
    titre: "Haskell",
    tag: "L3 · Programmation fonctionnelle",
    theme: "t-haskell",
    glyph: "λ",
    tds: [
      { id: "td3", num: "03", titre: "Typage sûr et monades", sous: "Cours · Exercices", src: "td-haskell.html#cours" },
      { id: "arbres", num: "AB", titre: "Arbres binaires", sous: "Exercices", src: "td-haskell.html#arbres" },
    ],
  },
];

// { id, titre, tag, theme: "t-forest" | "t-plum" | "t-haskell", liens: [{ label, url }] }
export const PROJETS = [];
