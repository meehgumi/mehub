// Animations du hub, façon animejs.com : texte brouillé, lettres à ressort, vagues en grille.
import { animate, cleanInlineStyles, scrambleText, splitText, spring, stagger, utils } from "animejs";

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const bounce = spring({ stiffness: 160, damping: 13 });

// Glitch léger : une petite vague de 2-3 lettres brouillées traverse le texte, le reste reste lisible.
const glitch = (text) => scrambleText({ text, chars: "A-Z", override: false, settleDuration: 120, revealRate: 20 });

// Titre qui glitche à l'apparition. Usage : <h1 v-scramble="titre"></h1> (le texte vient de la valeur).
function scramble(el, text) {
  el.setAttribute("aria-label", text);
  el.textContent = text;
  if (!calm()) animate(el, { innerHTML: glitch(text) });
}
export const vScramble = {
  mounted: (el, b) => scramble(el, String(b.value ?? "")),
  updated: (el, b) => b.value !== b.oldValue && scramble(el, String(b.value ?? "")),
};

// Même vague au survol (barre du haut). Le texte à brouiller est dans [data-txt].
export const vScrambleHover = {
  mounted(el) {
    el.addEventListener("mouseenter", () => {
      const t = el.querySelector("[data-txt]") || el;
      if (calm() || t._busy) return;
      t._busy = true;
      animate(t, { innerHTML: glitch(t.textContent), onComplete: () => (t._busy = false) });
    });
  },
};

// Chiffre qui défile jusqu'à sa valeur. Usage : <b v-count="serie"></b>
function count(el, to, from = 0) {
  if (calm() || from === to) return (el.textContent = to);
  const o = { n: from };
  animate(o, { n: to, duration: 900, ease: "outExpo", modifier: utils.round(0), onUpdate: () => (el.textContent = o.n) });
}
export const vCount = {
  // Pas de défilement à l'apparition (on voyait 2/3 avant 3/3) : seulement quand la valeur change.
  mounted: (el, b) => (el.textContent = Number(b.value) || 0),
  updated: (el, b) => b.value !== b.oldValue && count(el, Number(b.value) || 0, Number(b.oldValue) || 0),
};

// Entrée en cascade des enfants ; v-stagger.grid part du centre de la grille.
// On anime `translate` (pas `transform`) pour garder les biais CSS des cartes.
export const vStagger = {
  mounted(el, b) {
    const kids = [...el.children];
    if (calm() || !kids.length) return;
    let delay = stagger(70, { start: 100 });
    if (b.modifiers.grid) {
      const cols = Math.max(1, getComputedStyle(el).gridTemplateColumns.split(" ").length);
      delay = stagger(90, { start: 100, grid: [cols, Math.ceil(kids.length / cols)], from: "center" });
    }
    animate(kids, {
      opacity: [0, 1],
      // .up : petite montée, pour les listes dans un cadre (le glissement latéral en sortait).
      translate: b.modifiers.grid ? ["0px 70px", "0px 0px"] : b.modifiers.up ? ["0px 14px", "0px 0px"] : ["-60px 0px", "0px 0px"],
      delay,
      ease: bounce,
      onComplete: (a) => cleanInlineStyles(a),
    });
  },
};

// Grand titre découpé en lettres qui tombent avec un ressort.
export const vSplit = {
  mounted(el) {
    if (calm()) return;
    // Pas de `wrap: "clip"` : avec l'interligne serré du titre, il rognait le haut et le bas des lettres.
    const { chars } = splitText(el, { chars: true });
    animate(chars, { opacity: [0, 1], y: ["70%", "0%"], rotate: [12, 0], delay: stagger(45, { start: 150 }), ease: bounce });
  },
};

// Petit rebond élastique au clic (cases à cocher).
export const vPop = {
  mounted(el) {
    el.addEventListener("click", () => {
      if (calm()) return;
      animate(el, { scale: [0.7, 1], rotate: [-25, 0], ease: spring({ stiffness: 260, damping: 9 }), onComplete: (a) => cleanInlineStyles(a) });
    });
  },
};

// Vague à travers une grille de points depuis l'index `from`.
export function ripple(dots, cols, rows, from = "center") {
  if (calm() || !dots.length) return;
  animate(dots, {
    scale: [{ to: 2.2, duration: 200, ease: "outQuad" }, { to: 1, ease: bounce }],
    opacity: [{ to: 1, duration: 200 }, { to: 0.28, duration: 700, delay: 150 }],
    y: [{ to: -9, duration: 200, ease: "outQuad" }, { to: 0, ease: bounce }],
    delay: stagger(42, { grid: [cols, rows], from }),
  });
}

export const directives = { scramble: vScramble, scrambleHover: vScrambleHover, count: vCount, stagger: vStagger, split: vSplit, pop: vPop };
