/* AutoStructurePro Interactive Engine */
(function () {
  "use strict";

  const KB = window.KNOWLEDGE_BASE;
  const QB = window.QUESTION_BANK;

  const STORAGE_KEY = "szpu_auto_structure_v1";
  let saved = { answers: {}, starred: {}, theme: null };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) saved = Object.assign(saved, JSON.parse(raw));
  } catch (_) {}

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch (_) {}
  }

  // ============ THEME ============
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const iconSun = document.getElementById("icon-sun");
  const iconMoon = document.getElementById("icon-moon");

  function applyTheme(t) {
    htmlEl.setAttribute("data-theme", t);
    const isDark = t === "dark";
    iconSun.hidden = !isDark;
    iconMoon.hidden = isDark;
  }

  const initTheme =
    saved.theme ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(initTheme);

  themeBtn.addEventListener("click", () => {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    saved.theme = next;
    persist();
    applyTheme(next);
  });

  // ============ PRIMARY TABS ============
  const tabKnowledge = document.getElementById("tab-knowledge");
  const tabPractice = document.getElementById("tab-practice");
  const panelKnowledge = document.getElementById("panel-knowledge");
  const panelPractice = document.getElementById("panel-practice");

  function switchPrimaryTab(target) {
    const isK = target === "knowledge";
    tabKnowledge.setAttribute("aria-selected", String(isK));
    tabPractice.setAttribute("aria-selected", String(!isK));
    panelKnowledge.hidden = !isK;
    panelPractice.hidden = isK;
    if (!isK) {
      renderPractice();
    }
  }

  tabKnowledge.addEventListener("click", () => switchPrimaryTab("knowledge"));
  tabPractice.addEventListener("click", () => switchPrimaryTab("practice"));

  // Map PPT code -> matching Homework set name for instant 1-click cross-jump
  const PPT_TO_SET = {
    "1-1": "任务1-1 介绍一辆汽车的技术特点",
    "1-2": "任务1-1 介绍一辆汽车的技术特点",
    "2-1": "任务2-1 不解体检测发动机",
    "2-2": "任务2-2 检测发动机管理系统",
    "3-1": "作业3-1 测验-动力电池",
    "3-2": "作业3-2 测验-驱动电机",
    "4-1": "任务4-1 测验-汽车电气系统",
    "4-2": "任务4-1 测验-汽车电气系统",
    "4-3": "任务4-2 测验-汽车高压电气系统",
    "5-1": "任务5-1 描述车辆的动力传动路线",
    "5-2": "任务5-2 检查汽车传动系统",
    "6-1": "任务6-1 介绍一辆汽车车身特点",
    "6-2": "任务6-2 检查行驶系统",
    "7-1": "任务8-1 检查制动系统",
    "7-2": "任务8-1 检查制动系统",
    "8-1": "ALL",
    "8-2": "任务8-1 检查制动系统"
  };

  // ============ LIGHTBOX ============
  const lightbox = document.getElementById("slide-lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbBadge = document.getElementById("lb-badge");
  const lbCaption = document.getElementById("lb-caption-text");
  const lbCounter = document.getElementById("lb-counter");
  const lbClose = document.getElementById("lb-close");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");

  const allSlidesFlat = [];
  KB.chapters.forEach((ch) => {
    ch.sections.forEach((sec) => {
      (sec.slides || []).forEach((sl) => allSlidesFlat.push(sl));
    });
  });

  let currentSlideIdx = 0;
  let lastOpener = null;

  function showSlideAt(idx) {
    if (!allSlidesFlat.length) return;
    currentSlideIdx = (idx + allSlidesFlat.length) % allSlidesFlat.length;
    const sl = allSlidesFlat[currentSlideIdx];
    lbImg.src = sl.src;
    lbImg.alt = sl.caption;
    lbBadge.textContent = `PPT ${sl.code} · P${sl.page}`;
    lbCaption.textContent = sl.caption;
    lbCounter.textContent = `${currentSlideIdx + 1} / ${allSlidesFlat.length}`;
  }

  function openLightbox(slideId, openerEl) {
    const idx = allSlidesFlat.findIndex((s) => s.id === slideId);
    if (idx === -1) return;
    lastOpener = openerEl || document.activeElement;
    showSlideAt(idx);
    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }
    lbClose.focus();
  }

  lbClose.addEventListener("click", () => lightbox.close());
  lbPrev.addEventListener("click", () => showSlideAt(currentSlideIdx - 1));
  lbNext.addEventListener("click", () => showSlideAt(currentSlideIdx + 1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("close", () => {
    if (lastOpener && typeof lastOpener.focus === "function") lastOpener.focus();
  });

  // ============ PART 01 RENDERER ============
  const tocContainer = document.getElementById("chapter-toc-container");
  const connGrid = document.getElementById("connections-grid");
  const connBlock = document.getElementById("sec-connections");
  const chaptersContainer = document.getElementById("chapters-container");
  const kSearchInput = document.getElementById("knowledge-search");
  const redOnlyBtn = document.getElementById("red-only-toggle");

  let redOnlyMode = false;
  let kQuery = "";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildToc() {
    const groups = {};
    KB.chapters.forEach((ch) => {
      if (!groups[ch.group]) groups[ch.group] = [];
      groups[ch.group].push(ch);
    });
    let html = "";
    Object.keys(groups).forEach((g) => {
      html += `<div class="toc-group-label">${escapeHtml(g)}</div><ul class="toc-list">`;
      groups[g].forEach((ch) => {
        const shortTitle = ch.title.replace(/^\d+-\d+\s*/, "");
        html += `<li><a href="#ppt-${ch.code}" class="toc-link" data-toc="${ch.code}"><span class="toc-code">${ch.code}</span><span>${escapeHtml(shortTitle)}</span></a></li>`;
      });
      html += `</ul>`;
    });
    tocContainer.innerHTML = html;
  }

  function renderConnections() {
    connGrid.innerHTML = KB.systemConnections
      .map(
        (c) => `
      <article class="conn-card">
        <div class="conn-head">
          <div>
            <span class="conn-tag">${escapeHtml(c.tag)}</span>
            <h2 class="conn-title">${escapeHtml(c.title)}</h2>
          </div>
          <div class="conn-ppts">
            ${c.linkedPpts.map((p) => `<a href="#ppt-${p}" class="ppt-chip">PPT ${p}</a>`).join("")}
          </div>
        </div>
        <div class="conn-flow">
          ${c.flow
            .map(
              (f) => `
            <div class="flow-step">
              <div class="flow-node">${escapeHtml(f.node)}</div>
              <div class="flow-cols">
                <div class="flow-col-ice">${escapeHtml(f.ice)}</div>
                <div class="flow-col-nev">${escapeHtml(f.nev)}</div>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </article>`
      )
      .join("");
  }

  function renderChapters() {
    const q = kQuery.trim().toLowerCase();
    connBlock.hidden = redOnlyMode || q.length > 0;

    const cardsHtml = [];
    KB.chapters.forEach((ch) => {
      const matchReds = ch.redHighlights.filter(
        (r) => !q || r.text.toLowerCase().includes(q) || ch.title.toLowerCase().includes(q)
      );

      const matchSections = [];
      ch.sections.forEach((sec) => {
        const pts = sec.points.filter((pt) => {
          const plain = pt.replace(/<[^>]+>/g, "").toLowerCase();
          if (redOnlyMode && !pt.includes("ppt-red")) return false;
          if (q && !plain.includes(q) && !sec.heading.toLowerCase().includes(q) && !ch.title.toLowerCase().includes(q)) {
            return false;
          }
          return true;
        });
        const slides = (sec.slides || []).filter(
          (sl) => !q || sl.caption.toLowerCase().includes(q) || pts.length > 0
        );
        if (pts.length > 0 || (!redOnlyMode && slides.length > 0 && q)) {
          matchSections.push({ heading: sec.heading, points: pts, slides: sec.slides || [] });
        }
      });

      if (q && matchReds.length === 0 && matchSections.length === 0) return;

      const redHtml =
        matchReds.length > 0
          ? `<div class="red-box">
              <div class="red-box-title">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                <span>PPT 标红重点速记</span>
              </div>
              <ul class="red-list">
                ${matchReds
                  .map(
                    (r) =>
                      `<li class="red-item"><span class="red-page">${escapeHtml(r.page)}</span><span>${escapeHtml(r.text)}</span></li>`
                  )
                  .join("")}
              </ul>
            </div>`
          : "";

      const sectionsHtml = matchSections
        .map(
          (sec) => `
          <div class="sec-block">
            <h3 class="sec-heading">${escapeHtml(sec.heading)}</h3>
            ${sec.points.length ? `<ul class="sec-points">${sec.points.map((p) => `<li>${p}</li>`).join("")}</ul>` : ""}
            ${
              sec.slides.length
                ? `<div class="slides-grid">
                    ${sec.slides
                      .map(
                        (sl) => `
                      <figure class="slide-figure" tabindex="0" role="button" data-slide-id="${sl.id}" aria-label="放大查看课件图：${escapeHtml(sl.caption)}">
                        <div class="slide-img-wrap">
                          <span class="slide-tag">PPT ${sl.code} · P${sl.page}</span>
                          <img src="${sl.src}" alt="${escapeHtml(sl.caption)}" width="${sl.width}" height="${sl.height}" loading="lazy">
                        </div>
                        <figcaption class="slide-caption">${escapeHtml(sl.caption)}</figcaption>
                      </figure>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
          </div>`
        )
        .join("");

      cardsHtml.push(`
        <article class="chapter-card" id="ppt-${ch.code}">
          <div class="chapter-header">
            <div class="chapter-title-wrap">
              <span class="chapter-badge">PPT ${ch.code}</span>
              <h2 class="chapter-title">${escapeHtml(ch.title.replace(/^\d+-\d+\s*/, ""))}</h2>
              <span class="chapter-meta">${escapeHtml(ch.group)} · 共 ${ch.slideCount} 页原版课件</span>
            </div>
            <button type="button" class="jump-quiz-btn" data-jump-set="${escapeHtml(PPT_TO_SET[ch.code] || "ALL")}">
              <span>练对应真题</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </button>
          </div>
          ${redHtml}
          <div class="chapter-body">${sectionsHtml}</div>
        </article>
      `);
    });

    chaptersContainer.innerHTML =
      cardsHtml.length > 0
        ? cardsHtml.join("")
        : `<div class="empty-box">未找到匹配的 PPT 知识点，请尝试更换搜索词。</div>`;
  }

  redOnlyBtn.addEventListener("click", () => {
    redOnlyMode = !redOnlyMode;
    redOnlyBtn.setAttribute("aria-pressed", String(redOnlyMode));
    renderChapters();
  });

  kSearchInput.addEventListener("input", () => {
    kQuery = kSearchInput.value;
    renderChapters();
  });

  chaptersContainer.addEventListener("click", (e) => {
    const fig = e.target.closest(".slide-figure");
    if (fig) {
      openLightbox(fig.getAttribute("data-slide-id"), fig);
      return;
    }
    const jumpBtn = e.target.closest("[data-jump-set]");
    if (jumpBtn) {
      const targetSet = jumpBtn.getAttribute("data-jump-set");
      setFilterEl.value = targetSet;
      state.set = targetSet;
      state.type = "ALL";
      syncTypePills();
      state.idx = 0;
      rebuildFilteredQuestions();
      switchPrimaryTab("practice");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  chaptersContainer.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const fig = e.target.closest(".slide-figure");
      if (fig) {
        e.preventDefault();
        openLightbox(fig.getAttribute("data-slide-id"), fig);
      }
    }
  });

  buildToc();
  renderConnections();
  renderChapters();

  // ============ PART 02: PRACTICE ENGINE ============
  const setFilterEl = document.getElementById("set-filter");
  const quizSearchEl = document.getElementById("quiz-search");
  const shuffleBtn = document.getElementById("shuffle-btn");
  const resetBtn = document.getElementById("reset-progress-btn");
  const typePillsEl = document.getElementById("type-pills");
  const modeBtns = document.querySelectorAll(".mode-btn");
  const workspaceEl = document.getElementById("practice-workspace");
  const stageEl = document.getElementById("question-stage");
  const sheetAside = document.getElementById("answer-sheet-aside");
  const sheetGrid = document.getElementById("sheet-grid");
  const sheetPosLabel = document.getElementById("sheet-pos-label");

  const kpiTotal = document.getElementById("kpi-total");
  const kpiDone = document.getElementById("kpi-done");
  const kpiAcc = document.getElementById("kpi-acc");
  const kpiStar = document.getElementById("kpi-star");

  // Populate assignment dropdown
  const uniqueSets = [];
  const setCounts = {};
  QB.forEach((q) => {
    if (!setCounts[q.set]) {
      uniqueSets.push(q.set);
      setCounts[q.set] = 0;
    }
    setCounts[q.set]++;
  });
  uniqueSets.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = `${s}（${setCounts[s]}题）`;
    setFilterEl.appendChild(opt);
  });

  const state = {
    mode: "single", // "single" | "list" | "memorize"
    set: "ALL",
    type: "ALL",
    search: "",
    shuffled: false,
    orderIds: QB.map((q) => q.id),
    filtered: [...QB],
    idx: 0,
    draftMulti: {}, // qid -> Set of keys
    draftBlank: {}  // qid -> array of strings
  };

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function rebuildFilteredQuestions() {
    const byId = {};
    QB.forEach((q) => (byId[q.id] = q));
    const kw = state.search.trim().toLowerCase();

    state.filtered = state.orderIds
      .map((id) => byId[id])
      .filter((q) => {
        if (state.set !== "ALL" && q.set !== state.set) return false;
        if (state.type === "STARRED") {
          if (!saved.starred[q.id]) return false;
        } else if (state.type !== "ALL" && q.type !== state.type) {
          return false;
        }
        if (kw) {
          const hay = (
            q.stem +
            " " +
            (q.options || []).map((o) => o.text).join(" ") +
            " " +
            q.explanation +
            " " +
            q.set
          ).toLowerCase();
          if (!hay.includes(kw)) return false;
        }
        return true;
      });

    if (state.idx >= state.filtered.length) state.idx = 0;
  }

  function normalizeBlank(s) {
    return String(s || "")
      .trim()
      .toLowerCase()
      .replace(/[\s（）()，,。.;；]/g, "");
  }

  function checkBlankCorrect(q, userArr) {
    if (!q.blanks || !Array.isArray(userArr)) return false;
    return q.blanks.every((acceptedList, i) => {
      const u = normalizeBlank(userArr[i] || "");
      if (!u) return false;
      return acceptedList.some((acc) => normalizeBlank(acc) === u);
    });
  }

  function updateKpis() {
    kpiTotal.textContent = String(state.filtered.length);
    let done = 0;
    let right = 0;
    state.filtered.forEach((q) => {
      const rec = saved.answers[q.id];
      if (rec) {
        done++;
        if (rec.correct) right++;
      }
    });
    kpiDone.textContent = String(done);
    kpiAcc.textContent = done > 0 ? `${Math.round((right / done) * 100)}%` : "—";
    kpiStar.textContent = String(Object.keys(saved.starred).filter((k) => saved.starred[k]).length);
  }

  function extractPptCode(pptRef) {
    const m = String(pptRef || "").match(/PPT\s+(\d+-\d+)/);
    return m ? m[1] : null;
  }

  function renderQuestionCard(q, posInList, totalInList) {
    const isMem = state.mode === "memorize";
    const rec = saved.answers[q.id];
    const revealed = isMem || Boolean(rec);
    const isStar = Boolean(saved.starred[q.id]);
    const pptCode = extractPptCode(q.pptRef);

    let bodyHtml = "";

    if (q.type === "单选题" || q.type === "判断题" || q.type === "多选题") {
      const rightSet = new Set(
        q.type === "判断题"
          ? [q.answer === "对" ? "A" : q.answer === "错" ? "B" : q.answer]
          : String(q.answer).split("")
      );
      const userSet = new Set(
        rec
          ? rec.userKeys
          : state.draftMulti[q.id]
          ? Array.from(state.draftMulti[q.id])
          : []
      );

      bodyHtml += `<div class="options-list" role="group" aria-label="题目选项">`;
      q.options.forEach((opt) => {
        const isRightOpt = rightSet.has(opt.key) || (q.type === "判断题" && opt.text === q.answer);
        const isUserOpt = userSet.has(opt.key);
        let cls = "opt-btn";
        let statusTag = "";

        if (revealed) {
          if (isMem) {
            if (isRightOpt) {
              cls += " correct";
              statusTag = `<span class="opt-status-tag" style="color:var(--success)">✓ 正确答案</span>`;
            }
          } else {
            if (isRightOpt && isUserOpt) {
              cls += " correct";
              statusTag = `<span class="opt-status-tag" style="color:var(--success)">✓ 选对</span>`;
            } else if (!isRightOpt && isUserOpt) {
              cls += " wrong";
              statusTag = `<span class="opt-status-tag" style="color:var(--accent-red)">✕ 误选</span>`;
            } else if (isRightOpt && !isUserOpt) {
              cls += " missed";
              statusTag = `<span class="opt-status-tag" style="color:var(--success)">漏选正解</span>`;
            }
          }
        } else if (isUserOpt) {
          cls += " selected";
        }

        bodyHtml += `
          <button type="button" class="${cls}" data-qid="${q.id}" data-opt="${opt.key}" ${revealed ? "disabled" : ""}>
            <span class="opt-key">${escapeHtml(opt.key)}</span>
            <span>${escapeHtml(opt.text)}</span>
            ${statusTag}
          </button>`;
      });
      bodyHtml += `</div>`;

      if (q.type === "多选题" && !revealed) {
        bodyHtml += `
          <div style="display:flex;gap:10px;align-items:center;">
            <button type="button" class="primary-cta" data-submit-multi="${q.id}">确认提交多选</button>
            <span style="font-size:0.82rem;color:var(--fg-muted);">选好全部正确项后提交</span>
          </div>`;
      }
    } else if (q.type === "填空题") {
      const drafts = rec ? rec.userBlanks : state.draftBlank[q.id] || q.blanks.map(() => "");
      bodyHtml += `<div class="blanks-wrap">`;
      q.blanks.forEach((accList, bIdx) => {
        const val = isMem ? accList.join(" / ") : drafts[bIdx] || "";
        let inputCls = "blank-input";
        if (rec && !isMem) {
          const ok = accList.some((a) => normalizeBlank(a) === normalizeBlank(val));
          inputCls += ok ? " correct" : " wrong";
        } else if (isMem) {
          inputCls += " correct";
        }
        bodyHtml += `
          <div class="blank-row">
            <label class="blank-label" for="blank-${q.id}-${bIdx}">第 ${bIdx + 1} 空</label>
            <input type="text" id="blank-${q.id}-${bIdx}" class="${inputCls}" data-blank-qid="${q.id}" data-blank-idx="${bIdx}" value="${escapeHtml(val)}" placeholder="输入答案..." ${revealed ? "readonly" : ""}>
          </div>`;
      });
      bodyHtml += `</div>`;
      if (!revealed) {
        bodyHtml += `
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="primary-cta" data-submit-blank="${q.id}">提交判分</button>
            <button type="button" class="action-btn" data-reveal-blank="${q.id}">直接看答案与解析</button>
          </div>`;
      }
    }

    // Navigation & re-try controls in single mode
    let navHtml = "";
    if (state.mode === "single") {
      navHtml = `
        <div class="q-actions-row">
          <div style="display:flex;gap:8px;">
            <button type="button" class="action-btn" data-nav="prev" ${posInList === 0 ? "disabled" : ""}>← 上一题</button>
            <button type="button" class="action-btn" data-nav="next" ${posInList >= totalInList - 1 ? "disabled" : ""}>下一题 →</button>
          </div>
          ${
            rec && !isMem
              ? `<button type="button" class="action-btn" data-retry="${q.id}">重做本题</button>`
              : ""
          }
        </div>`;
    } else if (rec && !isMem) {
      navHtml = `<div class="q-actions-row"><button type="button" class="action-btn" data-retry="${q.id}">重做本题</button></div>`;
    }

    let expHtml = "";
    if (revealed) {
      const ansLabel =
        q.type === "填空题"
          ? q.blanks.map((b, i) => `(${i + 1}) ${b.join(" / ")}`).join(" ； ")
          : q.answer;
      const statusText = isMem
        ? `标准答案：${ansLabel}`
        : rec.correct
        ? `✓ 回答正确 · 标准答案：${ansLabel}`
        : `✕ 回答有误 · 标准答案：${ansLabel}`;
      const clsAns = !isMem && !rec.correct ? "exp-ans is-wrong" : "exp-ans";

      expHtml = `
        <div class="explanation-box">
          <div class="exp-header">
            <span class="${clsAns}">${escapeHtml(statusText)}</span>
            ${
              pptCode
                ? `<button type="button" class="exp-ppt-link" data-goto-ppt="${pptCode}">溯源：${escapeHtml(q.pptRef)} →</button>`
                : `<span class="q-set-badge">${escapeHtml(q.pptRef)}</span>`
            }
          </div>
          <p class="exp-text">${escapeHtml(q.explanation)}</p>
        </div>`;
    }

    return `
      <article class="q-card" data-card-qid="${q.id}">
        <div class="q-meta-bar">
          <div class="q-badges">
            <span class="q-index-badge">#${posInList + 1}</span>
            <span class="q-type-badge">${escapeHtml(q.type)}</span>
            <span class="q-set-badge">${escapeHtml(q.set)}</span>
          </div>
          <button type="button" class="star-btn" data-star="${q.id}" aria-pressed="${isStar}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="${isStar ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            <span>${isStar ? "已收藏" : "收藏"}</span>
          </button>
        </div>
        <h3 class="q-stem">${escapeHtml(q.stem)}</h3>
        ${bodyHtml}
        ${expHtml}
        ${navHtml}
      </article>
    `;
  }

  function renderAnswerSheet() {
    if (state.mode !== "single") {
      sheetAside.hidden = true;
      workspaceEl.classList.add("list-view");
      return;
    }
    sheetAside.hidden = false;
    workspaceEl.classList.remove("list-view");
    const len = state.filtered.length;
    sheetPosLabel.textContent = len ? `${state.idx + 1} / ${len}` : "0 / 0";
    sheetGrid.innerHTML = state.filtered
      .map((q, i) => {
        const rec = saved.answers[q.id];
        let cls = "sheet-cell";
        if (i === state.idx) cls += " current";
        if (rec) cls += rec.correct ? " done-ok" : " done-err";
        return `<button type="button" class="${cls}" data-sheet-idx="${i}" aria-label="第 ${i + 1} 题">${i + 1}</button>`;
      })
      .join("");
  }

  function renderPractice() {
    updateKpis();
    renderAnswerSheet();

    if (state.filtered.length === 0) {
      stageEl.innerHTML = `<div class="empty-box">当前筛选条件下没有题目，可切换题型或清空搜索框。</div>`;
      return;
    }

    if (state.mode === "single") {
      const q = state.filtered[state.idx];
      stageEl.innerHTML = renderQuestionCard(q, state.idx, state.filtered.length);
    } else {
      stageEl.innerHTML = `<div class="q-list-stack">${state.filtered
        .map((q, i) => renderQuestionCard(q, i, state.filtered.length))
        .join("")}</div>`;
    }
  }

  function gradeChoiceQuestion(q, pickedKeys) {
    let rightKeys;
    if (q.type === "判断题") {
      const rightOpt = q.options.find((o) => o.text === q.answer) || {
        key: q.answer === "对" ? "A" : "B"
      };
      rightKeys = [rightOpt.key];
    } else {
      rightKeys = String(q.answer).split("").sort();
    }
    const sortedPicked = [...pickedKeys].sort();
    const isCorrect =
      sortedPicked.length === rightKeys.length &&
      sortedPicked.every((k, idx) => k === rightKeys[idx]);
    saved.answers[q.id] = {
      userKeys: sortedPicked,
      correct: isCorrect
    };
    persist();
    renderPractice();
  }

  stageEl.addEventListener("click", (e) => {
    const optBtn = e.target.closest(".opt-btn");
    if (optBtn && !optBtn.disabled) {
      const qid = Number(optBtn.getAttribute("data-qid"));
      const key = optBtn.getAttribute("data-opt");
      const q = QB.find((x) => x.id === qid);
      if (!q) return;

      if (q.type === "单选题" || q.type === "判断题") {
        gradeChoiceQuestion(q, [key]);
      } else if (q.type === "多选题") {
        if (!state.draftMulti[qid]) state.draftMulti[qid] = new Set();
        if (state.draftMulti[qid].has(key)) state.draftMulti[qid].delete(key);
        else state.draftMulti[qid].add(key);
        renderPractice();
      }
      return;
    }

    const subMulti = e.target.closest("[data-submit-multi]");
    if (subMulti) {
      const qid = Number(subMulti.getAttribute("data-submit-multi"));
      const q = QB.find((x) => x.id === qid);
      const picked = state.draftMulti[qid] ? Array.from(state.draftMulti[qid]) : [];
      if (picked.length === 0) return;
      gradeChoiceQuestion(q, picked);
      return;
    }

    const subBlank = e.target.closest("[data-submit-blank]");
    if (subBlank) {
      const qid = Number(subBlank.getAttribute("data-submit-blank"));
      const q = QB.find((x) => x.id === qid);
      const inputs = stageEl.querySelectorAll(`input[data-blank-qid="${qid}"]`);
      const vals = Array.from(inputs).map((inp) => inp.value);
      const ok = checkBlankCorrect(q, vals);
      saved.answers[qid] = { userBlanks: vals, correct: ok };
      persist();
      renderPractice();
      return;
    }

    const revBlank = e.target.closest("[data-reveal-blank]");
    if (revBlank) {
      const qid = Number(revBlank.getAttribute("data-reveal-blank"));
      const q = QB.find((x) => x.id === qid);
      const inputs = stageEl.querySelectorAll(`input[data-blank-qid="${qid}"]`);
      const vals = Array.from(inputs).map((inp) => inp.value);
      const ok = checkBlankCorrect(q, vals);
      saved.answers[qid] = { userBlanks: vals, correct: ok };
      persist();
      renderPractice();
      return;
    }

    const retryBtn = e.target.closest("[data-retry]");
    if (retryBtn) {
      const qid = Number(retryBtn.getAttribute("data-retry"));
      delete saved.answers[qid];
      delete state.draftMulti[qid];
      delete state.draftBlank[qid];
      persist();
      renderPractice();
      return;
    }

    const starBtn = e.target.closest("[data-star]");
    if (starBtn) {
      const qid = Number(starBtn.getAttribute("data-star"));
      saved.starred[qid] = !saved.starred[qid];
      persist();
      renderPractice();
      return;
    }

    const navBtn = e.target.closest("[data-nav]");
    if (navBtn) {
      const dir = navBtn.getAttribute("data-nav");
      if (dir === "prev" && state.idx > 0) state.idx--;
      if (dir === "next" && state.idx < state.filtered.length - 1) state.idx++;
      renderPractice();
      return;
    }

    const pptLink = e.target.closest("[data-goto-ppt]");
    if (pptLink) {
      const code = pptLink.getAttribute("data-goto-ppt");
      redOnlyMode = false;
      redOnlyBtn.setAttribute("aria-pressed", "false");
      kQuery = "";
      kSearchInput.value = "";
      renderChapters();
      switchPrimaryTab("knowledge");
      const targetEl = document.getElementById(`ppt-${code}`);
      if (targetEl) targetEl.scrollIntoView({ behavior: "smooth" });
    }
  });

  stageEl.addEventListener("input", (e) => {
    const inp = e.target.closest("input[data-blank-qid]");
    if (inp) {
      const qid = Number(inp.getAttribute("data-blank-qid"));
      const idx = Number(inp.getAttribute("data-blank-idx"));
      if (!state.draftBlank[qid]) state.draftBlank[qid] = [];
      state.draftBlank[qid][idx] = inp.value;
    }
  });

  // IME-safe Enter handling for Fill-in-the-blank & Global keyboard shortcuts in Single Mode
  document.addEventListener("keydown", (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (lightbox.open) {
      if (e.key === "ArrowLeft") showSlideAt(currentSlideIdx - 1);
      if (e.key === "ArrowRight") showSlideAt(currentSlideIdx + 1);
      return;
    }
    if (panelPractice.hidden || state.mode !== "single" || !state.filtered.length) return;

    const activeTag = document.activeElement ? document.activeElement.tagName : "";
    if (activeTag === "INPUT" || activeTag === "SELECT" || activeTag === "TEXTAREA") {
      if (e.key === "Enter" && document.activeElement.hasAttribute("data-blank-qid")) {
        e.preventDefault();
        const qid = Number(document.activeElement.getAttribute("data-blank-qid"));
        const subBtn = stageEl.querySelector(`[data-submit-blank="${qid}"]`);
        if (subBtn) subBtn.click();
      }
      return;
    }

    const q = state.filtered[state.idx];
    const rec = saved.answers[q.id];

    if (e.key === "ArrowLeft" && state.idx > 0) {
      e.preventDefault();
      state.idx--;
      renderPractice();
    } else if (e.key === "ArrowRight" && state.idx < state.filtered.length - 1) {
      e.preventDefault();
      state.idx++;
      renderPractice();
    } else if (!rec && (q.type === "单选题" || q.type === "判断题" || q.type === "多选题")) {
      const map = { "1": "A", "2": "B", "3": "C", "4": "D", a: "A", b: "B", c: "C", d: "D" };
      const letter = map[e.key.toLowerCase()];
      if (letter) {
        const btn = stageEl.querySelector(`.opt-btn[data-opt="${letter}"]`);
        if (btn) {
          e.preventDefault();
          btn.click();
        }
      } else if (e.key === "Enter" && q.type === "多选题") {
        const sub = stageEl.querySelector(`[data-submit-multi="${q.id}"]`);
        if (sub) {
          e.preventDefault();
          sub.click();
        }
      }
    } else if (rec && e.key === "Enter" && state.idx < state.filtered.length - 1) {
      e.preventDefault();
      state.idx++;
      renderPractice();
    }
  });

  sheetGrid.addEventListener("click", (e) => {
    const cell = e.target.closest("[data-sheet-idx]");
    if (cell) {
      state.idx = Number(cell.getAttribute("data-sheet-idx"));
      renderPractice();
    }
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.getAttribute("data-mode");
      modeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderPractice();
    });
  });

  setFilterEl.addEventListener("change", () => {
    state.set = setFilterEl.value;
    state.idx = 0;
    rebuildFilteredQuestions();
    renderPractice();
  });

  quizSearchEl.addEventListener("input", () => {
    state.search = quizSearchEl.value;
    state.idx = 0;
    rebuildFilteredQuestions();
    renderPractice();
  });

  function syncTypePills() {
    typePillsEl.querySelectorAll(".type-pill").forEach((p) => {
      p.setAttribute("aria-pressed", String(p.getAttribute("data-type") === state.type));
    });
  }

  typePillsEl.addEventListener("click", (e) => {
    const pill = e.target.closest(".type-pill");
    if (!pill) return;
    state.type = pill.getAttribute("data-type");
    state.idx = 0;
    syncTypePills();
    rebuildFilteredQuestions();
    renderPractice();
  });

  shuffleBtn.addEventListener("click", () => {
    state.shuffled = !state.shuffled;
    shuffleBtn.setAttribute("aria-pressed", String(state.shuffled));
    shuffleBtn.classList.toggle("active", state.shuffled);
    state.orderIds = state.shuffled ? shuffleArray(QB.map((q) => q.id)) : QB.map((q) => q.id);
    state.idx = 0;
    rebuildFilteredQuestions();
    renderPractice();
  });

  resetBtn.addEventListener("click", () => {
    if (!window.confirm("确定清空本次所有刷题记录以便重新练习吗？（收藏题目会保留）")) return;
    saved.answers = {};
    state.draftMulti = {};
    state.draftBlank = {};
    persist();
    renderPractice();
  });

  // Scroll-spy for Part 1 TOC
  const tocLinks = Array.from(document.querySelectorAll(".toc-link[data-toc]"));
  if ("IntersectionObserver" in window && tocLinks.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const code = entry.target.id.replace("ppt-", "");
            tocLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("data-toc") === code));
          }
        });
      },
      { rootMargin: "-90px 0px -70% 0px", threshold: 0 }
    );
    document.querySelectorAll(".chapter-card").forEach((el) => obs.observe(el));
  }
})();
