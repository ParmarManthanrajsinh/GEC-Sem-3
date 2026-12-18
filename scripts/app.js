(() => {
  const CODE_EXTS = new Set(["c", "sql", "md", "py", "csv", "txt", "makefile", "file"]);
  const PREVIEW_EXTS = new Set(["pdf", ...CODE_EXTS]);
  const CATEGORIES = ["ALL", "Syllabus", "Notes", "Formula", "Book", "Practical", "Assignment", "Exam Paper", "PBL"];
  const SORTS = [
    { id: "default", label: "Default" },
    { id: "name", label: "Name A–Z" },
    { id: "size-asc", label: "Smallest" },
    { id: "size-desc", label: "Largest" },
  ];

  const SYNONYM_GROUPS = [
    ["exam", "paper", "pyq", "question", "questions", "imp"],
    ["practical", "lab", "experiment", "manual"],
    ["assignment", "homework"],
    ["syllabus", "curriculum", "gtu"],
    ["notes", "unit", "chapter"],
    ["formula", "formulas", "cheatsheet", "table"],
    ["book", "textbook", "reference"],
    ["pbl", "project"],
  ];

  const SYNONYM_MAP = new Map();
  for (const group of SYNONYM_GROUPS) {
    for (const word of group) {
      SYNONYM_MAP.set(word, group);
    }
  }

  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  const desktopMQ = window.matchMedia("(min-width: 768px)");
  const PDFJS_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";
  const PDFJS_WORKER_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
  const HLJS_BASE = "https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.11.1/es";
  const MARKED_URL = "https://cdn.jsdelivr.net/npm/marked@15.0.7/lib/marked.esm.js";
  const DOMPURIFY_URL = "https://cdn.jsdelivr.net/npm/dompurify@3.2.4/dist/purify.es.mjs";
  const HLJS_LANG_MAP = {
    c: "c",
    sql: "sql",
    py: "python",
    md: "markdown",
    makefile: "makefile",
    sh: "bash",
  };
  let pdfjsPromise = null;
  let sharedPdfWorker = null;
  let pdfSession = null;
  let hljsPromise = null;
  let mdLibsPromise = null;

  const state = {
    subjects: [],
    subjectIds: new Set(),
    items: [],
    itemById: new Map(),
    subject: "ALL",
    category: "ALL",
    sort: "default",
    query: "",
    viewAll: false,
    filterDraft: null,
    expanded: new Set(),
    defaultExpandedSubject: null,
    activeFile: null,
    viewerPushed: false,
    lastFocused: null,
    lastFocusedId: null,
    filtersBuilt: false,
    loaded: false,
  };

  const SUBJECT_ICONS = {
    DS: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><ellipse cx="12" cy="6" rx="7" ry="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`,
    DBMS: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="4" y="4" width="16" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="4" y="14" width="16" height="6" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 7h.01M8 17h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    DF: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><rect x="7" y="7" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="10" y="10" width="4" height="4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    PS: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M18 5H7l6 7-6 7h11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    PCE: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 3V6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    IC: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3V4Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 9h6M9 13h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  };
  const PRACTICAL_FOLDER_DESCRIPTIONS = {
    "DS/Practical/P1": "Pointers & Stack",
    "DS/Practical/P2": "Infix, Postfix & Queue",
    "DS/Practical/P3": "Singly & Doubly Linked List",
    "DS/Practical/PBL2": "PBL Project Files",
  };
  const SOURCE_LANGUAGES = {
    c: "C",
    cc: "C++",
    cpp: "C++",
    cxx: "C++",
    java: "Java",
    js: "JavaScript",
    py: "Python",
    sql: "SQL",
    ts: "TypeScript",
  };

  const LARGE_WARN_BYTES = 10 * 1024 * 1024;
  const DOWNLOAD_GUARD_BYTES = 15 * 1024 * 1024;
  const QUICK_CHIPS = [
    { label: "Exam PYQs", query: "exam" },
    { label: "Formulas", query: "formula" },
    { label: "Lab Manuals", query: "practical" },
    { label: "Syllabi", query: "syllabus" },
  ];
  const SUGGESTED_QUERIES = [
    { label: "DBMS SQL", query: "dbms sql" },
    { label: "DS Practical", query: "ds practical" },
    { label: "PS Formula", query: "ps formula" },
  ];
  const RECENTS_KEY = "gec-recents";

  const els = {
    themeToggle: document.getElementById("theme-toggle"),
    themeIconMoon: document.getElementById("theme-icon-moon"),
    themeIconSun: document.getElementById("theme-icon-sun"),
    searchToggle: document.getElementById("search-toggle"),
    searchField: document.getElementById("search-field"),
    homeTab: document.getElementById("tab-home"),
    subjectsTab: document.getElementById("tab-subjects"),
    searchTab: document.getElementById("tab-search"),
    searchInput: document.getElementById("search-input"),
    searchClear: document.getElementById("search-clear"),
    quickChips: document.getElementById("quick-chips"),
    filtersOpen: document.getElementById("filters-open"),
    filtersBadge: document.getElementById("filters-badge"),
    resultCount: document.getElementById("result-count"),
    subjectCount: document.getElementById("subject-count"),
    shareView: document.getElementById("share-view"),
    homeView: document.getElementById("home-view"),
    homeHeading: document.getElementById("home-heading"),
    recentSection: document.getElementById("recent-section"),
    recentList: document.getElementById("recent-list"),
    subjectGrid: document.getElementById("subject-grid"),
    browseAll: document.getElementById("browse-all"),
    subjectView: document.getElementById("subject-view"),
    subjectBack: document.getElementById("subject-back"),
    subjectHeading: document.getElementById("subject-heading"),
    subjectSub: document.getElementById("subject-sub"),
    typeStrip: document.getElementById("type-strip"),
    groupList: document.getElementById("group-list"),
    subjectState: document.getElementById("subject-state"),
    resultsView: document.getElementById("results-view"),
    resultsHeading: document.getElementById("results-heading"),
    resultsSub: document.getElementById("results-sub"),
    resultsList: document.getElementById("results-list"),
    listState: document.getElementById("list-state"),
    filtersDialog: document.getElementById("filters-dialog"),
    filtersClose: document.getElementById("filters-close"),
    filterSubjects: document.getElementById("filter-subjects"),
    filterCategories: document.getElementById("filter-categories"),
    filterSorts: document.getElementById("filter-sorts"),
    filtersReset: document.getElementById("filters-reset"),
    filtersApply: document.getElementById("filters-apply"),
    viewerDialog: document.getElementById("viewer-dialog"),
    viewerMeta: document.getElementById("viewer-meta"),
    viewerTitle: document.getElementById("viewer-title"),
    viewerClose: document.getElementById("viewer-close"),
    viewerCopy: document.getElementById("viewer-copy"),
    viewerOpen: document.getElementById("viewer-open"),
    viewerDownload: document.getElementById("viewer-download"),
    viewerShare: document.getElementById("viewer-share"),
    viewerBody: document.getElementById("viewer-body"),
    confirmDialog: document.getElementById("confirm-dialog"),
    confirmClose: document.getElementById("confirm-close"),
    confirmMessage: document.getElementById("confirm-message"),
    confirmCancel: document.getElementById("confirm-cancel"),
    confirmProceed: document.getElementById("confirm-proceed"),
    undoToast: document.getElementById("undo-toast"),
    undoToastBtn: document.getElementById("undo-toast-btn"),
  };

  let searchTimer = null;
  let viewerRequestId = 0;
  let undoTimer = null;
  let lastResetSnapshot = null;

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(0)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  }

  function normalizeParams() {
    if (state.subject !== "ALL" && !state.subjectIds.has(state.subject)) {
      state.subject = "ALL";
    }
    if (!CATEGORIES.includes(state.category)) {
      state.category = "ALL";
    }
    if (!SORTS.some((s) => s.id === state.sort)) {
      state.sort = "default";
    }
  }

  function readUrlParams() {
    const params = new URLSearchParams(window.location.search);
    state.subject = params.get("subject") || "ALL";
    state.category = params.get("cat") || "ALL";
    state.sort = params.get("sort") || "default";
    state.query = params.get("q") || "";
    state.viewAll = params.get("view") === "all";
    const openParam = params.get("open") || "";
    state.expanded = new Set(openParam ? openParam.split(",").filter(Boolean) : []);
    state.defaultExpandedSubject = null;
    state.activeFile = params.get("file") || null;

    if (state.loaded) normalizeParams();
    els.searchInput.value = state.query;
    els.searchClear.hidden = state.query.length === 0;
  }

  function buildUrl(includeFile = true) {
    const params = new URLSearchParams();
    if (state.subject !== "ALL") params.set("subject", state.subject);
    if (state.category !== "ALL") params.set("cat", state.category);
    if (state.sort !== "default") params.set("sort", state.sort);
    if (state.query.trim()) params.set("q", state.query.trim());
    if (state.viewAll && state.subject === "ALL" && !state.query.trim() && state.category === "ALL") {
      params.set("view", "all");
    }
    if (state.subject !== "ALL" && state.expanded.size > 0) {
      params.set("open", Array.from(state.expanded).join(","));
    }
    if (includeFile && state.activeFile) {
      params.set("file", state.activeFile);
    }
    const qs = params.toString();
    return qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  }

  function syncUrlParams() {
    const nextUrl = buildUrl(true);
    window.history.replaceState(window.history.state, "", nextUrl);
  }

  function getActiveView() {
    if (state.query.trim() || state.viewAll || (state.subject === "ALL" && state.category !== "ALL")) {
      return "results";
    }
    if (state.subject !== "ALL") {
      return "subject";
    }
    return "home";
  }

  function tokenizeQuery(q) {
    return q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  }

  function expandToken(token) {
    return SYNONYM_MAP.get(token) || [token];
  }

  function scoreItem(item, tokens) {
    if (tokens.length === 0) return 1;
    const title = item.title.toLowerCase();
    const filename = item.filename.toLowerCase();
    const relPath = item.relPath.toLowerCase();
    const subj = item.subject.toLowerCase();
    const subjName = item.subjectName.toLowerCase();
    const code = item.subjectCode.toLowerCase();
    const cat = item.category.toLowerCase();
    const haystack = `${title} ${filename} ${relPath} ${subj} ${subjName} ${code} ${cat}`;

    let total = 0;
    for (const tok of tokens) {
      const alts = expandToken(tok);
      let best = 0;
      for (const alt of alts) {
        const isDirect = alt === tok;
        if (title === alt || filename === alt || code === alt) {
          best = Math.max(best, isDirect ? 100 : 40);
        } else if (title.startsWith(alt) || filename.startsWith(alt)) {
          best = Math.max(best, isDirect ? 70 : 30);
        } else if (title.includes(alt) || filename.includes(alt)) {
          best = Math.max(best, isDirect ? 45 : 20);
        } else if (cat.includes(alt) || subj === alt || subjName.includes(alt)) {
          best = Math.max(best, isDirect ? 30 : 18);
        } else if (haystack.includes(alt)) {
          best = Math.max(best, isDirect ? 15 : 10);
        }
      }
      if (best === 0) return 0;
      total += best;
    }
    return total;
  }

  function sortItems(items, hasQuery, sort = state.sort) {
    if (sort === "name") {
      return [...items].sort((a, b) => collator.compare(a.title, b.title));
    }
    if (sort === "size-asc") {
      return [...items].sort((a, b) => a.sizeBytes - b.sizeBytes || collator.compare(a.title, b.title));
    }
    if (sort === "size-desc") {
      return [...items].sort((a, b) => b.sizeBytes - a.sizeBytes || collator.compare(a.title, b.title));
    }
    if (hasQuery) {
      return [...items].sort((a, b) => (b._score || 0) - (a._score || 0) || collator.compare(a.title, b.title));
    }
    return items;
  }

  function getFilteredItems(filters = state) {
    const tokens = tokenizeQuery(state.query);
    const out = [];
    for (const item of state.items) {
      if (filters.subject !== "ALL" && item.subject !== filters.subject) continue;
      if (filters.category !== "ALL" && item.category !== filters.category) continue;
      if (tokens.length > 0) {
        const s = scoreItem(item, tokens);
        if (s === 0) continue;
        out.push({ ...item, _score: s });
      } else {
        out.push(item);
      }
    }
    return sortItems(out, tokens.length > 0, filters.sort);
  }

  function appendHighlighted(parent, text, tokens) {
    if (!tokens.length) {
      parent.textContent = text;
      return;
    }
    const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const re = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(re);
    parent.textContent = "";
    for (let i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      if (i % 2 === 1) {
        const mark = document.createElement("mark");
        mark.textContent = parts[i];
        parent.appendChild(mark);
      } else {
        parent.appendChild(document.createTextNode(parts[i]));
      }
    }
  }

  function getGroupKey(item) {
    const parts = item.relPath.split("/");
    if (parts.length <= 2) return "";
    return parts.slice(1, -1).join("/");
  }

  function getGroupLabel(key, subjectId) {
    if (!key) return "";
    const parts = key.split("/");
    const last = parts[parts.length - 1];
    if (parts[0] === "Practical" && parts.length > 1) {
      return `Practical ${last}`;
    }
    if (parts[0] === "Material" && parts.length > 1) {
      const prefixRe = new RegExp(`^${subjectId}_`, "i");
      return last.replace(prefixRe, "").replace(/_/g, " ");
    }
    return last;
  }

  function buildItemRow(item, tokens, showSubject = true, folderStyle = false) {
    const li = document.createElement("li");
    li.className = folderStyle ? "item item--folder-file" : "item";

    const link = document.createElement("a");
    link.className = "item__link";
    link.href = `./${item.url}`;
    link.dataset.itemId = item.id;

    if (PREVIEW_EXTS.has(item.ext)) {
      if (item.ext === "pdf") {
        link.addEventListener("pointerdown", () => {
          loadPdfJs().catch(() => {});
        }, { passive: true });
      }
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        openViewer(item, true, link);
      });
    } else {
      link.download = item.filename;
    }

    const title = document.createElement("span");
    title.className = "item__title";
    appendHighlighted(title, item.title, tokens);
    if (folderStyle) {
      const fileType = document.createElement("span");
      fileType.className = "folder-file__type";
      fileType.textContent = item.ext.toUpperCase();
      link.append(fileType, title);
    } else {
      link.appendChild(title);
    }

    const meta = document.createElement("div");
    meta.className = "item__meta";

    if (folderStyle) {
      meta.classList.add("item__meta--folder-file");
      meta.textContent = `${formatBytes(item.sizeBytes)} ›`;
      li.append(link, meta);
      return li;
    }

    if (showSubject) {
      const subjBadge = document.createElement("span");
      subjBadge.className = "badge badge--subject";
      subjBadge.textContent = `${item.subject} · ${item.subjectCode}`;
      meta.appendChild(subjBadge);
    }

    const catBadge = document.createElement("span");
    catBadge.className = "badge";
    catBadge.textContent = item.category;
    meta.appendChild(catBadge);

    const fileMeta = document.createElement("span");
    fileMeta.className = "item__stat";
    fileMeta.textContent = `${item.ext.toUpperCase()} · ${formatBytes(item.sizeBytes)}`;
    meta.appendChild(fileMeta);

    if (item.sizeBytes >= LARGE_WARN_BYTES) {
      const warnBadge = document.createElement("span");
      warnBadge.className = "badge badge--warn";
      warnBadge.textContent = "Large PDF";
      meta.appendChild(warnBadge);
    }

    const pathEl = document.createElement("span");
    pathEl.className = "item__path";
    appendHighlighted(pathEl, item.relPath, tokens);
    meta.appendChild(pathEl);

    const chev = document.createElement("span");
    chev.className = "item__chev";
    chev.setAttribute("aria-hidden", "true");
    chev.textContent = PREVIEW_EXTS.has(item.ext) ? "›" : "↓";

    li.append(link, meta, chev);
    return li;
  }

  function renderSkeletons() {
    els.subjectGrid.setAttribute("aria-busy", "true");
    els.subjectGrid.innerHTML = "";
    for (let i = 0; i < 6; i++) {
      const sk = document.createElement("div");
      sk.className = "subject-card subject-card--skeleton";
      sk.setAttribute("aria-hidden", "true");
      sk.innerHTML = `<span class="skeleton-line skeleton-line--sm"></span><span class="skeleton-line skeleton-line--lg"></span><span class="skeleton-line skeleton-line--md"></span>`;
      els.subjectGrid.appendChild(sk);
    }
  }

  function getRecents() {
    try {
      const raw = window.localStorage.getItem(RECENTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveRecent(itemId, page = 1) {
    const list = getRecents().filter((r) => r.id !== itemId);
    list.unshift({ id: itemId, page, ts: Date.now() });
    try {
      window.localStorage.setItem(RECENTS_KEY, JSON.stringify(list.slice(0, 3)));
    } catch {}
  }

  function getSavedPage(itemId) {
    const match = getRecents().find((r) => r.id === itemId);
    return match && match.page > 1 ? match.page : 1;
  }

  function renderQuickChips() {
    if (!els.quickChips) return;
    if (els.quickChips.children.length === 0) {
      for (const chip of QUICK_CHIPS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip chip--sm";
        btn.dataset.q = chip.query;
        btn.textContent = chip.label;
        btn.addEventListener("click", () => {
          state.query = state.query.trim().toLowerCase() === chip.query ? "" : chip.query;
          els.searchInput.value = state.query;
          els.searchClear.hidden = state.query.length === 0;
          els.searchField.hidden = false;
          els.searchToggle.setAttribute("aria-expanded", "true");
          els.searchTab.setAttribute("aria-expanded", "true");
          update();
        });
        els.quickChips.appendChild(btn);
      }
    }
    const qLow = state.query.trim().toLowerCase();
    for (const btn of els.quickChips.querySelectorAll("button")) {
      btn.setAttribute("aria-pressed", String(qLow === btn.dataset.q));
    }
  }

  function renderRecents() {
    if (!els.recentSection || !els.recentList) return;
    const recents = getRecents().filter((r) => state.itemById.has(r.id));
    if (recents.length === 0) {
      els.recentSection.hidden = true;
      return;
    }
    els.recentSection.hidden = false;
    els.recentList.innerHTML = "";
    for (const rec of recents) {
      const item = state.itemById.get(rec.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "recent-card";
      const pageTxt = item.ext === "pdf" && rec.page > 1 ? ` · p.${rec.page}` : "";
      btn.innerHTML = `
        <span class="recent-card__meta">${item.subject}${pageTxt}</span>
        <span class="recent-card__title">${item.title}</span>
      `;
      btn.addEventListener("click", () => openViewer(item, true, btn));
      els.recentList.appendChild(btn);
    }
  }

  function renderHome() {
    renderRecents();
    els.subjectGrid.setAttribute("aria-busy", "false");
    els.subjectGrid.innerHTML = "";

    for (const subj of state.subjects) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "subject-card";
      const icon = SUBJECT_ICONS[subj.id] || SUBJECT_ICONS.IC;
      btn.innerHTML = `
        <span class="subject-card__icon" aria-hidden="true">${icon}</span>
        <span class="subject-card__body">
          <span class="subject-card__name">${subj.name}</span>
          <span class="subject-card__code">${subj.code}</span>
        </span>
        <span class="subject-card__count">${subj.count}</span>
        <span class="subject-card__chev" aria-hidden="true">›</span>
      `;
      btn.addEventListener("click", () => {
        state.subject = subj.id;
        state.category = "ALL";
        state.viewAll = false;
        state.expanded.clear();
        state.defaultExpandedSubject = null;
        update("subject");
      });
      els.subjectGrid.appendChild(btn);
    }

    els.browseAll.hidden = state.items.length === 0;
    els.subjectCount.textContent = `${state.subjects.length} courses`;
  }

  function renderTypeStrip(subjectId) {
    const subjItems = state.items.filter((i) => i.subject === subjectId);
    const counts = new Map();
    for (const item of subjItems) {
      counts.set(item.category, (counts.get(item.category) || 0) + 1);
    }

    const existingSubj = els.typeStrip.dataset.subject;
    if (existingSubj === subjectId && els.typeStrip.children.length > 0) {
      for (const btn of els.typeStrip.querySelectorAll("button")) {
        btn.setAttribute("aria-pressed", String(btn.dataset.cat === state.category));
      }
      return;
    }

    els.typeStrip.dataset.subject = subjectId;
    els.typeStrip.innerHTML = "";

    for (const cat of CATEGORIES) {
      if (cat !== "ALL" && !counts.has(cat)) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip chip--sm";
      btn.dataset.cat = cat;
      btn.setAttribute("aria-pressed", String(state.category === cat));
      btn.textContent = cat === "ALL" ? "All" : cat;

      const countSpan = document.createElement("span");
      countSpan.className = "chip__count";
      countSpan.textContent = String(cat === "ALL" ? subjItems.length : counts.get(cat));
      btn.appendChild(countSpan);

      btn.addEventListener("click", () => {
        state.category = cat;
        update();
      });
      els.typeStrip.appendChild(btn);
    }
  }

  function renderSubjectView(filtered) {
    const subj = state.subjects.find((s) => s.id === state.subject);
    if (!subj) return;

    els.subjectHeading.textContent = subj.name;
    els.subjectSub.textContent = `${subj.code} · ${filtered.length} of ${subj.count} items`;

    renderTypeStrip(subj.id);
    els.groupList.innerHTML = "";

    if (filtered.length === 0) {
      els.subjectState.hidden = false;
      els.subjectState.innerHTML = `<p>No materials in ${subj.id} match this type.</p>`;
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn btn--secondary";
      resetBtn.textContent = "Show all in subject";
      resetBtn.addEventListener("click", () => {
        state.category = "ALL";
        update();
      });
      els.subjectState.appendChild(resetBtn);
      return;
    }

    els.subjectState.hidden = true;

    const topLevel = [];
    const groups = new Map();
    for (const item of filtered) {
      const key = getGroupKey(item);
      if (!key) {
        topLevel.push(item);
      } else {
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(item);
      }
    }

    if (topLevel.length > 0) {
      const ul = document.createElement("ul");
      ul.className = "item-list";
      for (const item of topLevel) {
        ul.appendChild(buildItemRow(item, [], false));
      }
      els.groupList.appendChild(ul);
    }

    const sortedKeys = Array.from(groups.keys()).sort((a, b) => collator.compare(a, b));
    if (state.defaultExpandedSubject !== subj.id) {
      if (state.expanded.size === 0) {
        const firstPracticalKey = sortedKeys.find((key) => key.startsWith("Practical/"));
        if (firstPracticalKey) state.expanded.add(firstPracticalKey);
      }
      state.defaultExpandedSubject = subj.id;
    }

    const appendGroup = (key, items, parent, practical = false) => {
      const isOpen = state.expanded.has(key);

      const section = document.createElement("div");
      section.className = practical ? "folder-group folder-group--practical" : "folder-group";

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "folder-group__toggle";
      toggle.setAttribute("aria-expanded", String(isOpen));
      const listId = `folder-${subj.id}-${key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
      toggle.setAttribute("aria-controls", listId);
      let icon = null;

      if (practical) {
        icon = document.createElement("span");
        icon.className = `folder-group__icon${isOpen ? " is-open" : ""}${key.endsWith("PBL2") ? " is-project" : ""}`;
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" focusable="false"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

        const body = document.createElement("span");
        body.className = "folder-group__body";

        const label = document.createElement("span");
        label.className = "folder-group__title";
        label.textContent = getGroupLabel(key, subj.id);

        const summary = document.createElement("span");
        summary.className = "folder-group__summary";
        const description = PRACTICAL_FOLDER_DESCRIPTIONS[`${subj.id}/${key}`];
        const countLabel = `${items.length} ${items.length === 1 ? "file" : "files"}`;
        summary.textContent = description ? `${description} · ${countLabel}` : countLabel;
        body.append(label, summary);

        const rightSpan = document.createElement("span");
        rightSpan.className = "folder-group__meta";
        rightSpan.innerHTML = `<span class="folder-group__chev" aria-hidden="true">›</span>`;
        toggle.append(icon, body, rightSpan);
      } else {
        const labelSpan = document.createElement("span");
        labelSpan.className = "folder-group__label";
        labelSpan.textContent = getGroupLabel(key, subj.id);

        const rightSpan = document.createElement("span");
        rightSpan.className = "folder-group__meta";
        rightSpan.innerHTML = `<span class="folder-group__count">${items.length}</span><span class="folder-group__chev" aria-hidden="true">›</span>`;
        toggle.append(labelSpan, rightSpan);
      }

      const ul = document.createElement("ul");
      ul.className = practical ? "item-list folder-group__list folder-group__list--files" : "item-list folder-group__list";
      ul.id = listId;
      ul.hidden = !isOpen;
      for (const item of items) {
        ul.appendChild(buildItemRow(item, [], false, practical));
      }

      toggle.addEventListener("click", () => {
        const nextOpen = !state.expanded.has(key);
        if (nextOpen) state.expanded.add(key);
        else state.expanded.delete(key);
        toggle.setAttribute("aria-expanded", String(nextOpen));
        ul.hidden = !nextOpen;
        if (icon) icon.classList.toggle("is-open", nextOpen);
        syncUrlParams();
      });

      section.append(toggle, ul);
      parent.appendChild(section);
    };

    for (const key of sortedKeys.filter((groupKey) => !groupKey.startsWith("Practical/"))) {
      appendGroup(key, groups.get(key), els.groupList);
    }

    const practicalKeys = sortedKeys.filter((key) => key.startsWith("Practical/"));
    if (practicalKeys.length > 0) {
      const practicalSection = document.createElement("section");
      practicalSection.className = "folder-section";
      practicalSection.setAttribute("aria-labelledby", `practical-folders-${subj.id}`);

      const header = document.createElement("div");
      header.className = "folder-section__header";

      const heading = document.createElement("h3");
      heading.className = "folder-section__heading";
      heading.id = `practical-folders-${subj.id}`;
      heading.textContent = "Practical Folders";

      const languageLabel = document.createElement("span");
      languageLabel.className = "folder-section__languages";
      const languages = [];
      for (const key of practicalKeys) {
        for (const item of groups.get(key)) {
          const language = SOURCE_LANGUAGES[item.ext];
          if (language && !languages.includes(language)) languages.push(language);
        }
      }
      languageLabel.textContent = languages.join(" / ") || "Files";
      header.append(heading, languageLabel);

      const practicalList = document.createElement("div");
      practicalList.className = "folder-section__groups";
      practicalSection.append(header, practicalList);

      for (const key of practicalKeys) {
        appendGroup(key, groups.get(key), practicalList, true);
      }
      els.groupList.appendChild(practicalSection);
    }
  }

  function renderResultsView(filtered) {
    const tokens = tokenizeQuery(state.query);
    if (state.query.trim()) {
      els.resultsHeading.textContent = "Search results";
      els.resultsSub.textContent = `Matching “${state.query.trim()}”`;
    } else if (state.category !== "ALL" || state.subject !== "ALL") {
      els.resultsHeading.textContent = "Filtered materials";
      const parts = [];
      if (state.subject !== "ALL") parts.push(state.subject);
      if (state.category !== "ALL") parts.push(state.category);
      els.resultsSub.textContent = parts.join(" · ");
    } else {
      els.resultsHeading.textContent = "All materials";
      els.resultsSub.textContent = `${filtered.length} files across ${state.subjects.length} subjects`;
    }

    els.resultsList.innerHTML = "";
    if (filtered.length === 0) {
      els.listState.hidden = false;
      els.listState.innerHTML = `<p>No exact match${state.query.trim() ? ` for “${state.query.trim()}”` : ""}. Try a quick search or reset:</p>`;
      const sugWrap = document.createElement("div");
      sugWrap.className = "state-box__actions";
      for (const sug of SUGGESTED_QUERIES) {
        const sBtn = document.createElement("button");
        sBtn.type = "button";
        sBtn.className = "chip chip--sm";
        sBtn.textContent = sug.label;
        sBtn.addEventListener("click", () => {
          state.subject = "ALL";
          state.category = "ALL";
          state.query = sug.query;
          els.searchInput.value = sug.query;
          els.searchClear.hidden = false;
          update();
        });
        sugWrap.appendChild(sBtn);
      }
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn btn--secondary";
      resetBtn.textContent = "Reset filters";
      resetBtn.addEventListener("click", () => resetAll(true));
      sugWrap.appendChild(resetBtn);
      els.listState.appendChild(sugWrap);
      return;
    }

    els.listState.hidden = true;
    const frag = document.createDocumentFragment();
    for (const item of filtered) {
      frag.appendChild(buildItemRow(item, tokens, true));
    }
    els.resultsList.appendChild(frag);
  }

  function updateFilterSummaries(filters) {
    const subject = state.subjects.find((entry) => entry.id === filters.subject);
    const sort = SORTS.find((entry) => entry.id === filters.sort);
    document.getElementById("filter-subject-summary").textContent = subject ? subject.id : "All subjects";
    document.getElementById("filter-categories-summary").textContent =
      filters.category === "ALL" ? "All types" : filters.category;
    document.getElementById("filter-sorts-summary").textContent = sort ? sort.label : "Default order";
  }

  function updateFilterControls(filteredCount) {
    let activeCount = 0;
    if (state.subject !== "ALL") activeCount++;
    if (state.category !== "ALL") activeCount++;
    if (state.sort !== "default") activeCount++;

    els.filtersBadge.textContent = String(activeCount);
    els.filtersBadge.hidden = activeCount === 0;

    if (els.filtersDialog.open || state.filtersBuilt) {
      const filters = state.filterDraft || state;
      for (const btn of els.filterSubjects.querySelectorAll("button")) {
        btn.setAttribute("aria-pressed", String(btn.dataset.val === filters.subject));
      }
      for (const btn of els.filterCategories.querySelectorAll("button")) {
        btn.setAttribute("aria-pressed", String(btn.dataset.val === filters.category));
      }
      for (const btn of els.filterSorts.querySelectorAll("button")) {
        btn.setAttribute("aria-pressed", String(btn.dataset.val === filters.sort));
      }
      updateFilterSummaries(filters);

      const draftChanged =
        state.filterDraft &&
        (filters.subject !== state.subject ||
          filters.category !== state.category ||
          filters.sort !== state.sort ||
          filters.viewAll !== state.viewAll);
      const count = state.filterDraft ? getFilteredItems(filters).length : filteredCount;
      els.filtersApply.textContent = draftChanged
        ? `Show ${count} ${count === 1 ? "result" : "results"}`
        : "Done";
    }
  }

  function buildFiltersSheet() {
    if (state.filtersBuilt) return;
    state.filtersBuilt = true;

    const addOption = (container, val, label, key) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip chip--sm";
      btn.dataset.val = val;
      btn.setAttribute("aria-pressed", "false");
      btn.textContent = label;
      btn.addEventListener("click", () => {
        if (!state.filterDraft) return;
        if (key === "subject") {
          state.filterDraft.subject = val;
          state.filterDraft.viewAll = val === "ALL";
        } else {
          state.filterDraft[key] = val;
        }
        updateFilterControls(getFilteredItems(state.filterDraft).length);
      });
      container.appendChild(btn);
    };

    addOption(els.filterSubjects, "ALL", "All subjects", "subject");
    for (const s of state.subjects) {
      addOption(els.filterSubjects, s.id, s.id, "subject");
    }

    for (const cat of CATEGORIES) {
      addOption(els.filterCategories, cat, cat === "ALL" ? "All types" : cat, "category");
    }

    for (const s of SORTS) {
      addOption(els.filterSorts, s.id, s.label, "sort");
    }
  }

  function loadPdfJs() {
    if (!pdfjsPromise) {
      pdfjsPromise = import(PDFJS_URL).then((lib) => {
        lib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
        if (!sharedPdfWorker && lib.PDFWorker) {
          sharedPdfWorker = new lib.PDFWorker({ name: "gec-pdf-worker" });
        }
        return lib;
      });
    }
    return pdfjsPromise;
  }

  function warmPdfRuntime() {
    const run = () => {
      loadPdfJs().catch(() => {});
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(run, { timeout: 2500 });
    } else {
      window.setTimeout(run, 1200);
    }
  }

  function cleanupPdfSession() {
    if (!pdfSession) return;
    pdfSession.aborted = true;
    if (pdfSession.observer) {
      pdfSession.observer.disconnect();
    }
    for (const task of pdfSession.renderTasks.values()) {
      try {
        task.cancel();
      } catch {}
    }
    pdfSession.renderTasks.clear();
    if (pdfSession.loadingTask) {
      try {
        pdfSession.loadingTask.destroy();
      } catch {}
    }
    if (pdfSession.pdfDoc) {
      try {
        pdfSession.pdfDoc.destroy();
      } catch {}
    }
    for (const canvas of els.viewerBody.querySelectorAll("canvas")) {
      canvas.width = 0;
      canvas.height = 0;
    }
    pdfSession = null;
  }

  function renderPdfFallback(item, reason = "") {
    els.viewerBody.innerHTML = "";
    const fileUrl = `./${item.url}`;
    if (desktopMQ.matches) {
      const frame = document.createElement("iframe");
      frame.className = "viewer__frame";
      frame.title = item.title;
      frame.src = fileUrl;
      els.viewerBody.appendChild(frame);
    } else {
      const card = document.createElement("div");
      card.className = "viewer__mobile-card";
      card.innerHTML = `
        <p class="viewer__mobile-badge">${item.subject} · ${item.category} · ${formatBytes(item.sizeBytes)}</p>
        <p class="viewer__mobile-title">${item.filename}</p>
        <p class="viewer__mobile-hint">${reason ? `${reason} ` : ""}Tap <strong>Open PDF</strong> below to read, or <strong>Download</strong> to save offline.</p>
      `;
      els.viewerBody.appendChild(card);
    }
  }

  async function renderPdfBody(item) {
    cleanupPdfSession();
    els.viewerBody.innerHTML = "";

    const reqId = ++viewerRequestId;
    const fileUrl = `./${item.url}`;

    const shell = document.createElement("div");
    shell.className = "pdf-viewer";

    const toolbar = document.createElement("div");
    toolbar.className = "pdf-toolbar";
    toolbar.innerHTML = `
      <div class="pdf-toolbar__group">
        <button type="button" class="btn btn--secondary btn--sm" data-pdf="prev" aria-label="Previous page" disabled>‹</button>
        <button type="button" class="btn btn--ghost btn--sm pdf-toolbar__page-btn" data-pdf="page-label" aria-label="Jump to page" disabled>Loading…</button>
        <input type="number" class="pdf-page-jump" data-pdf="page-input" min="1" aria-label="Page number" hidden />
        <button type="button" class="btn btn--secondary btn--sm" data-pdf="next" aria-label="Next page" disabled>›</button>
      </div>
      <div class="pdf-toolbar__group">
        <button type="button" class="btn btn--secondary btn--sm" data-pdf="zoom-out" aria-label="Zoom out" disabled>−</button>
        <button type="button" class="btn btn--ghost btn--sm" data-pdf="zoom-fit" disabled>Fit</button>
        <button type="button" class="btn btn--secondary btn--sm" data-pdf="zoom-in" aria-label="Zoom in" disabled>+</button>
      </div>
    `;

    const progress = document.createElement("div");
    progress.className = "pdf-progress";
    progress.innerHTML = `<div class="pdf-progress__bar" data-pdf="progress-bar"></div>`;

    const ledger = document.createElement("div");
    ledger.className = "pdf-ledger";
    ledger.innerHTML = `
      <span data-step="engine">1. Warming PDF engine…</span>
      <span data-step="stream">2. Streaming range chunks…</span>
      <span data-step="render">3. Waiting for Page 1…</span>
    `;

    const pagesEl = document.createElement("div");
    pagesEl.className = "pdf-pages";

    shell.append(toolbar, progress, ledger, pagesEl);
    els.viewerBody.appendChild(shell);

    const prevBtn = toolbar.querySelector('[data-pdf="prev"]');
    const nextBtn = toolbar.querySelector('[data-pdf="next"]');
    const pageLabel = toolbar.querySelector('[data-pdf="page-label"]');
    const pageInput = toolbar.querySelector('[data-pdf="page-input"]');
    const zoomOutBtn = toolbar.querySelector('[data-pdf="zoom-out"]');
    const zoomFitBtn = toolbar.querySelector('[data-pdf="zoom-fit"]');
    const zoomInBtn = toolbar.querySelector('[data-pdf="zoom-in"]');
    const progressBar = progress.querySelector('[data-pdf="progress-bar"]');
    const stepEngine = ledger.querySelector('[data-step="engine"]');
    const stepStream = ledger.querySelector('[data-step="stream"]');
    const stepRender = ledger.querySelector('[data-step="render"]');

    const session = {
      aborted: false,
      loadingTask: null,
      pdfDoc: null,
      observer: null,
      renderTasks: new Map(),
      currentPage: 1,
      zoomMultiplier: 1,
    };
    pdfSession = session;

    try {
      const pdfjsLib = await loadPdfJs();
      if (session.aborted || reqId !== viewerRequestId) return;
      stepEngine.textContent = "1. ✓ PDF engine ready";

      const loadingTask = pdfjsLib.getDocument({
        url: fileUrl,
        length: item.sizeBytes,
        rangeChunkSize: 131072,
        disableAutoFetch: true,
        disableStream: false,
        worker: sharedPdfWorker || undefined,
      });
      session.loadingTask = loadingTask;

      loadingTask.onProgress = ({ loaded, total }) => {
        if (session.aborted || reqId !== viewerRequestId) return;
        if (total > 0) {
          const pct = Math.min(100, Math.round((loaded / total) * 100));
          progressBar.style.width = `${pct}%`;
          pageLabel.textContent = `${pct}%`;
          stepStream.textContent = `2. Streaming ${formatBytes(loaded)} / ${formatBytes(total)}`;
        } else {
          pageLabel.textContent = formatBytes(loaded);
          stepStream.textContent = `2. Streaming ${formatBytes(loaded)}…`;
        }
      };

      const pdfDoc = await loadingTask.promise;
      if (session.aborted || reqId !== viewerRequestId) {
        pdfDoc.destroy();
        return;
      }
      session.pdfDoc = pdfDoc;
      progress.hidden = true;
      stepStream.textContent = `2. ✓ Range stream ready (${pdfDoc.numPages} pages)`;
      stepRender.textContent = "3. Rendering Page 1…";
      pageInput.max = String(pdfDoc.numPages);

      const page1 = await pdfDoc.getPage(1);
      if (session.aborted || reqId !== viewerRequestId) return;
      const baseVp = page1.getViewport({ scale: 1 });

      const getScale = () => {
        const avail = Math.max(240, pagesEl.clientWidth - 24);
        return (avail / baseVp.width) * session.zoomMultiplier;
      };

      const pageEls = [];
      const setPageSizes = () => {
        const scale = getScale();
        const w = Math.floor(baseVp.width * scale);
        const h = Math.floor(baseVp.height * scale);
        for (const pEl of pageEls) {
          pEl.style.width = `${w}px`;
          pEl.style.height = `${h}px`;
        }
      };

      for (let num = 1; num <= pdfDoc.numPages; num++) {
        const pageWrap = document.createElement("div");
        pageWrap.className = "pdf-page";
        pageWrap.dataset.page = String(num);
        pageWrap.dataset.rendered = "0";
        const tag = document.createElement("span");
        tag.className = "pdf-page__num";
        tag.textContent = `Page ${num}`;
        pageWrap.appendChild(tag);
        pageEls.push(pageWrap);
      }
      setPageSizes();
      const pagesFrag = document.createDocumentFragment();
      for (const pEl of pageEls) pagesFrag.appendChild(pEl);
      pagesEl.appendChild(pagesFrag);

      const updateNavState = () => {
        pageLabel.textContent = `${session.currentPage} / ${pdfDoc.numPages}`;
        pageLabel.disabled = false;
        prevBtn.disabled = session.currentPage <= 1;
        nextBtn.disabled = session.currentPage >= pdfDoc.numPages;
        zoomOutBtn.disabled = session.zoomMultiplier <= 0.6;
        zoomInBtn.disabled = session.zoomMultiplier >= 2.25;
        zoomFitBtn.disabled = false;
        zoomFitBtn.textContent = session.zoomMultiplier === 1 ? "Fit" : `${Math.round(session.zoomMultiplier * 100)}%`;
        saveRecent(item.id, session.currentPage);
      };

      const renderPage = async (pageNum) => {
        const pageWrap = pageEls[pageNum - 1];
        if (!pageWrap || pageWrap.dataset.rendered === "1" || session.aborted) return;
        pageWrap.dataset.rendered = "1";

        try {
          const page = await pdfDoc.getPage(pageNum);
          if (session.aborted || pageWrap.dataset.rendered !== "1") return;

          const scale = getScale();
          const viewport = page.getViewport({ scale });
          const dpr = Math.min(window.devicePixelRatio || 1, 2);

          let canvas = pageWrap.querySelector("canvas");
          if (!canvas) {
            canvas = document.createElement("canvas");
            canvas.className = "pdf-canvas";
            pageWrap.appendChild(canvas);
          }
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;
          pageWrap.style.width = `${Math.floor(viewport.width)}px`;
          pageWrap.style.height = `${Math.floor(viewport.height)}px`;

          const ctx = canvas.getContext("2d");
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const prevTask = session.renderTasks.get(pageNum);
          if (prevTask) {
            try {
              prevTask.cancel();
            } catch {}
          }

          const renderTask = page.render({ canvasContext: ctx, viewport });
          session.renderTasks.set(pageNum, renderTask);
          await renderTask.promise;
          session.renderTasks.delete(pageNum);
          pageWrap.classList.add("is-ready");
          ledger.hidden = true;
        } catch (err) {
          if (err?.name !== "RenderingCancelledException") {
            pageWrap.dataset.rendered = "0";
          }
        }
      };

      const recycleFarPages = (centerPage) => {
        if (pdfDoc.numPages <= 12) return;
        for (let i = 0; i < pageEls.length; i++) {
          const num = i + 1;
          if (Math.abs(num - centerPage) <= 6) continue;
          const pEl = pageEls[i];
          if (pEl.dataset.rendered === "1") {
            pEl.dataset.rendered = "0";
            pEl.classList.remove("is-ready");
            const c = pEl.querySelector("canvas");
            if (c) {
              c.width = 0;
              c.height = 0;
              c.remove();
            }
          }
        }
      };

      const visibleSet = new Set();
      const observer = new IntersectionObserver(
        (entries) => {
          if (session.aborted) return;
          for (const entry of entries) {
            const num = Number(entry.target.dataset.page);
            if (entry.isIntersecting) {
              visibleSet.add(num);
              renderPage(num);
            } else {
              visibleSet.delete(num);
            }
          }
          if (visibleSet.size > 0) {
            const rootRect = pagesEl.getBoundingClientRect();
            let currentPage = 0;
            let maxVisibleHeight = 0;
            for (const pageNum of visibleSet) {
              const rect = pageEls[pageNum - 1].getBoundingClientRect();
              const visibleHeight = Math.max(
                0,
                Math.min(rect.bottom, rootRect.bottom) - Math.max(rect.top, rootRect.top)
              );
              if (visibleHeight > maxVisibleHeight) {
                currentPage = pageNum;
                maxVisibleHeight = visibleHeight;
              }
            }
            if (currentPage > 0) {
              session.currentPage = currentPage;
              updateNavState();
              recycleFarPages(currentPage);
            }
          }
        },
        { root: pagesEl, rootMargin: "350px 0px", threshold: 0.05 }
      );
      session.observer = observer;
      for (const pEl of pageEls) observer.observe(pEl);

      const jumpToPage = (num) => {
        const clamped = Math.max(1, Math.min(pdfDoc.numPages, num));
        session.currentPage = clamped;
        updateNavState();
        pageEls[clamped - 1]?.scrollIntoView({ block: "start" });
      };

      const applyZoom = (nextZoom) => {
        session.zoomMultiplier = Math.max(0.6, Math.min(2.25, nextZoom));
        for (const task of session.renderTasks.values()) {
          try {
            task.cancel();
          } catch {}
        }
        session.renderTasks.clear();
        for (const pEl of pageEls) {
          pEl.dataset.rendered = "0";
          pEl.classList.remove("is-ready");
          const c = pEl.querySelector("canvas");
          if (c) {
            c.width = 0;
            c.height = 0;
          }
        }
        setPageSizes();
        updateNavState();
        for (const num of visibleSet) {
          renderPage(num);
        }
      };

      prevBtn.addEventListener("click", () => jumpToPage(session.currentPage - 1));
      nextBtn.addEventListener("click", () => jumpToPage(session.currentPage + 1));
      pageLabel.addEventListener("click", () => {
        pageLabel.hidden = true;
        pageInput.hidden = false;
        pageInput.value = String(session.currentPage);
        pageInput.focus();
        pageInput.select();
      });
      const commitJump = () => {
        const val = Number.parseInt(pageInput.value, 10);
        pageInput.hidden = true;
        pageLabel.hidden = false;
        if (!Number.isNaN(val)) jumpToPage(val);
      };
      pageInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitJump();
        } else if (e.key === "Escape") {
          e.stopPropagation();
          pageInput.hidden = true;
          pageLabel.hidden = false;
          pageLabel.focus();
        }
      });
      pageInput.addEventListener("blur", commitJump);

      zoomOutBtn.addEventListener("click", () => applyZoom(session.zoomMultiplier - 0.25));
      zoomFitBtn.addEventListener("click", () => applyZoom(1));
      zoomInBtn.addEventListener("click", () => applyZoom(session.zoomMultiplier + 0.25));

      const startPage = getSavedPage(item.id);
      if (startPage > 1 && startPage <= pdfDoc.numPages) {
        jumpToPage(startPage);
      } else {
        updateNavState();
        renderPage(1);
        if (pdfDoc.numPages > 1) renderPage(2);
      }
    } catch (err) {
      if (session.aborted || reqId !== viewerRequestId) return;
      cleanupPdfSession();
      renderPdfFallback(item, "Preview interrupted. Tap Retry or Open PDF.");
      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn btn--primary pdf-retry-btn";
      retryBtn.textContent = "Retry in-app";
      retryBtn.addEventListener("click", () => renderPdfBody(item));
      els.viewerBody.appendChild(retryBtn);
    }
  }

  function loadHljs() {
    if (!hljsPromise) {
      hljsPromise = Promise.all([
        import(`${HLJS_BASE}/core.min.js`),
        import(`${HLJS_BASE}/languages/c.min.js`),
        import(`${HLJS_BASE}/languages/sql.min.js`),
        import(`${HLJS_BASE}/languages/python.min.js`),
        import(`${HLJS_BASE}/languages/makefile.min.js`),
        import(`${HLJS_BASE}/languages/bash.min.js`),
        import(`${HLJS_BASE}/languages/markdown.min.js`),
      ])
        .then(([core, c, sql, py, mk, sh, md]) => {
          const hljs = core.default;
          hljs.registerLanguage("c", c.default);
          hljs.registerLanguage("sql", sql.default);
          hljs.registerLanguage("python", py.default);
          hljs.registerLanguage("makefile", mk.default);
          hljs.registerLanguage("bash", sh.default);
          hljs.registerLanguage("markdown", md.default);
          return hljs;
        })
        .catch((err) => {
          hljsPromise = null;
          throw err;
        });
    }
    return hljsPromise;
  }

  function loadMarkdownLibs() {
    if (!mdLibsPromise) {
      mdLibsPromise = Promise.all([import(MARKED_URL), import(DOMPURIFY_URL)])
        .then(([m, d]) => ({
          marked: m.marked,
          DOMPurify: d.default,
        }))
        .catch((err) => {
          mdLibsPromise = null;
          throw err;
        });
    }
    return mdLibsPromise;
  }

  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function splitHighlightedLines(html) {
    const rawLines = html.split(/\r?\n/);
    const openTags = [];
    return rawLines.map((line) => {
      const prefix = openTags.join("");
      const tagRe = /<\/?span\b[^>]*>/g;
      let match;
      while ((match = tagRe.exec(line)) !== null) {
        if (match[0].startsWith("</")) openTags.pop();
        else openTags.push(match[0]);
      }
      const suffix = "</span>".repeat(openTags.length);
      return prefix + line + suffix;
    });
  }

  async function renderCodeViewer(item, text, container = els.viewerBody, showHeader = true, shouldAbort = null) {
    const langKey = HLJS_LANG_MAP[item.ext] || (item.filename.toLowerCase() === "makefile" ? "makefile" : null);
    const linesCount = text.split(/\r?\n/).length;

    let highlightedHtml = null;
    if (langKey) {
      try {
        const hljs = await loadHljs();
        if (shouldAbort && shouldAbort()) return;
        highlightedHtml = hljs.highlight(text, { language: langKey, ignoreIllegals: true }).value;
      } catch {
        if (shouldAbort && shouldAbort()) return;
        container.innerHTML = "";
        const fallback = document.createElement("pre");
        fallback.className = "viewer__code";
        fallback.textContent = text;
        container.appendChild(fallback);
        return;
      }
    }
    if (shouldAbort && shouldAbort()) return;
    if (highlightedHtml === null) highlightedHtml = escapeHtml(text);
    const displayLang = escapeHtml((langKey || item.ext).toUpperCase());

    container.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "code-viewer";

    if (showHeader) {
      const bar = document.createElement("div");
      bar.className = "code-bar";
      bar.innerHTML = `
        <div class="code-bar__meta">
          <span class="code-bar__lang">${displayLang}</span>
          <span class="code-bar__count">${linesCount} ${linesCount === 1 ? "line" : "lines"}</span>
        </div>
        <button type="button" class="btn btn--ghost btn--sm" data-code="wrap" aria-pressed="false">Wrap</button>
      `;
      const wrapBtn = bar.querySelector('[data-code="wrap"]');
      wrapBtn.addEventListener("click", () => {
        const next = wrap.classList.toggle("is-wrapped");
        wrapBtn.setAttribute("aria-pressed", String(next));
        wrapBtn.textContent = next ? "No wrap" : "Wrap";
      });
      wrap.appendChild(bar);
    }

    const codeScroll = document.createElement("div");
    codeScroll.className = "code-lines";
    wrap.appendChild(codeScroll);
    container.appendChild(wrap);

    const lines = splitHighlightedLines(highlightedHtml);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < lines.length; i++) {
      const row = document.createElement("div");
      row.className = "code-line";

      const num = document.createElement("span");
      num.className = "code-line__num";
      num.setAttribute("aria-hidden", "true");
      num.textContent = String(i + 1);

      const code = document.createElement("span");
      code.className = "code-line__text hljs";
      code.innerHTML = lines[i] || " ";

      row.append(num, code);
      frag.appendChild(row);
    }
    codeScroll.appendChild(frag);
  }

  async function renderMarkdownViewer(item, text, shouldAbort = null) {
    els.viewerBody.innerHTML = "";
    const linesCount = text.split(/\r?\n/).length;
    let viewToken = 0;

    const shell = document.createElement("div");
    shell.className = "code-viewer";

    const bar = document.createElement("div");
    bar.className = "code-bar";
    bar.innerHTML = `
      <span class="code-bar__meta">MARKDOWN · ${linesCount} ${linesCount === 1 ? "line" : "lines"}</span>
      <div class="seg-toggle" role="group" aria-label="Markdown view mode">
        <button type="button" class="btn btn--ghost btn--sm" data-md="preview" aria-pressed="true">Preview</button>
        <button type="button" class="btn btn--ghost btn--sm" data-md="raw" aria-pressed="false">Raw</button>
      </div>
    `;

    const content = document.createElement("div");
    content.className = "md-container";

    shell.append(bar, content);
    els.viewerBody.appendChild(shell);

    const previewBtn = bar.querySelector('[data-md="preview"]');
    const rawBtn = bar.querySelector('[data-md="raw"]');
    const isStale = (token) => token !== viewToken || (shouldAbort ? shouldAbort() : false);

    const showPreview = async () => {
      const token = ++viewToken;
      previewBtn.setAttribute("aria-pressed", "true");
      rawBtn.setAttribute("aria-pressed", "false");
      content.innerHTML = "";
      try {
        const { marked, DOMPurify } = await loadMarkdownLibs();
        if (isStale(token)) return;
        const rawHtml = marked.parse(text, { gfm: true, breaks: false });
        const cleanHtml = DOMPurify.sanitize(rawHtml);

        const article = document.createElement("article");
        article.className = "md-body";
        article.innerHTML = cleanHtml;

        for (const table of article.querySelectorAll("table")) {
          const wrapDiv = document.createElement("div");
          wrapDiv.className = "md-table-wrap";
          table.parentNode.insertBefore(wrapDiv, table);
          wrapDiv.appendChild(table);
        }

        const codeBlocks = article.querySelectorAll("pre code");
        if (codeBlocks.length > 0) {
          try {
            const hljs = await loadHljs();
            if (isStale(token)) return;
            for (const block of codeBlocks) {
              const langMatch = block.className.match(/\blanguage-([\w-]+)\b/);
              const lang = langMatch ? langMatch[1].toLowerCase() : null;
              if (lang && !hljs.getLanguage(lang)) continue;
              try {
                hljs.highlightElement(block);
              } catch {}
            }
          } catch {}
        }

        if (isStale(token)) return;
        content.innerHTML = "";
        content.appendChild(article);
      } catch {
        if (isStale(token)) return;
        const pre = document.createElement("pre");
        pre.className = "viewer__code";
        pre.textContent = text;
        content.innerHTML = "";
        content.appendChild(pre);
      }
    };

    const showRaw = () => {
      const token = ++viewToken;
      previewBtn.setAttribute("aria-pressed", "false");
      rawBtn.setAttribute("aria-pressed", "true");
      renderCodeViewer(item, text, content, false, () => isStale(token));
    };

    previewBtn.addEventListener("click", showPreview);
    rawBtn.addEventListener("click", showRaw);
    await showPreview();
  }

  async function openViewer(item, pushHistory = true, triggerEl = null) {
    state.lastFocused = triggerEl || document.activeElement;
    state.lastFocusedId = item.id;
    state.activeFile = item.id;

    if (pushHistory) {
      state.viewerPushed = true;
      window.history.pushState({ viewer: item.id }, "", buildUrl(true));
    } else {
      state.viewerPushed = false;
      syncUrlParams();
    }

    document.documentElement.classList.add("is-viewer-open");

    els.viewerMeta.textContent = `${item.subject} (${item.subjectCode}) · ${item.category} · ${formatBytes(item.sizeBytes)}`;
    els.viewerTitle.textContent = item.title;

    const fileUrl = `./${item.url}`;
    const isCode = CODE_EXTS.has(item.ext);
    els.viewerCopy.hidden = !isCode;
    els.viewerOpen.href = fileUrl;
    els.viewerOpen.textContent = item.ext === "pdf" ? "Open PDF" : "Open raw";
    els.viewerDownload.href = fileUrl;
    els.viewerDownload.download = item.filename;
    els.viewerDownload.onclick = (e) => {
      if (item.sizeBytes >= DOWNLOAD_GUARD_BYTES && els.confirmDialog) {
        e.preventDefault();
        els.confirmMessage.textContent = `Download ${item.filename} (${formatBytes(item.sizeBytes)})? Reading in-app only loads pages you view.`;
        els.confirmProceed.href = fileUrl;
        els.confirmProceed.download = item.filename;
        els.confirmProceed.textContent = `Download ${formatBytes(item.sizeBytes)}`;
        els.confirmDialog.showModal();
      }
    };
    els.viewerShare.onclick = () => shareUrl(buildFileLink(item), item.title, els.viewerShare);
    saveRecent(item.id, getSavedPage(item.id));

    els.viewerBody.innerHTML = "";
    els.viewerBody.dataset.activeExt = item.ext;

    if (item.ext === "pdf") {
      renderPdfBody(item);
    } else {
      const reqId = ++viewerRequestId;
      let rawText = "";
      const pre = document.createElement("pre");
      pre.className = "viewer__code";
      pre.textContent = "Loading file…";
      els.viewerBody.appendChild(pre);
      els.viewerCopy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(rawText || pre.textContent);
          flashButtonState(els.viewerCopy, "success", "Copied");
        } catch {
          flashButtonState(els.viewerCopy, "error", "Failed");
        }
      };
      try {
        const res = await fetch(fileUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (reqId !== viewerRequestId) return;
        rawText = text;
        if (item.ext === "md") {
          await renderMarkdownViewer(item, text, () => reqId !== viewerRequestId);
        } else {
          await renderCodeViewer(item, text, els.viewerBody, true, () => reqId !== viewerRequestId);
        }
      } catch (err) {
        if (reqId === viewerRequestId) {
          pre.textContent = `Could not load preview (${err.message}). Use Download below.`;
        }
      }
    }

    if (!els.viewerDialog.open) {
      els.viewerDialog.showModal();
    }
  }

  function finishCloseViewer() {
    const closedFile = state.lastFocusedId || state.activeFile;
    viewerRequestId++;
    cleanupPdfSession();
    if (els.viewerDialog.open) {
      els.viewerDialog.close();
    }
    els.viewerBody.innerHTML = "";
    delete els.viewerBody.dataset.activeExt;
    document.documentElement.classList.remove("is-viewer-open");
    state.activeFile = null;
    state.viewerPushed = false;

    const toFocus = state.lastFocused;
    state.lastFocused = null;
    state.lastFocusedId = null;
    window.requestAnimationFrame(() => {
      if (toFocus && typeof toFocus.focus === "function" && toFocus.isConnected) {
        toFocus.focus();
      } else if (closedFile) {
        const match = document.querySelector(`a.item__link[data-item-id="${CSS.escape(closedFile)}"]`);
        if (match) match.focus();
      }
    });
  }

  function requestCloseViewer() {
    if (state.viewerPushed) {
      window.history.back();
    } else {
      finishCloseViewer();
      syncUrlParams();
    }
  }

  function buildFileLink(item) {
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("subject", item.subject);
    url.searchParams.set("file", item.id);
    return url.toString();
  }

  async function shareUrl(url, title, btn) {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      } else {
        throw new Error("Unavailable");
      }
      flashButtonState(btn, "success", "Copied");
    } catch (err) {
      if (err && err.name !== "AbortError") {
        flashButtonState(btn, "error", "Failed");
      }
    }
  }

  function flashButtonState(btn, stateName, tempLabel) {
    if (!btn) return;
    const orig = btn.textContent;
    btn.dataset.state = stateName;
    btn.textContent = tempLabel;
    window.setTimeout(() => {
      delete btn.dataset.state;
      btn.textContent = orig;
    }, 1500);
  }

  function resetAll(withUndo = false) {
    if (withUndo) {
      lastResetSnapshot = {
        subject: state.subject,
        category: state.category,
        sort: state.sort,
        query: state.query,
        viewAll: state.viewAll,
        expanded: new Set(state.expanded),
      };
    }
    state.subject = "ALL";
    state.category = "ALL";
    state.sort = "default";
    state.query = "";
    state.viewAll = false;
    state.expanded.clear();
    state.defaultExpandedSubject = null;
    els.searchInput.value = "";
    els.searchClear.hidden = true;
    update();

    if (withUndo && els.undoToast) {
      els.undoToast.hidden = false;
      window.clearTimeout(undoTimer);
      undoTimer = window.setTimeout(() => {
        els.undoToast.hidden = true;
        lastResetSnapshot = null;
      }, 4500);
    }
  }

  function update(focusView = null) {
    syncUrlParams();
    renderQuickChips();

    const view = getActiveView();
    const filtered = view === "home" ? state.items : getFilteredItems();

    els.homeView.hidden = view !== "home";
    els.subjectView.hidden = view !== "subject";
    els.resultsView.hidden = view !== "results";
    if (view !== "results") {
      els.listState.hidden = true;
    }

    if (view === "home") {
      els.resultCount.textContent = `${state.subjects.length} subjects · ${state.items.length} materials`;
      renderHome();
      if (focusView === "home") els.homeHeading.focus();
    } else if (view === "subject") {
      els.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "items"} in ${state.subject}`;
      renderSubjectView(filtered);
      if (focusView === "subject") els.subjectHeading.focus();
    } else {
      els.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "result" : "results"}`;
      renderResultsView(filtered);
      if (focusView === "results") els.resultsHeading.focus();
    }

    const activeTab = view === "home" ? els.homeTab : state.query ? els.searchTab : els.subjectsTab;
    for (const tab of [els.homeTab, els.subjectsTab, els.searchTab]) {
      const active = tab === activeTab;
      tab.classList.toggle("is-active", active);
      if (active) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    }

    updateFilterControls(filtered.length);
  }

  function bindEvents() {
    if (els.themeToggle) {
      const saved = window.localStorage.getItem("gec-theme");
      if (saved === "light") document.documentElement.dataset.theme = "light";
      const updateThemeIcon = () => {
        const isLight = document.documentElement.dataset.theme === "light";
        els.themeIconMoon.hidden = isLight;
        els.themeIconSun.hidden = !isLight;
      };
      updateThemeIcon();
      els.themeToggle.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
        if (next === "light") {
          document.documentElement.dataset.theme = "light";
        } else {
          delete document.documentElement.dataset.theme;
        }
        window.localStorage.setItem("gec-theme", next);
        updateThemeIcon();
      });
    }

    const setSearchOpen = (open) => {
      els.searchField.hidden = !open;
      els.searchToggle.setAttribute("aria-expanded", String(open));
      els.searchToggle.setAttribute("aria-label", open ? "Close search" : "Open search");
      els.searchTab.setAttribute("aria-expanded", String(open));
      if (open) els.searchInput.focus();
    };
    const toggleSearch = () => {
      if (!els.searchField.hidden && state.query.trim()) {
        els.searchInput.focus();
        return;
      }
      setSearchOpen(els.searchField.hidden);
    };
    els.searchToggle.addEventListener("click", toggleSearch);
    els.searchTab.addEventListener("click", toggleSearch);

    const showHome = (focusSubjects = false) => {
      state.subject = "ALL";
      state.category = "ALL";
      state.sort = "default";
      state.query = "";
      state.viewAll = false;
      state.expanded.clear();
      state.defaultExpandedSubject = null;
      window.clearTimeout(searchTimer);
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      setSearchOpen(false);
      update(focusSubjects ? "home" : null);
      if (focusSubjects) {
        els.homeHeading.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };
    els.homeTab.addEventListener("click", () => showHome());
    els.subjectsTab.addEventListener("click", () => showHome(true));

    els.searchInput.addEventListener("input", () => {
      state.query = els.searchInput.value;
      els.searchClear.hidden = state.query.length === 0;
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        update();
      }, 120);
    });

    els.searchClear.addEventListener("click", () => {
      window.clearTimeout(searchTimer);
      state.query = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      update();
      els.searchInput.focus();
    });

    els.browseAll.addEventListener("click", () => {
      state.viewAll = true;
      update("results");
    });

    els.subjectBack.addEventListener("click", () => {
      state.subject = "ALL";
      state.category = "ALL";
      state.expanded.clear();
      state.defaultExpandedSubject = null;
      update("home");
    });

    els.shareView.addEventListener("click", () => {
      shareUrl(window.location.href, "GEC Sem-3 Study Archive", els.shareView);
    });

    els.filtersOpen.addEventListener("click", () => {
      if (!state.loaded) return;
      buildFiltersSheet();
      state.filterDraft = {
        subject: state.subject,
        category: state.category,
        sort: state.sort,
        viewAll: state.viewAll,
      };
      updateFilterControls(getFilteredItems(state.filterDraft).length);
      els.filtersDialog.showModal();
    });

    const closeFilters = (applyDraft = false) => {
      if (applyDraft && state.filterDraft) {
        const subjectChanged = state.subject !== state.filterDraft.subject;
        state.subject = state.filterDraft.subject;
        state.category = state.filterDraft.category;
        state.sort = state.filterDraft.sort;
        state.viewAll =
          state.filterDraft.viewAll ||
          (state.filterDraft.subject === "ALL" &&
            state.filterDraft.category === "ALL" &&
            state.filterDraft.sort !== "default");
        if (subjectChanged) {
          state.expanded.clear();
          state.defaultExpandedSubject = null;
        }
        state.filterDraft = null;
        update();
      } else {
        state.filterDraft = null;
        updateFilterControls(getFilteredItems().length);
      }
      if (els.filtersDialog.open) els.filtersDialog.close();
      els.filtersOpen.focus();
    };

    for (const toggle of els.filtersDialog.querySelectorAll(".filter-group__toggle")) {
      toggle.addEventListener("click", () => {
        const expanded = toggle.getAttribute("aria-expanded") === "true";
        const panel = document.getElementById(toggle.getAttribute("aria-controls"));
        toggle.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
      });
    }

    els.filtersClose.addEventListener("click", () => closeFilters(false));
    els.filtersApply.addEventListener("click", () => closeFilters(true));
    els.filtersReset.addEventListener("click", () => {
      if (!state.filterDraft) return;
      state.filterDraft = {
        subject: "ALL",
        category: "ALL",
        sort: "default",
        viewAll: false,
      };
      updateFilterControls(getFilteredItems(state.filterDraft).length);
    });
    if (els.undoToastBtn) {
      els.undoToastBtn.addEventListener("click", () => {
        if (!lastResetSnapshot) return;
        const snap = lastResetSnapshot;
        lastResetSnapshot = null;
        els.undoToast.hidden = true;
        window.clearTimeout(undoTimer);
        state.subject = snap.subject;
        state.category = snap.category;
        state.sort = snap.sort;
        state.query = snap.query;
        state.viewAll = snap.viewAll;
        state.expanded = snap.expanded;
        els.searchInput.value = state.query;
        els.searchClear.hidden = state.query.length === 0;
        update();
      });
    }
    if (els.confirmDialog) {
      const closeConfirm = () => {
        if (els.confirmDialog.open) els.confirmDialog.close();
      };
      els.confirmClose.addEventListener("click", closeConfirm);
      els.confirmCancel.addEventListener("click", closeConfirm);
      els.confirmProceed.addEventListener("click", closeConfirm);
      els.confirmDialog.addEventListener("click", (e) => {
        if (e.target === els.confirmDialog) closeConfirm();
      });
    }
    els.filtersDialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      closeFilters();
    });
    els.filtersDialog.addEventListener("click", (e) => {
      if (e.target === els.filtersDialog) closeFilters();
    });

    els.viewerClose.addEventListener("click", requestCloseViewer);
    els.viewerDialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      requestCloseViewer();
    });
    els.viewerDialog.addEventListener("click", (e) => {
      if (e.target === els.viewerDialog) requestCloseViewer();
    });

    window.addEventListener("popstate", () => {
      const prevKey = `${state.subject}|${state.category}|${state.sort}|${state.query}|${state.viewAll}|${Array.from(state.expanded).join(",")}`;
      readUrlParams();
      const nextKey = `${state.subject}|${state.category}|${state.sort}|${state.query}|${state.viewAll}|${Array.from(state.expanded).join(",")}`;
      if (state.loaded) {
        if (prevKey !== nextKey) {
          update();
        }
        if (state.activeFile) {
          const match = state.itemById.get(state.activeFile);
          if (match) {
            openViewer(match, false, null);
            return;
          }
        }
      }
      if (els.viewerDialog.open) {
        finishCloseViewer();
      }
    });
  }

  async function loadManifest() {
    renderSkeletons();
    els.browseAll.hidden = true;
    els.listState.hidden = true;
    els.resultCount.textContent = "Loading index…";

    try {
      const res = await fetch("./data/materials.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.subjects = data.subjects || [];
      state.subjectIds = new Set(state.subjects.map((s) => s.id));
      state.items = data.items || [];
      state.itemById = new Map(state.items.map((i) => [i.id, i]));
      state.loaded = true;

      normalizeParams();
      buildFiltersSheet();
      update();
      warmPdfRuntime();

      if (state.activeFile) {
        const match = state.itemById.get(state.activeFile);
        if (match) {
          openViewer(match, false, null);
        } else {
          state.activeFile = null;
          syncUrlParams();
        }
      }
    } catch (err) {
      els.subjectGrid.setAttribute("aria-busy", "false");
      els.subjectGrid.innerHTML = "";
      els.resultCount.textContent = "Index error";
      els.listState.hidden = false;
      els.listState.innerHTML = `<p>Could not load study index (${err.message}).</p>`;
      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn btn--secondary";
      retryBtn.textContent = "Retry";
      retryBtn.addEventListener("click", loadManifest);
      els.listState.appendChild(retryBtn);
    }
  }

  readUrlParams();
  bindEvents();
  loadManifest();
})();
