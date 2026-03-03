const MF = "🖕🏿";
const THUMBS_UP_REGEX = /👍(?:🏻|🏼|🏽|🏾|🏿)?/gu;
const LIKE_WORD_REGEX = /\bLike\b/gi;
const CHAOS_EMOJI_CLASS = "linkedin-chaos-emoji";
const CHAOS_BTN_CLASS = "linkedin-chaos-like-btn";
const CHAOS_DONE = "data-chaos-done";

// Selectors for LinkedIn reaction icon elements (picker + summary)
const REACTION_ICON_SELECTORS = [
  "[data-reaction-type]",
  "[data-test-reaction-type]",
  'li-icon[type*="like"]',
  'li-icon[type*="reaction"]',
  'li-icon[type*="celebrate"]',
  'li-icon[type*="support"]',
  'li-icon[type*="love"]',
  'li-icon[type*="insightful"]',
  'li-icon[type*="funny"]',
  'li-icon[type*="thumb"]',
].join(", ");

// Selectors for reaction images in the summary / count bar
const REACTION_IMG_SELECTORS = [
  'img[src*="reaction"]',
  'img[src*="like_reaction"]',
  'img[src*="celebrate"]',
  'img[src*="support"]',
  'img[src*="empathy"]',
  'img[src*="entertainment"]',
  'img[src*="praise"]',
  'img[alt*="like" i]',
  'img[alt*="reaction" i]',
  'img[alt*="celebrate" i]',
  'img[alt*="support" i]',
  'img[alt*="love" i]',
  'img[alt*="insightful" i]',
  'img[alt*="funny" i]',
].join(", ");

// Build a tiny data URI of the emoji via canvas (for replacing img src)
let _emojiURI = null;
function getEmojiDataURI() {
  if (_emojiURI) return _emojiURI;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.font = `${size * 0.78}px serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(MF, size / 2, size / 2 + 2);
  _emojiURI = canvas.toDataURL();
  return _emojiURI;
}

function injectStyles() {
  if (document.getElementById("linkedin-chaos-style")) return;
  const style = document.createElement("style");
  style.id = "linkedin-chaos-style";
  style.textContent = `
    /* Like / React button — hide ALL children except our emoji */
    .${CHAOS_BTN_CLASS} > *:not(.${CHAOS_EMOJI_CLASS}) {
      display: none !important;
      visibility: hidden !important;
      width: 0 !important;
      height: 0 !important;
      overflow: hidden !important;
      position: absolute !important;
    }

    .${CHAOS_BTN_CLASS} {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    /* Reaction picker items & li-icon wrappers — hide inner SVG/img */
    [${CHAOS_DONE}="icon"] > svg,
    [${CHAOS_DONE}="icon"] > img,
    [${CHAOS_DONE}="icon"] li-icon,
    [${CHAOS_DONE}="icon"] use {
      display: none !important;
    }

    .${CHAOS_EMOJI_CLASS} {
      font-size: 24px !important;
      line-height: 1 !important;
      pointer-events: none;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: auto !important;
      height: auto !important;
      position: static !important;
      visibility: visible !important;
      overflow: visible !important;
    }
  `;
  document.head.appendChild(style);
}

/* ── Text nodes ── */
function replaceThumbsInText(root = document.body) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const v = node.nodeValue;
    if (!v) continue;
    let n = v.replace(THUMBS_UP_REGEX, MF);
    n = n.replace(LIKE_WORD_REGEX, MF);
    if (n !== v) node.nodeValue = n;
  }
}

/* ── Attributes ── */
function replaceLikeAttributes() {
  document.querySelectorAll("[aria-label], [title], img[alt]").forEach((el) => {
    if (el.hasAttribute("aria-label")) {
      const v = el.getAttribute("aria-label");
      const n = v.replace(LIKE_WORD_REGEX, "Middle finger");
      if (n !== v) el.setAttribute("aria-label", n);
    }
    if (el.hasAttribute("title")) {
      const v = el.getAttribute("title");
      const n = v.replace(LIKE_WORD_REGEX, MF);
      if (n !== v) el.setAttribute("title", n);
    }
    if (el.tagName === "IMG" && el.hasAttribute("alt")) {
      const v = el.getAttribute("alt");
      const n = v.replace(LIKE_WORD_REGEX, MF);
      if (n !== v) el.setAttribute("alt", n);
    }
  });
}

/* ── Reaction images (summary bar circular icons) ── */
function replaceReactionImages() {
  document.querySelectorAll(REACTION_IMG_SELECTORS).forEach((img) => {
    if (img.getAttribute(CHAOS_DONE) === "img") return;
    img.setAttribute(CHAOS_DONE, "img");
    img.src = getEmojiDataURI();
  });
}

/* ── li-icon / data-reaction-type elements (picker + counts) ── */
function replaceReactionIcons(root = document) {
  root.querySelectorAll(REACTION_ICON_SELECTORS).forEach((el) => {
    if (el.getAttribute(CHAOS_DONE) === "icon") return;
    el.setAttribute(CHAOS_DONE, "icon");

    // Hide inner SVG / images / nested li-icons
    el.querySelectorAll("svg, img, use").forEach((c) => (c.style.display = "none"));

    if (!el.querySelector(`.${CHAOS_EMOJI_CLASS}`)) {
      const span = document.createElement("span");
      span.className = CHAOS_EMOJI_CLASS;
      span.textContent = MF;
      el.appendChild(span);
    }
  });
}

/* ── Inline SVG thumbs-up icons ── */
function replaceThumbsSVGs(root = document) {
  // The thumbs-up path fragment LinkedIn uses in its SVG like icon
  const THUMB_PATH_HINT = "M11.93 7.25";

  root.querySelectorAll("svg").forEach((svg) => {
    if (svg.getAttribute(CHAOS_DONE) === "svg") return;

    // Check if any path inside contains the thumbs-up shape
    const hasThumbs = Array.from(svg.querySelectorAll("path")).some(
      (p) => (p.getAttribute("d") || "").includes("M11.93") ||
             (p.getAttribute("fill") === "#d0e8ff") ||
             (p.getAttribute("d") || "").includes("7.25h-.55")
    );

    if (!hasThumbs) return;

    svg.setAttribute(CHAOS_DONE, "svg");
    svg.style.display = "none";

    // Insert emoji sibling only once
    if (!svg.parentElement || svg.parentElement.querySelector(`.${CHAOS_EMOJI_CLASS}`)) return;
    const span = document.createElement("span");
    span.className = CHAOS_EMOJI_CLASS;
    span.textContent = MF;
    svg.parentElement.insertBefore(span, svg);
  });
}

/* ── Like / React buttons ── */
function chaosifyLikeButtons(root = document) {
  root.querySelectorAll(
    'button[aria-label*="Like" i], button[aria-label*="React" i], [role="button"][aria-label*="Like" i]'
  ).forEach((btn) => {
    if (btn.classList.contains(CHAOS_BTN_CLASS)) return;
    btn.classList.add(CHAOS_BTN_CLASS);
    const span = document.createElement("span");
    span.className = CHAOS_EMOJI_CLASS;
    span.textContent = MF;
    btn.appendChild(span);
  });
}

/* ── Main runner ── */
function runChaos(root = document.body) {
  replaceThumbsInText(root);
  replaceLikeAttributes();
  replaceReactionImages();
  replaceReactionIcons(root === document.body ? document : root);
  replaceThumbsSVGs(root === document.body ? document : root);
  chaosifyLikeButtons(root === document.body ? document : root);
}

function observeDOM() {
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) runChaos(node);
      });
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

injectStyles();
runChaos();
observeDOM();