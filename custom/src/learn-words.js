/**
 * The words Learn's own elements show, in every language HAX is in.
 *
 * English is here; custom/locales/<namespace>.<language>.json holds the
 * rest. An element shows the language of the page (<html lang>), like every
 * other HAX element, so the words match the lessons around them. The HAX
 * build's list of translations only knows its own elements, so LOCALES says
 * which languages these files are in.
 */
import { I18NMixin, I18NManagerStore } from "@haxtheweb/i18n-manager/lib/I18NMixin.js";

const LOCALES = `af am ar az be bg bn bs ca co cs cy da de el eo es et eu fa fi fo fr fy ga gl gn gu ha haw he hi hr
    hu hy id ig is it ja jv ka kk km kn ko ku ky lb lo lt lv mi mk ml mn mr ms mt my nb ne nl no ny om
    pa pl pnb ps pt qu ro ru sd si sk sl sn so sq sr sv sw ta te tg th tk tl tr tt uk ur uz vi wuu xh yi
    yo zh zu`.split(/\s+/);
// custom/locales/, seen from custom/src/ and from custom/build/ alike. The
// address is kept in a variable so the build leaves it alone.
const here = import.meta.url;
const localesPath = new URL("../locales", here).href;

/** a sentence with its values: fill("{n} chapters", { n: 3 }) */
export const fill = (text, values) =>
  text.replace(/\{(\w+)\}/g, (whole, name) => (name in values ? String(values[name]) : whole));

export const WORDS = {
  pick: "Time machine: pick a period",
  today: "Today",
  book: "Book",
  radio: "Radio broadcast",
  vhs: "VHS tape",
  dvd: "DVD",
  cartoon: "Web cartoon",
  haxsite: "HAXsite",
  traveler: "The Future Traveler, drawn in the style of: {style}",
  roomParlour: "Parlour amusement",
  roomPenny: "Penny arcade",
  roomArcade: "Arcade cabinet",
  roomKiosk: "Console demo kiosk",
  roomBrowser: "Browser game",
  roomConcept: "Concept game",
  emptyShelf: "Nothing on this shelf yet.",
  path: "Path",
  page: "Page",
  disc: "DISC {number}",
  beta: "beta",
  evening: "{time} PM",
  contents: "Table of contents",
  tonight: "Tonight on the Learn HAX hour",
  guide: "TV guide",
  scenes: "Scene selection",
  recent: "Most recent videos",
  latest: "Latest tutorials",
  chapter: "Chap. {number}",
  channel: "CH {number}",
  watch: "Watch: {title}",
  discOne: "Learn HAX, disc one. The newest scene is first.",
  plate: "Plate I.",
  laterEdition: "Moving pictures are promised for a later edition. In this one the lesson is set in type below, with plates.",
  skipCentury: "Skip ahead a century to watch it",
  dial: "640 kc: the Learn HAX hour",
  soundOnly: "The lesson's own sound, without the picture. The script is below.",
  tutorialVideo: "The tutorial video, {title}",
  playTape: "Play the tape (CH 4)",
  rewind: "Rewind to the titles",
  menu: "Menu",
  mainMenu: "Main menu. {count} chapters.",
  playTutorial: "Play tutorial",
  chapters: "Chapter selection",
  gallery: "Gallery",
  tube: "HAXTube beta: {title}",
};

/** `this.t` for Learn's elements, in the language of the page. */
export const LearnWordsMixin = (SuperClass) =>
  class extends I18NMixin(SuperClass) {
    constructor() {
      super();
      this.t = { ...this.t, ...WORDS };
      this.registerLocalization({ context: this, namespace: "learn-hax", localesPath, locales: LOCALES });
    }
  };

/**
 * Words used outside an element (the lens's own entries in Merlin and the
 * goggles): `.t` is the page's language once it has loaded.
 */
export function lensWords(namespace, english) {
  const words = { t: { ...english } };
  I18NManagerStore.registerLocalization({ context: words, namespace, localesPath, locales: LOCALES });
  return words;
}

/** The same words in a goggles panel, which draws itself again when they load. */
export function translatePanel(panel, namespace, english) {
  panel.t = { ...panel.t, ...english };
  I18NManagerStore.registerLocalization({ context: panel, namespace, localesPath, locales: LOCALES });
}
