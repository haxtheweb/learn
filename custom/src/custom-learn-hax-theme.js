/**
 * Learn HAX theme: made from hax-marketing-theme. It keeps that theme's
 * header, menu, remix panel and footer and replaces two parts: the title band
 * becomes the Learn band (the network's own color, glyph and sentence for
 * Learn, with the time machine on it), and a stage above the page delivers the
 * page's tutorial in the medium of the chosen period.
 */
import { css, html } from "@haxtheweb/haxcms-elements/lib/core/HAXCMSLitElementTheme.js";
import { store } from "@haxtheweb/haxcms-elements/lib/core/haxcms-site-store.js";
import { HaxMarketingTheme } from "@haxtheweb/hax-marketing-theme/hax-marketing-theme.js";
import "./learn-banner.js";
import "./learn-stage.js";
import { LearnEraMixin, LEARN_ERA_SKINS } from "./learn-era.js";

class CustomLearnHaxTheme extends LearnEraMixin(HaxMarketingTheme) {
  static get tag() {
    return "custom-learn-hax-theme";
  }
  static get properties() {
    return {
      ...super.properties,
      hasStage: { type: Boolean, reflect: true, attribute: "has-stage" },
      _page: { type: Object },
    };
  }
  constructor() {
    super();
    this.hasStage = false;
    this._page = null;
    this.__readSoon = () => {
      clearTimeout(this.__reading);
      this.__reading = setTimeout(() => this.__readPage(), 150);
    };
  }
  connectedCallback() {
    super.connectedCallback();
    // the page arrives as this element's own children
    this.__content = new MutationObserver(this.__readSoon);
    this.__content.observe(this, { childList: true });
    this.__readSoon();
  }
  disconnectedCallback() {
    if (this.__content) this.__content.disconnect();
    clearTimeout(this.__reading);
    super.disconnectedCallback();
  }
  static get styles() {
    return [
      super.styles,
      css`
        :host([era]:not([era="today"])) :is(header, learn-banner, main, .switcher, footer) {
          --ddd-font-primary: var(--learn-era-font);
          --ddd-font-navigation: var(--learn-era-font);
          --ddd-font-heading: var(--learn-era-heading);
        }
        /* the stage carries the page's video in these periods, so the page's own copy steps aside */
        :host([has-stage]:not([era="today"])) ::slotted(video-player:first-child),
        :host([has-stage]:not([era="today"])) ::slotted(video-player:nth-child(2)) {
          display: none;
        }
        :host([era="1800s"]) ::slotted(media-image) {
          filter: grayscale(1) contrast(1.1);
        }
      `,
    ];
  }
  // the title band is the Learn band; a page kept out of the menu (Privacy)
  // is not in parts, so its title comes from the store
  renderHero(parts) {
    return html`<learn-banner
      heading="${parts.active ? parts.active.title : store.activeTitle}"
      ?home="${parts.isHome}"
      crumb="${parts.parent ? parts.parent.title : ""}"
      crumb-href="${parts.parent ? parts.parent.slug : ""}"
    ></learn-banner>`;
  }
  // the tutorial of the page, in the medium of the period
  renderContentTop() {
    return html`<learn-stage .page="${this._page}"></learn-stage>`;
  }
  // The page is read before the first render, so a drawn page (and the
  // server that draws it) has the stage from the start: read 150ms later,
  // the stage appeared after the theme took over and moved the page
  // (haxtheweb/issues#3431). In the browser the page is already this
  // element's children when it upgrades on a drawn page; on the server it
  // has none, and the page comes as HTML (serverPageContent).
  willUpdate(changed) {
    if (super.willUpdate) super.willUpdate(changed);
    if (!this.hasUpdated && !this.__pageRead) {
      this.__pageRead = true;
      if (this.children && this.children.length) {
        this.__readPage();
      } else if (typeof this.serverPageContent === "string" && this.serverPageContent) {
        this.__readPageMarkup(this.serverPageContent);
      }
    }
  }
  updated(changed) {
    if (super.updated) super.updated(changed);
    if (changed.has("era")) this.__skin();
    if (changed.has("activeId")) this.__readSoon();
  }
  // Learn's own color leads in every period; a period brings its accent and type
  __skin() {
    const skin = LEARN_ERA_SKINS[this.era] || {};
    this.style.setProperty("--ddd-palette-color-1", "var(--ddd-theme-default-skyBlue)");
    this.style.setProperty("--ddd-palette-text-color-1", "#000000");
    [
      ["4", skin.accent],
      ["6", skin.second],
    ].forEach((pair) => {
      if (pair[1]) this.style.setProperty("--ddd-palette-color-" + pair[0], pair[1]);
      else this.style.removeProperty("--ddd-palette-color-" + pair[0]);
    });
    // type is handed to the theme's own regions (see styles), not to the network
    // bar, which looks the same on every site and in every period
    if (skin.font) {
      this.style.setProperty("--learn-era-font", skin.font);
      this.style.setProperty("--learn-era-heading", skin.heading);
    } else {
      this.style.removeProperty("--learn-era-font");
      this.style.removeProperty("--learn-era-heading");
    }
    this.__repaint();
  }
  // a page that opens with a video is a tutorial; hand its parts to the stage
  __readPage() {
    // HAXcms puts a page-break ahead of the page's own content
    const first = Array.from(this.children).find((el) => el.tagName !== "PAGE-BREAK");
    const video = first && first.tagName === "VIDEO-PLAYER" ? first : null;
    const active = this._all.find((i) => i.id === this.activeId);
    this._page = video
      ? {
          title: video.getAttribute("media-title") || (active ? active.title : ""),
          video: video.getAttribute("source"),
          track: video.getAttribute("track") || "",
          chapters: Array.from(this.querySelectorAll(":scope > h2")).map((el) => ({ text: el.textContent.trim(), el })),
          gallery: this.querySelector(":scope > media-image"),
        }
      : null;
    this.hasStage = !!video;
  }
  // the same reading from the page's HTML, where there are no elements (the
  // server). Chapters have no element to go to until the browser reads the
  // page again; the gallery is only known to be there.
  __readPageMarkup(markup) {
    const rest = learnPageStart(String(markup));
    const opening = /^\s*<video-player\b([^>]*)>/i.exec(rest);
    if (!opening) {
      this._page = null;
      this.hasStage = false;
      return;
    }
    const attr = (name) => {
      const found = new RegExp("\\s" + name + '="([^"]*)"', "i").exec(opening[1]);
      return found ? learnPageText(found[1]) : "";
    };
    const active = this._all.find((i) => i.id === this.activeId);
    this._page = {
      title: attr("media-title") || (active ? active.title : ""),
      video: attr("source"),
      track: attr("track"),
      chapters: Array.from(rest.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)).map((m) => ({
        text: learnPageText(learnTagText(m[1])).trim(),
        el: null,
      })),
      gallery: /<media-image\b/i.test(rest) ? true : null,
    };
    this.hasStage = !!this._page.video;
  }
}
// the page from its first element that isn't a comment or a page-break
// (HAXcms puts a page-break ahead of the page's own content)
function learnPageStart(markup) {
  let at = 0;
  for (;;) {
    while (at < markup.length && /\s/.test(markup[at])) at++;
    if (markup.startsWith("<!--", at)) {
      const end = markup.indexOf("-->", at + 4);
      if (end === -1) return "";
      at = end + 3;
      continue;
    }
    if (/^<page-break\b/i.test(markup.slice(at, at + 12))) {
      const opened = markup.indexOf(">", at);
      if (opened === -1) return "";
      if (markup[opened - 1] === "/") {
        at = opened + 1;
        continue;
      }
      const closed = markup.toLowerCase().indexOf("</page-break>", opened);
      if (closed === -1) return "";
      at = closed + "</page-break>".length;
      continue;
    }
    return markup.slice(at);
  }
}
// the text of a heading's markup: what is outside its tags
function learnTagText(fragment) {
  let out = "";
  let inTag = false;
  for (const ch of fragment) {
    if (ch === "<") inTag = true;
    else if (ch === ">") inTag = false;
    else if (!inTag) out += ch;
  }
  return out;
}
// the text of an attribute value or a heading, with the entities HAX writes
function learnPageText(value) {
  return String(value)
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}
globalThis.customElements.define(CustomLearnHaxTheme.tag, CustomLearnHaxTheme);
export { CustomLearnHaxTheme };
