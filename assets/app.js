(() => {
  "use strict";
  const chapters = window.BOOK.chapters;
  const $ = (sel, root = document) => root.querySelector(sel);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else n.setAttribute(k, v);
    }
    for (const kid of kids) if (kid != null && kid !== "") n.append(kid);
    return n;
  };
  const pad = (n) => String(n).padStart(2, "0");

  // ---------- Language ----------
  // Default follows the browser's first preferred language; the toggle's choice is remembered.
  const STR = {
    zh: {
      htmlLang: "zh-CN",
      brand: "现代艺术 150 年",
      brandSub: "书中作品图录",
      site: "现代艺术 150 年 · 书中作品图录",
      switchTo: "EN", switchLabel: "Switch to English",
      toc: "章节",
      chapter: (n) => (n === 0 ? "导论" : `第 ${n} 章`),
      tocNum: (n) => (n === 0 ? "序" : pad(n)),
      sub: (n) => `${n} 件作品，按书中提及顺序排列。点击查看原图，可缩放。`,
      pending: "本章作品尚在整理中。",
      title: (t) => `《${t}》`,
      view: (t) => `查看大图：${t}`,
      figBadge: (n) => `图${n}`,
      fig: (n) => `书中图${n}`,
      plateBadge: null,
      plate: null,
      nImages: (n) => `${n} 张`,
      noImage: "未找到可用图片",
      search: "搜索图片",
      openLeads: "查看找图线索",
      phTitle: "暂时没有可用的图片",
      findHere: "可以去这里找：",
      findLarger: "更大的图可能在：",
      searchImages: "Google 图片搜索",
      searchWeb: "Google 搜索",
      noImageStatus: "无图",
      context: "背景",
      imgOf: (i, n) => `第 ${i} / ${n} 张`,
      captionSep: "：",
      original: (w, h) => `原图（${w} × ${h}）`,
      source: "图片来源页",
      credit: "图片",
      creditSep: "：",
      unknown: "作者不详",
      loading: (w, h) => `正在加载原图 ${w} × ${h}…`,
      loaded: (w, h) => `原图 ${w} × ${h}`,
      failed: "原图加载失败，显示的是缩略图",
      viewer: "作品大图",
      buttons: {
        fit: ["适应", "适应屏幕 (0)"], actual: ["1:1", "原始像素 (1)"], fullscreen: ["全屏", "全屏 (F)"],
        info: ["说明", "说明 (I)"], close: ["✕", "关闭 (Esc)"], prev: ["‹", "上一张 (←)"], next: ["›", "下一张 (→)"],
      },
      footer: ["图片均链接至原始来源，版权归各自作者。"],
    },
    en: {
      htmlLang: "en",
      brand: "What Are You Looking At?",
      brandSub: "Every artwork in the book, chapter by chapter",
      site: "What Are You Looking At? · Artworks in the book",
      switchTo: "中文", switchLabel: "切换到中文",
      toc: "Chapters",
      chapter: (n) => (n === 0 ? "Introduction" : `Chapter ${n}`),
      tocNum: (n) => (n === 0 ? "In" : pad(n)),
      sub: (n) => `${n} ${n === 1 ? "work" : "works"}, in the order the book mentions them. Click one to see the original image and zoom in.`,
      pending: "The works for this chapter are not listed yet.",
      title: (t) => t,
      view: (t) => `View large: ${t}`,
      figBadge: (n) => `Fig. ${n}`,
      fig: (n) => `Book fig. ${n}`,
      plateBadge: (n) => `Plate ${n}`,
      plate: (n) => `Book plate ${n}`,
      nImages: (n) => `${n} images`,
      noImage: "No usable image found",
      search: "Search for images",
      openLeads: "Where to look",
      phTitle: "No usable image yet",
      findHere: "Where you might find it:",
      findLarger: "A larger image may be at:",
      searchImages: "Google Images",
      searchWeb: "Google search",
      noImageStatus: "No image",
      context: "Context",
      imgOf: (i, n) => `Image ${i} of ${n}`,
      captionSep: ": ",
      original: (w, h) => `Original (${w} × ${h})`,
      source: "Image source page",
      credit: "Image",
      creditSep: ": ",
      unknown: "author unknown",
      loading: (w, h) => `Loading original ${w} × ${h}…`,
      loaded: (w, h) => `Original ${w} × ${h}`,
      failed: "The original failed to load; this is the thumbnail",
      viewer: "Artwork viewer",
      buttons: {
        fit: ["Fit", "Fit to screen (0)"], actual: ["1:1", "Actual pixels (1)"], fullscreen: ["Full screen", "Full screen (F)"],
        info: ["Caption", "Caption (I)"], close: ["✕", "Close (Esc)"], prev: ["‹", "Previous (←)"], next: ["›", "Next (→)"],
      },
      footer: [
        "Images link to their original sources; rights belong to their authors.",
        "Chapter titles and figure numbers follow the English edition. Quotes from the book appear only in the Chinese version.",
      ],
    },
  };
  const store = {
    get: () => { try { return localStorage.getItem("lang"); } catch { return null; } },
    set: (v) => { try { localStorage.setItem("lang", v); } catch { /* private mode: keep for this visit only */ } },
  };
  const browserLang = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
  let lang = STR[store.get()] ? store.get() : /^zh\b/i.test(browserLang) ? "zh" : "en";
  let S = STR[lang];
  // A data field in the current language. English text lives in a `<field>_en` twin; `quote` has none.
  const f = (o, k) => (lang === "en" ? o[k + "_en"] : o[k]) || "";

  // ---------- Header and table of contents ----------
  const toc = $("#toc");
  const tocToggle = $(".toc-toggle");
  const langToggle = $(".lang-toggle");
  const tocList = el("ol");
  // On phones the header's language button is hidden, and the chapter menu carries this row instead.
  const tocLang = el("div", { class: "toc-lang" });
  toc.append(tocLang, tocList);

  function renderChrome() {
    document.documentElement.lang = S.htmlLang;
    $(".brand-zh").textContent = S.brand;
    $(".brand-en").textContent = S.brandSub;
    tocToggle.textContent = S.toc;
    toc.setAttribute("aria-label", S.toc);
    langToggle.textContent = S.switchTo;
    langToggle.setAttribute("aria-label", S.switchLabel);
    langToggle.lang = lang === "zh" ? "en" : "zh-CN";
    tocLang.replaceChildren(...[["zh", "中文", "zh-CN"], ["en", "English", "en"]].map(([code, label, l]) =>
      el("button", { type: "button", lang: l, "data-lang": code, "aria-pressed": String(code === lang) }, label)));
    viewer.setAttribute("aria-label", S.viewer);
    for (const [act, [label, title]] of Object.entries(S.buttons)) {
      const b = $(`[data-act="${act}"]`, viewer);
      b.textContent = label;
      b.title = title;
      b.setAttribute("aria-label", title);
    }
    tocList.replaceChildren(...chapters.map((ch) => {
      const count = ch.artworks.length;
      return el("li", {},
        el("a", { href: `#/${ch.number}`, "data-ch": ch.number, class: count ? null : "empty",
          "aria-current": current && current.ch === ch ? "page" : null },
          el("span", { class: "n", text: S.tocNum(ch.number) }),
          el("span", { text: f(ch, "title") }),
          el("span", { class: "c", text: count ? String(count) : "" })));
    }));
  }
  // On phones the open menu replaces the chapter (see style.css), so opening it starts at the top,
  // and closing it without picking another chapter returns to where the reader was.
  let tocScrollY = 0;
  function setToc(open, restore) {
    if (open === toc.classList.contains("open")) return;
    toc.classList.toggle("open", open);
    document.body.classList.toggle("toc-open", open);
    tocToggle.setAttribute("aria-expanded", String(open));
    if (open) { tocScrollY = window.scrollY; window.scrollTo(0, 0); }
    else if (restore) window.scrollTo(0, tocScrollY);
  }
  tocToggle.addEventListener("click", () => setToc(!toc.classList.contains("open"), true));
  // Picking a chapter closes the menu, including the chapter already shown (its link does not
  // change the address, so no hashchange arrives to close it).
  tocList.addEventListener("click", (e) => {
    if (e.target.closest("a")) setToc(false, true);
  });
  tocLang.addEventListener("click", (e) => {
    const code = e.target.closest("[data-lang]")?.dataset.lang;
    if (code && code !== lang) setLang(code);
  });
  langToggle.addEventListener("click", () => setLang(lang === "zh" ? "en" : "zh"));
  function setLang(code) {
    lang = code;
    S = STR[lang];
    store.set(lang);
    const y = window.scrollY;
    renderChrome();
    renderChapter(current.ch);
    setDocTitle();
    window.scrollTo(0, y);
    if (!viewer.hidden) {
      const { art, img, imgIndex } = current.items[pos];
      renderInfo(art, img, imgIndex);
      if (!img) renderPlaceholder(art);
      renderStatus();
      fit();
    }
  }

  // Where the book prints this work: Chinese 图N in Chinese, English figure or plate in English.
  function bookFigure(art) {
    if (lang === "zh") return art.figure ? { badge: S.figBadge(art.figure), label: S.fig(art.figure) } : null;
    if (art.fig_en) return { badge: S.figBadge(art.fig_en), label: S.fig(art.fig_en) };
    if (art.plate_en) return { badge: S.plateBadge(art.plate_en), label: S.plate(art.plate_en) };
    return null;
  }

  // Credit for one image: its author and license, linked when the license has a URL.
  function credit(img, withLink) {
    const lic = img.license
      ? (withLink && img.license_url ? el("a", { href: img.license_url, target: "_blank", rel: "noopener", text: img.license }) : img.license)
      : null;
    return el("span", {}, `${S.credit}${S.creditSep}${img.author || S.unknown}`, lic ? " · " : null, lic);
  }
  // Licenses that require attribution next to the picture (CC BY, CC BY-SA, ...).
  const needsAttribution = (img) => /^CC BY/i.test(img.license || "");

  // Leads to where an image might be found. A work with no image also gets two searches.
  const newTab = (href, text) => el("a", { href, target: "_blank", rel: "noopener", text });
  function findLinks(art, withSearches) {
    const links = (art.find || []).map((l) => newTab(l.url, f(l, "label")));
    if (withSearches) {
      const enq = encodeURIComponent(`${art.artist_en} ${art.title_en}`);
      const webq = encodeURIComponent(lang === "zh" ? `${art.artist} ${art.title}` : `${art.artist_en} "${art.title_en}"`);
      links.push(newTab(`https://www.google.com/search?tbm=isch&q=${enq}`, S.searchImages),
        newTab(`https://www.google.com/search?q=${webq}`, S.searchWeb));
    }
    return links;
  }

  // ---------- Chapter page ----------
  const main = $("#main");
  let current = null; // { ch, items: [{art, img, imgIndex, artIndex}] }

  function setDocTitle() {
    document.title = `${S.chapter(current.ch.number)} ${f(current.ch, "title")} · ${S.site}`;
  }

  function renderChapter(ch) {
    // Every work is a stop in the viewer, in book order; a work with no image is one placeholder stop.
    const items = [];
    ch.artworks.forEach((art, artIndex) => {
      if (!art.images.length) items.push({ art, img: null, imgIndex: 0, artIndex });
      art.images.forEach((img, imgIndex) => items.push({ art, img, imgIndex, artIndex }));
    });
    current = { ch, items };

    main.replaceChildren();
    main.append(el("header", { class: "ch-head" },
      el("div", { class: "ch-num", text: S.chapter(ch.number) }),
      el("h1", { class: "ch-title", text: f(ch, "title") }),
      lang === "zh" ? el("div", { class: "ch-en", text: ch.title_en }) : null,
      ch.artworks.length ? el("div", { class: "ch-sub", text: S.sub(ch.artworks.length) }) : null));

    if (!ch.artworks.length) {
      main.append(el("p", { class: "pending", text: S.pending }));
    } else {
      const grid = el("div", { class: "grid" });
      ch.artworks.forEach((art, artIndex) => grid.append(renderCard(ch, art, artIndex)));
      main.append(grid);
    }
    main.append(el("footer", { class: "site-foot" }, ...S.footer.map((t) => el("p", { text: t }))));
  }

  function renderCard(ch, art, artIndex) {
    const img = art.images[0];
    if (!img) return renderMissingCard(ch, art, artIndex);
    const ar = img.width / img.height;
    const title = f(art, "title");
    const card = el("figure", { class: "card" + (art.kind === "context" ? " context" : ""), id: art.id });
    // flex-grow ∝ aspect ratio gives justified rows; basis keeps each image near the row height.
    card.style.flex = `${ar} 1 calc(${ar.toFixed(3)} * var(--row-h))`;
    const frame = el("button", { class: "frame", "aria-label": S.view(title) },
      el("img", {
        src: img.thumb, srcset: img.thumb2x ? `${img.thumb} 1x, ${img.thumb2x} 2x` : null,
        alt: `${f(art, "artist")} — ${title}`, loading: "lazy", decoding: "async",
      }));
    const fig = bookFigure(art);
    if (fig) frame.append(el("span", { class: "badge", text: fig.badge }));
    if (art.images.length > 1) frame.append(el("span", { class: "badge more", text: S.nImages(art.images.length) }));
    frame.addEventListener("click", () => go(ch.number, art.id, 0));
    card.append(frame, el("figcaption", { class: "cap" },
      el("div", { class: "idx" }, pad(artIndex + 1),
        fig ? el("span", { class: "fig", text: ` · ${fig.label}` }) : null),
      el("div", { class: "t", "data-context": art.kind === "context" ? S.context : null }, S.title(title)),
      lang === "zh" ? el("div", { class: "en", text: art.title_en }) : null,
      el("div", { class: "meta", text: `${f(art, "artist")} · ${f(art, "date")}` }),
      needsAttribution(img) ? el("div", { class: "credit" }, credit(img, false)) : null));
    return card;
  }

  // A work the book mentions but no usable image exists for: keep its place in the order.
  // Clicking it opens the viewer's placeholder, which lists where the image might be found.
  function renderMissingCard(ch, art, artIndex) {
    const title = f(art, "title");
    const q = encodeURIComponent(`${art.artist_en} ${art.title_en}`);
    const fig = bookFigure(art);
    const open = () => go(ch.number, art.id, 0);
    const frame = el("div", { class: "frame placeholder" },
      el("span", { class: "ph-text", text: f(art, "no_image") || S.noImage }),
      el("button", { type: "button", class: "ph-open", "aria-label": `${S.openLeads}: ${title}` }, S.openLeads),
      el("a", { class: "ph-link", href: `https://www.google.com/search?tbm=isch&q=${q}`, target: "_blank", rel: "noopener", text: S.search }),
      fig ? el("span", { class: "badge", text: fig.badge }) : null);
    frame.addEventListener("click", (e) => { if (!e.target.closest("a")) open(); });
    return el("figure", { class: "card missing" + (art.kind === "context" ? " context" : ""), id: art.id,
      style: "flex: 0.8 1 calc(0.8 * var(--row-h))" },
      frame,
      el("figcaption", { class: "cap" },
        el("div", { class: "idx" }, pad(artIndex + 1), fig ? el("span", { class: "fig", text: ` · ${fig.label}` }) : null),
        el("div", { class: "t", "data-context": art.kind === "context" ? S.context : null }, S.title(title)),
        lang === "zh" ? el("div", { class: "en", text: art.title_en }) : null,
        el("div", { class: "meta", text: `${f(art, "artist")} · ${f(art, "date")}` })));
  }

  // ---------- Viewer ----------
  const viewer = $("#viewer");
  const stage = $(".stage", viewer);
  const stageImg = $(".stage-img", viewer);
  const info = $(".v-info", viewer);
  const mini = $(".v-mini", viewer);
  const countEl = $(".v-count", viewer);
  const statusEl = $(".v-status", viewer);
  // Shown instead of the image for a work with no usable image.
  const ph = el("div", { class: "v-ph", hidden: true });
  stage.append(ph);
  let pos = -1;            // index into current.items
  let natW = 0, natH = 0;  // full image size, known from data before it loads
  let s = 1, tx = 0, ty = 0, fitS = 1;
  let loadToken = 0;
  let loadState = "loading"; // "loading" | "loaded" | "failed" | "none" (placeholder)
  const isPh = () => viewer.classList.contains("is-ph");

  const apply = () => { stageImg.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`; };
  // Fit inside the area between the top bar and the caption panel, so the caption never covers the work.
  function fit() {
    const vw = stage.clientWidth;
    const top = 48;
    const bottom = viewer.classList.contains("no-info") ? 12 : Math.max(12, info.offsetHeight - 28);
    if (isPh()) { s = fitS = 1; ph.style.top = `${top}px`; ph.style.bottom = `${bottom}px`; return; }
    const vh = Math.max(120, stage.clientHeight - top - bottom);
    fitS = Math.min((vw - 24) / natW, vh / natH, 4);
    s = fitS;
    tx = (vw - natW * s) / 2;
    ty = top + (vh - natH * s) / 2;
    apply();
  }
  function zoomAt(newS, cx, cy) {
    if (isPh()) return;
    newS = Math.max(Math.min(fitS, 1), Math.min(newS, Math.max(4, fitS * 2)));
    tx = cx - (cx - tx) * (newS / s);
    ty = cy - (cy - ty) * (newS / s);
    s = newS;
    apply();
  }
  const centre = () => [stage.clientWidth / 2, stage.clientHeight / 2];
  const renderStatus = () => {
    statusEl.textContent = loadState === "none" ? S.noImageStatus : loadState === "failed" ? S.failed : S[loadState](natW, natH);
  };

  function renderPlaceholder(art) {
    ph.replaceChildren(el("div", { class: "ph-box" },
      el("div", { class: "ph-title", text: S.phTitle }),
      f(art, "no_image") ? el("div", { class: "ph-why", text: f(art, "no_image") }) : null,
      el("div", { class: "ph-head", text: S.findHere }),
      el("ul", { class: "ph-find" }, ...findLinks(art, true).map((a) => el("li", {}, a)))));
  }

  function showItem(i) {
    const { items } = current;
    pos = (i + items.length) % items.length;
    const { art, img, imgIndex } = items[pos];
    const token = ++loadToken;
    countEl.textContent = `${pos + 1} / ${items.length}`;
    viewer.classList.toggle("is-ph", !img);
    ph.hidden = !!img;
    stageImg.hidden = !img;
    if (!img) {
      stageImg.removeAttribute("src");
      natW = natH = 0;
      renderPlaceholder(art);
      renderInfo(art, null, 0);
      loadState = "none";
      renderStatus();
      fit();
      return;
    }
    natW = img.width; natH = img.height;
    stageImg.style.width = natW + "px";
    stageImg.style.height = natH + "px";
    stageImg.alt = `${f(art, "artist")} — ${f(art, "title")}`;
    renderInfo(art, img, imgIndex);
    fit();

    // Show the cached thumbnail at once, then swap in the original when it arrives.
    stageImg.src = img.thumb2x || img.thumb;
    loadState = "loading";
    renderStatus();
    const full = new Image();
    full.decoding = "async";
    full.onload = () => { if (token === loadToken) { stageImg.src = img.full; loadState = "loaded"; renderStatus(); } };
    full.onerror = () => { if (token === loadToken) { loadState = "failed"; renderStatus(); } };
    full.src = img.full;

    // Preload neighbours' thumbnails so arrow-key paging feels instant.
    for (const d of [1, -1]) {
      const n = items[(pos + d + items.length) % items.length].img;
      if (n) new Image().src = n.thumb2x || n.thumb;
    }
  }

  function renderInfo(art, img, imgIndex) {
    // The one-line title shown over the image while the caption panel is hidden.
    mini.textContent = [S.title(f(art, "title")), f(art, "artist"), f(art, "date")].filter(Boolean).join(" · ");
    mini.title = S.buttons.info[1];
    const n = art.images.length;
    const caption = img ? f(img, "caption") : "";
    const imgLine = [n > 1 ? S.imgOf(imgIndex + 1, n) : "", caption].filter(Boolean).join(S.captionSep);
    const artist = lang === "zh" && art.artist_en ? `${art.artist}（${art.artist_en}）` : f(art, "artist");
    const links = el("div", { class: "links" },
      img ? newTab(img.full, S.original(img.width, img.height)) : null,
      img ? newTab(img.page, S.source) : null);
    for (const l of art.links || []) links.append(newTab(l.url, f(l, "label")));
    // For a work that has an image, `find` points to a larger one; the placeholder lists its own leads.
    const larger = img && art.find?.length
      ? el("div", { class: "links find" }, el("span", { class: "find-head", text: S.findLarger }), ...findLinks(art, false))
      : null;
    info.replaceChildren(...[
      el("div", {}, el("span", { class: "t", text: S.title(f(art, "title")) }),
        lang === "zh" ? el("span", { class: "en", text: art.title_en }) : null),
      el("div", { class: "meta", text: [artist, f(art, "date"), f(art, "medium"),
        bookFigure(art)?.label].filter(Boolean).join(" · ") }),
      imgLine ? el("div", { class: "img-cap", text: imgLine }) : null,
      f(art, "quote") ? el("blockquote", { text: f(art, "quote") }) : null,
      f(art, "note") ? el("div", { class: "note", text: f(art, "note") }) : null,
      img ? el("div", { class: "img-credit" }, credit(img, true)) : null,
      links.childNodes.length ? links : null,
      larger].filter(Boolean));
  }

  function openViewer(artId, imgIndex) {
    const i = current.items.findIndex((it) => it.art.id === artId && it.imgIndex === imgIndex);
    if (i < 0) return false;
    if (viewer.hidden) {
      viewer.hidden = false;
      document.body.style.overflow = "hidden";
    }
    showItem(i);
    return true;
  }
  function closeViewer() {
    if (viewer.hidden) return;
    viewer.hidden = true;
    document.body.style.overflow = "";
    loadToken++;
    stageImg.removeAttribute("src");
    if (document.fullscreenElement) document.exitFullscreen();
    const art = current.items[pos]?.art;
    if (art) document.getElementById(art.id)?.querySelector("button.frame, .ph-open")?.focus({ preventScroll: false });
  }
  const step = (d) => {
    const it = current.items[(pos + d + current.items.length) % current.items.length];
    go(current.ch.number, it.art.id, it.imgIndex, true);
  };

  const actions = {
    close: () => go(current.ch.number, null, 0, true),
    prev: () => step(-1),
    next: () => step(1),
    fit,
    actual: () => zoomAt(1, ...centre()),
    info: () => {
      const hidden = viewer.classList.toggle("no-info");
      $('[data-act="info"]', viewer).setAttribute("aria-pressed", String(!hidden));
      fit();
    },
    fullscreen: () => (document.fullscreenElement ? document.exitFullscreen() : viewer.requestFullscreen?.()),
  };
  viewer.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act) { e.stopPropagation(); actions[act](); }
  });
  $('[data-act="info"]', viewer).setAttribute("aria-pressed", "true");

  // Wheel / trackpad zoom around the pointer.
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    const k = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0025));
    zoomAt(s * k, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  // Drag to pan, pinch to zoom, click on empty space to close.
  const pointers = new Map();
  let pinch = null, moved = false, downOnBackdrop = false;
  stage.addEventListener("pointerdown", (e) => {
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;
    downOnBackdrop = e.target === stage && pointers.size === 1;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s };
    }
    stage.classList.add("dragging");
  });
  stage.addEventListener("pointermove", (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      const r = stage.getBoundingClientRect();
      zoomAt(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    } else if (pointers.size === 1) {
      tx += dx; ty += dy; apply();
    }
  });
  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (!pointers.size) stage.classList.remove("dragging");
  };
  // Close on the click that follows a tap on the backdrop, not on pointerup: closing on
  // pointerup hides the viewer first, so on touch screens the browser's follow-up click lands
  // on the card underneath and reopens it.
  let tapOnBackdrop = false;
  stage.addEventListener("pointerup", (e) => {
    endPointer(e);
    tapOnBackdrop = !moved && downOnBackdrop && Math.abs(s - fitS) < 1e-6;
  });
  stage.addEventListener("click", (e) => {
    if (tapOnBackdrop && e.target === stage) actions.close();
    tapOnBackdrop = false;
  });
  stage.addEventListener("pointercancel", endPointer);
  stage.addEventListener("dblclick", (e) => {
    const r = stage.getBoundingClientRect();
    if (Math.abs(s - fitS) < 1e-6) zoomAt(Math.max(1, fitS * 2.5), e.clientX - r.left, e.clientY - r.top);
    else fit();
  });
  window.addEventListener("resize", () => { if (!viewer.hidden) fit(); });

  document.addEventListener("keydown", (e) => {
    if (viewer.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    const map = {
      Escape: "close", ArrowLeft: "prev", ArrowRight: "next", "0": "fit", "1": "actual",
      f: "fullscreen", F: "fullscreen", i: "info", I: "info",
    };
    if (e.key === "Escape" && document.fullscreenElement) return; // browser leaves fullscreen first
    if (map[e.key]) { e.preventDefault(); actions[map[e.key]](); }
    else if (e.key === "+" || e.key === "=") zoomAt(s * 1.4, ...centre());
    else if (e.key === "-") zoomAt(s / 1.4, ...centre());
  });

  // ---------- Routing: #/<chapter>[/<artwork-id>[/<image-index>]] ----------
  // The hash drives the page. On the published site the address also carries ?c=<chapter>&w=<work>,
  // because Cloudflare Web Analytics reports only the path and query: a new query entered with
  // pushState counts as one page view. Paging inside the viewer uses replaceState, so it is not
  // counted. Pages opened from file:// keep plain hash routing, as pushState is unreliable there.
  const canPush = /^https?:$/.test(location.protocol);
  const queryFor = (chNum, artId) => `?c=${chNum}` + (artId ? `&w=${encodeURIComponent(artId)}` : "");
  function go(chNum, artId, imgIndex = 0, replace = false) {
    const hash = artId ? `#/${chNum}/${artId}/${imgIndex}` : `#/${chNum}`;
    if (canPush) {
      const url = location.pathname + queryFor(chNum, artId) + hash;
      const same = url === location.pathname + location.search + location.hash;
      history[replace || same ? "replaceState" : "pushState"](null, "", url);
      route();
    } else if (replace) { history.replaceState(null, "", hash); route(); }
    else location.hash = hash;
  }
  // In-page links (#/...) go through go() on the published site, so they get a counted address too.
  document.addEventListener("click", (e) => {
    if (!canPush || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href^="#/"]');
    if (!a) return;
    e.preventDefault();
    const [chPart, artId, imgPart] = a.getAttribute("href").slice(2).split("/");
    const home = (chapters.find((c) => c.artworks.length) || chapters[0]).number; // the brand link is #/
    go(chPart || home, artId ? decodeURIComponent(artId) : null, Number(imgPart) || 0);
  });
  function route() {
    const [chPart, artId, imgPart] = location.hash.replace(/^#\/?/, "").split("/");
    let ch = chapters.find((c) => String(c.number) === chPart);
    if (!ch) {
      ch = chapters.find((c) => c.artworks.length) || chapters[0];
      history.replaceState(null, "", `${location.pathname}${location.search}#/${ch.number}`);
    }
    if (!current || current.ch !== ch) {
      renderChapter(ch);
      window.scrollTo(0, 0);
      setDocTitle();
      for (const a of toc.querySelectorAll("a")) {
        if (a.dataset.ch === String(ch.number)) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      }
    }
    toc.classList.remove("open");
    document.body.classList.remove("toc-open");
    tocToggle.setAttribute("aria-expanded", "false");
    const opened = artId && openViewer(decodeURIComponent(artId), Number(imgPart) || 0);
    if (!opened) closeViewer();
    // Keep the query in step with the hash (a typed address, an old shared link, the first load).
    // replaceState does not count a view; the beacon counts the first load with this address.
    if (canPush) {
      const q = queryFor(ch.number, opened ? decodeURIComponent(artId) : null);
      if (location.search !== q) history.replaceState(null, "", location.pathname + q + location.hash);
    }
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("popstate", route);
  renderChrome();
  route();
})();
