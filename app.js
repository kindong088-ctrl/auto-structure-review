/* Application Controller — Focused Single-Lecture Studio & Zen Quiz */
(function () {
  "use strict";

  const KB = window.KNOWLEDGE_BASE;
  const QB = window.QUESTION_BANK;
  const ANIM = window.AUTO_ANIMATIONS;

  const STORE_KEY = "szpu_auto_studio_v2";
  let store = { answers: {}, starred: {}, theme: "light", lastCode: "1-1" };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) store = Object.assign(store, JSON.parse(raw));
  } catch (_) {}

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (_) {}
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Highlight 【...】 phrases in crisp Signal Red without clutter
  function formatHighlights(s) {
    return esc(s).replace(/【([^】]+)】/g, '<span class="hl-red">$1</span>');
  }

  // ==================== THEME ====================
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById("theme-btn");
  const icoMoon = document.getElementById("ico-moon");
  const icoSun = document.getElementById("ico-sun");

  function setTheme(t) {
    htmlEl.setAttribute("data-theme", t);
    icoMoon.hidden = t === "dark";
    icoSun.hidden = t !== "dark";
  }
  setTheme(store.theme || "light");

  themeBtn.addEventListener("click", () => {
    store.theme = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    saveStore();
    setTheme(store.theme);
  });

  // ==================== TOP VIEW TABS ====================
  const tabStudy = document.getElementById("tab-study");
  const tabQuiz = document.getElementById("tab-quiz");
  const viewStudy = document.getElementById("view-study");
  const viewQuiz = document.getElementById("view-quiz");

  function switchView(which) {
    const isStudy = which === "study";
    tabStudy.setAttribute("aria-selected", String(isStudy));
    tabQuiz.setAttribute("aria-selected", String(!isStudy));
    viewStudy.hidden = !isStudy;
    viewQuiz.hidden = isStudy;
    if (!isStudy) renderQuiz();
  }

  tabStudy.addEventListener("click", () => switchView("study"));
  tabQuiz.addEventListener("click", () => switchView("quiz"));

  // ==================== OVERVIEW BLUEPRINT & 4 MASTER CHAINS ====================
  const toggleOverviewBtn = document.getElementById("toggle-overview-btn");
  const overviewBody = document.getElementById("overview-body");
  toggleOverviewBtn.addEventListener("click", () => {
    const open = overviewBody.hidden;
    overviewBody.hidden = !open;
    toggleOverviewBtn.setAttribute("aria-expanded", String(open));
    toggleOverviewBtn.textContent = open ? "收起总览图" : "展开整车总览图";
  });

  ANIM.initVehicleBlueprint(document.getElementById("blueprint-mount"), (code) => {
    selectLecture(code, true);
  });

  let activeChainId = KB.masterChains[0].id;
  const chainTabsEl = document.getElementById("chain-tabs");
  const chainStageEl = document.getElementById("chain-stage");

  function renderMasterChain() {
    chainTabsEl.innerHTML = KB.masterChains
      .map(
        (c) =>
          `<button type="button" class="chain-tab-btn ${c.id === activeChainId ? "active" : ""}" data-chain="${c.id}">${esc(c.name)}</button>`
      )
      .join("");

    const chain = KB.masterChains.find((c) => c.id === activeChainId) || KB.masterChains[0];
    chainStageEl.innerHTML = `
      <div class="chain-nodes-grid">
        ${chain.nodes
          .map(
            (n) => `
          <div class="chain-node-card" tabindex="0" role="button" data-goto-code="${n.goto}">
            <span class="chain-stage-lbl">${esc(n.stage)} · 讲次 ${esc(n.goto)}</span>
            <div class="chain-node-title">${esc(n.title)}</div>
            <div class="chain-split">
              <div class="chain-ice">${esc(n.ice)}</div>
              <div class="chain-nev">${esc(n.nev)}</div>
            </div>
          </div>`
          )
          .join("")}
      </div>
    `;
  }

  chainTabsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-chain]");
    if (b) {
      activeChainId = b.getAttribute("data-chain");
      renderMasterChain();
    }
  });

  chainStageEl.addEventListener("click", (e) => {
    const card = e.target.closest("[data-goto-code]");
    if (card) selectLecture(card.getAttribute("data-goto-code"), true);
  });

  renderMasterChain();

  // ==================== FOCUSED SINGLE-LECTURE STUDIO ====================
  const allCodesOrdered = [];
  KB.modules.forEach((m) => m.ppts.forEach((c) => allCodesOrdered.push(c)));

  let currentCode = KB.chapters[store.lastCode] ? store.lastCode : "1-1";
  let redOnly = false;

  const modPillsEl = document.getElementById("module-pills");
  const lecTabsEl = document.getElementById("lecture-tabs");
  const redChk = document.getElementById("red-only-chk");
  const headMount = document.getElementById("lecture-head-mount");
  const animMount = document.getElementById("chapter-anim-mount");
  const redsMount = document.getElementById("lecture-reds-mount");
  const blocksMount = document.getElementById("lecture-blocks-mount");
  const pagerMount = document.getElementById("lecture-pager-mount");

  function selectLecture(code, scrollIntoStudio) {
    if (!KB.chapters[code]) return;
    currentCode = code;
    store.lastCode = code;
    saveStore();
    switchView("study");
    renderStudio();
    if (scrollIntoStudio) {
      document.getElementById("chapter-studio").scrollIntoView({ behavior: "smooth" });
    }
  }

  function renderStudio() {
    const ch = KB.chapters[currentCode];
    const activeMod = KB.modules.find((m) => m.id === ch.module) || KB.modules[0];

    // 1. 8 Module Pills
    modPillsEl.innerHTML = KB.modules
      .map(
        (m) =>
          `<button type="button" class="mod-pill ${m.id === activeMod.id ? "active" : ""}" data-mod="${m.id}">${esc(m.name)}</button>`
      )
      .join("");

    // 2. Sub-lecture Tabs within Active Module
    lecTabsEl.innerHTML = activeMod.ppts
      .map((code) => {
        const c = KB.chapters[code];
        return `<button type="button" class="lec-tab ${code === currentCode ? "active" : ""}" data-lec="${code}">${esc(code)} ${esc(c.title)}</button>`;
      })
      .join("");

    // 3. Lecture Hero
    headMount.innerHTML = `
      <div class="lec-hero">
        <div>
          <div class="lec-code">课件讲次 ${esc(ch.code)} · ${esc(activeMod.name)}</div>
          <h2 class="lec-title">${esc(ch.title)}</h2>
          <p class="lec-anchor">${esc(ch.anchor)}</p>
        </div>
        <button type="button" class="lec-quiz-cta" data-open-quizset="${esc(ch.quizSet)}">
          练本讲真题
        </button>
      </div>
    `;

    // 4. Interactive Engineering Animation (if available for this lecture)
    if (redOnly) {
      ANIM.mountChapterAnimation(null, animMount);
    } else {
      ANIM.mountChapterAnimation(currentCode, animMount);
    }

    // 5. PPT Red Highlights Grid
    redsMount.innerHTML = `
      <div>
        <h3 class="reds-section-title">PPT 标红重点</h3>
        <div class="reds-grid">
          ${ch.reds
            .map(
              (r) => `
            <div class="red-card">
              <div class="red-card-top">
                <span class="red-card-lbl">${esc(r.label)}</span>
                <span class="red-card-pg">${esc(r.page)}</span>
              </div>
              <div class="red-card-val">${formatHighlights(r.val)}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    `;

    // 6. Visual Knowledge Blocks + Pure Cropped Diagrams
    if (redOnly) {
      // In red-only mode, show only cropped diagrams of this chapter below the red cards for clean visual pairing
      const allDiags = [];
      ch.blocks.forEach((b) => (b.diagrams || []).forEach((d) => allDiags.push(d)));
      blocksMount.innerHTML = allDiags.length
        ? `<div class="vblock"><h3 class="vblock-title">本讲核心结构原图</h3>${renderDiagramsGrid(allDiags)}</div>`
        : "";
    } else {
      blocksMount.innerHTML = `<div class="blocks-stack">${ch.blocks.map(renderVisualBlock).join("")}</div>`;
    }

    // 7. Prev / Next Lecture Pager
    const curIdx = allCodesOrdered.indexOf(currentCode);
    const prevCode = curIdx > 0 ? allCodesOrdered[curIdx - 1] : null;
    const nextCode = curIdx < allCodesOrdered.length - 1 ? allCodesOrdered[curIdx + 1] : null;

    pagerMount.innerHTML = `
      <div class="lec-pager">
        <button type="button" class="pager-btn" ${prevCode ? `data-lec="${prevCode}"` : "disabled"}>
          ${prevCode ? `上一讲：${esc(prevCode)} ${esc(KB.chapters[prevCode].title)}` : "已是第一讲"}
        </button>
        <button type="button" class="pager-btn" ${nextCode ? `data-lec="${nextCode}"` : "disabled"}>
          ${nextCode ? `下一讲：${esc(nextCode)} ${esc(KB.chapters[nextCode].title)}` : "已是最后一讲"}
        </button>
      </div>
    `;
  }

  function renderDiagramsGrid(diags) {
    if (!diags || !diags.length) return "";
    return `
      <div class="diagrams-grid">
        ${diags
          .map(
            (d) => `
          <figure class="diag-card" tabindex="0" role="button" data-zoom-src="${esc(d.src)}" data-zoom-cap="${esc(d.caption)}（课件 ${esc(d.code)} P${d.page}）">
            <div class="diag-plate">
              <img src="${esc(d.src)}" alt="${esc(d.caption)}" width="${d.width}" height="${d.height}" loading="lazy">
            </div>
            <figcaption class="diag-cap">
              <span>${esc(d.caption)}</span>
              <span class="diag-ref">${esc(d.code)} P${d.page}</span>
            </figcaption>
          </figure>`
          )
          .join("")}
      </div>
    `;
  }

  function renderVisualBlock(b) {
    let widgetHtml = "";
    if (b.type === "flow") {
      widgetHtml = `
        <div class="vflow-grid">
          ${b.steps
            .map(
              (st) => `
            <div class="vflow-step ${st.red ? "is-red" : ""}">
              <span class="vflow-k">${esc(st.k)}</span>
              <div class="vflow-t">${esc(st.t)}</div>
              <div class="vflow-d">${formatHighlights(st.d)}</div>
            </div>`
            )
            .join("")}
        </div>`;
    } else if (b.type === "compare") {
      widgetHtml = `
        <div class="vcompare-grid">
          ${b.cols
            .map(
              (c) => `
            <div class="vcompare-col">
              <div class="vcompare-head">
                <h4 class="vcompare-h">${esc(c.h)}</h4>
                <span class="vcompare-tag">${esc(c.badge || "")}</span>
              </div>
              <ul class="vcompare-list">
                ${c.items.map((it) => `<li>${formatHighlights(it)}</li>`).join("")}
              </ul>
            </div>`
            )
            .join("")}
        </div>`;
    } else if (b.type === "metrics") {
      widgetHtml = `
        <div class="vmetrics-grid">
          ${b.items
            .map(
              (m) => `
            <div class="vmetric-card">
              <span class="vmetric-k">${esc(m.k)}</span>
              <div class="vmetric-v">${esc(m.v)}</div>
              <div class="vmetric-d">${formatHighlights(m.d)}</div>
            </div>`
            )
            .join("")}
        </div>`;
    }

    return `
      <section class="vblock">
        <h3 class="vblock-title">${esc(b.title)}</h3>
        ${widgetHtml}
        ${renderDiagramsGrid(b.diagrams)}
      </section>
    `;
  }

  modPillsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mod]");
    if (!b) return;
    const mod = KB.modules.find((m) => m.id === b.getAttribute("data-mod"));
    if (mod && mod.ppts.length) selectLecture(mod.ppts[0], false);
  });

  document.getElementById("chapter-studio").addEventListener("click", (e) => {
    const lecBtn = e.target.closest("[data-lec]");
    if (lecBtn) {
      selectLecture(lecBtn.getAttribute("data-lec"), true);
      return;
    }
    const qCta = e.target.closest("[data-open-quizset]");
    if (qCta) {
      const targetSet = qCta.getAttribute("data-open-quizset");
      quizSetSelect.value = targetSet;
      qState.set = targetSet;
      qState.type = "ALL";
      syncQTypeButtons();
      qState.idx = 0;
      rebuildQuizList();
      switchView("quiz");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const zoomCard = e.target.closest("[data-zoom-src]");
    if (zoomCard) {
      openDiagramModal(zoomCard.getAttribute("data-zoom-src"), zoomCard.getAttribute("data-zoom-cap"));
    }
  });

  document.getElementById("chapter-studio").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const zoomCard = e.target.closest("[data-zoom-src]");
      if (zoomCard) {
        e.preventDefault();
        openDiagramModal(zoomCard.getAttribute("data-zoom-src"), zoomCard.getAttribute("data-zoom-cap"));
      }
    }
  });

  redChk.addEventListener("change", () => {
    redOnly = redChk.checked;
    renderStudio();
  });

  // ==================== LIGHTBOX MODAL ====================
  const diagDlg = document.getElementById("diagram-dialog");
  const dlgImgEl = document.getElementById("dlg-img-el");
  const dlgImgTitle = document.getElementById("dlg-img-title");

  function openDiagramModal(src, title) {
    dlgImgEl.src = src;
    dlgImgEl.alt = title;
    dlgImgTitle.textContent = title;
    diagDlg.showModal();
  }

  document.getElementById("dlg-img-close").addEventListener("click", () => diagDlg.close());
  diagDlg.addEventListener("click", (e) => {
    if (e.target === diagDlg) diagDlg.close();
  });

  // ==================== PART 2: ZEN QUIZ ENGINE ====================
  const quizSetSelect = document.getElementById("quiz-set-select");
  const quizTypeGroup = document.getElementById("quiz-type-group");
  const memorizeBtn = document.getElementById("memorize-toggle");
  const shuffleBtn = document.getElementById("shuffle-toggle");
  const openSheetBtn = document.getElementById("open-sheet-btn");
  const progressPill = document.getElementById("quiz-progress-pill");
  const quizCardMount = document.getElementById("quiz-card-mount");

  const sheetDlg = document.getElementById("sheet-dialog");
  const sheetCellsMount = document.getElementById("sheet-cells-mount");
  const sheetStatsText = document.getElementById("sheet-stats-text");

  // Populate 13 sets
  const setMap = {};
  const setOrder = [];
  QB.forEach((q) => {
    if (!setMap[q.set]) {
      setOrder.push(q.set);
      setMap[q.set] = 0;
    }
    setMap[q.set]++;
  });
  setOrder.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = `${s}（${setMap[s]}题）`;
    quizSetSelect.appendChild(opt);
  });

  const qState = {
    set: "ALL",
    type: "ALL",
    memorize: false,
    shuffled: false,
    order: QB.map((q) => q.id),
    list: [...QB],
    idx: 0,
    multiDraft: {},
    blankDraft: {}
  };

  function rebuildQuizList() {
    const byId = {};
    QB.forEach((q) => (byId[q.id] = q));
    qState.list = qState.order
      .map((id) => byId[id])
      .filter((q) => {
        if (qState.set !== "ALL" && q.set !== qState.set) return false;
        if (qState.type === "STAR") return Boolean(store.starred[q.id]);
        if (qState.type !== "ALL" && q.type !== qState.type) return false;
        return true;
      });
    if (qState.idx >= qState.list.length) qState.idx = 0;
  }

  function normText(s) {
    return String(s || "")
      .trim()
      .toLowerCase()
      .replace(/[\s（）()，,。.;；]/g, "");
  }

  function gradeBlanks(q, arr) {
    return q.blanks.every((syns, i) => {
      const u = normText(arr[i] || "");
      return u && syns.some((a) => normText(a) === u);
    });
  }

  function parsePptCode(ref) {
    const m = String(ref || "").match(/PPT\s+(\d+-\d+)/);
    return m ? m[1] : null;
  }

  function renderQuiz() {
    const len = qState.list.length;
    progressPill.textContent = len ? `${qState.idx + 1} / ${len}` : "0 / 0";

    if (!len) {
      quizCardMount.innerHTML = `
        <div class="zen-qcard" style="text-align:center;color:var(--ink-muted);">
          当前筛选下暂无题目，可切换题型或作业章节。
        </div>`;
      return;
    }

    const q = qState.list[qState.idx];
    const rec = store.answers[q.id];
    const isMem = qState.memorize;
    const revealed = isMem || Boolean(rec);
    const starred = Boolean(store.starred[q.id]);
    const pct = Math.round(((qState.idx + 1) / len) * 100);
    const pptCode = parsePptCode(q.pptRef);

    let bodyHtml = "";
    if (q.type === "单选题" || q.type === "判断题" || q.type === "多选题") {
      const rightSet = new Set(
        q.type === "判断题"
          ? [q.answer === "对" ? "A" : q.answer === "错" ? "B" : q.answer]
          : String(q.answer).split("")
      );
      const pickedSet = new Set(
        rec ? rec.keys : qState.multiDraft[q.id] ? Array.from(qState.multiDraft[q.id]) : []
      );

      bodyHtml += `<div class="zen-options">`;
      q.options.forEach((opt) => {
        const isRight = rightSet.has(opt.key) || (q.type === "判断题" && opt.text === q.answer);
        const isPicked = pickedSet.has(opt.key);
        let cls = "zen-opt";
        let stateHtml = "";

        if (revealed) {
          if (isMem) {
            if (isRight) {
              cls += " is-right";
              stateHtml = `<span class="zen-opt-state" style="color:var(--ok-green)">正确答案</span>`;
            }
          } else if (isRight && isPicked) {
            cls += " is-right";
            stateHtml = `<span class="zen-opt-state" style="color:var(--ok-green)">选对</span>`;
          } else if (!isRight && isPicked) {
            cls += " is-wrong";
            stateHtml = `<span class="zen-opt-state" style="color:var(--signal-red)">误选</span>`;
          } else if (isRight && !isPicked) {
            cls += " is-missed";
            stateHtml = `<span class="zen-opt-state" style="color:var(--ok-green)">漏选</span>`;
          }
        } else if (isPicked) {
          cls += " picked";
        }

        bodyHtml += `
          <button type="button" class="${cls}" data-opt-key="${esc(opt.key)}" ${revealed ? "disabled" : ""}>
            <span class="zen-opt-letter">${esc(opt.key)}</span>
            <span>${esc(opt.text)}</span>
            ${stateHtml}
          </button>`;
      });
      bodyHtml += `</div>`;

      if (q.type === "多选题" && !revealed) {
        bodyHtml += `<div><button type="button" class="zen-submit-btn" id="submit-multi-btn">确认答案</button></div>`;
      }
    } else if (q.type === "填空题") {
      const vals = rec ? rec.blanks : qState.blankDraft[q.id] || q.blanks.map(() => "");
      bodyHtml += `<div class="zen-blanks">`;
      q.blanks.forEach((syns, i) => {
        const v = isMem ? syns.join(" / ") : vals[i] || "";
        let cls = "zen-blank-inp";
        if (isMem) cls += " is-right";
        else if (rec) {
          const ok = syns.some((a) => normText(a) === normText(v));
          cls += ok ? " is-right" : " is-wrong";
        }
        bodyHtml += `
          <div class="zen-blank-row">
            <label for="zblank-${i}">第 ${i + 1} 空</label>
            <input type="text" id="zblank-${i}" class="${cls}" data-bidx="${i}" value="${esc(v)}" placeholder="填写答案..." ${revealed ? "readonly" : ""}>
          </div>`;
      });
      bodyHtml += `</div>`;
      if (!revealed) {
        bodyHtml += `
          <div style="display:flex;gap:10px;">
            <button type="button" class="zen-submit-btn" id="submit-blank-btn">核对答案</button>
            <button type="button" class="subtle-btn" id="show-blank-btn">直接看解析</button>
          </div>`;
      }
    }

    let explainHtml = "";
    if (revealed) {
      const ansStr =
        q.type === "填空题"
          ? q.blanks.map((b, i) => `(${i + 1}) ${b.join(" / ")}`).join(" ； ")
          : q.answer;
      const verdictText = isMem
        ? `标准答案：${ansStr}`
        : rec.ok
        ? `回答正确 · 标准答案：${ansStr}`
        : `回答有误 · 标准答案：${ansStr}`;

      explainHtml = `
        <div class="zen-explain">
          <div class="zen-exp-top">
            <span class="zen-verdict ${!isMem && !rec.ok ? "err" : ""}">${esc(verdictText)}</span>
            ${
              pptCode
                ? `<button type="button" class="subtle-btn" data-back-ppt="${pptCode}">查看课件图解（${esc(q.pptRef)}）</button>`
                : ""
            }
          </div>
          <p class="zen-exp-body">${formatHighlights(q.explanation)}</p>
        </div>`;
    }

    quizCardMount.innerHTML = `
      <article class="zen-qcard">
        <div class="zen-progress-track"><div class="zen-progress-bar" style="width:${pct}%"></div></div>
        <div class="zen-qmeta">
          <span>第 ${qState.idx + 1} 题 / 共 ${len} 题 · ${esc(q.type)} · ${esc(q.set)}</span>
          <button type="button" class="zen-star ${starred ? "starred" : ""}" id="star-cur-btn">
            ${starred ? "★ 已收藏" : "☆ 收藏本题"}
          </button>
        </div>
        <h2 class="zen-stem">${esc(q.stem)}</h2>
        ${bodyHtml}
        ${explainHtml}
        <div class="zen-footer">
          <div style="display:flex;gap:10px;">
            <button type="button" class="subtle-btn" id="prev-q-btn" ${qState.idx === 0 ? "disabled" : ""}>上一题</button>
            <button type="button" class="subtle-btn" id="next-q-btn" ${qState.idx >= len - 1 ? "disabled" : ""}>下一题</button>
          </div>
          ${rec && !isMem ? `<button type="button" class="subtle-btn" id="retry-q-btn">重做本题</button>` : ""}
        </div>
      </article>
    `;
  }

  function gradeCurrentChoice(q, keys) {
    let rightKeys;
    if (q.type === "判断题") {
      const ro = q.options.find((o) => o.text === q.answer) || { key: q.answer === "对" ? "A" : "B" };
      rightKeys = [ro.key];
    } else {
      rightKeys = String(q.answer).split("").sort();
    }
    const sorted = [...keys].sort();
    const ok = sorted.length === rightKeys.length && sorted.every((k, i) => k === rightKeys[i]);
    store.answers[q.id] = { keys: sorted, ok };
    saveStore();
    renderQuiz();
  }

  quizCardMount.addEventListener("click", (e) => {
    if (!qState.list.length) return;
    const q = qState.list[qState.idx];

    const optBtn = e.target.closest("[data-opt-key]");
    if (optBtn && !optBtn.disabled) {
      const k = optBtn.getAttribute("data-opt-key");
      if (q.type === "单选题" || q.type === "判断题") {
        gradeCurrentChoice(q, [k]);
      } else if (q.type === "多选题") {
        if (!qState.multiDraft[q.id]) qState.multiDraft[q.id] = new Set();
        if (qState.multiDraft[q.id].has(k)) qState.multiDraft[q.id].delete(k);
        else qState.multiDraft[q.id].add(k);
        renderQuiz();
      }
      return;
    }

    if (e.target.closest("#submit-multi-btn")) {
      const picked = qState.multiDraft[q.id] ? Array.from(qState.multiDraft[q.id]) : [];
      if (picked.length) gradeCurrentChoice(q, picked);
      return;
    }

    if (e.target.closest("#submit-blank-btn") || e.target.closest("#show-blank-btn")) {
      const inps = quizCardMount.querySelectorAll(".zen-blank-inp");
      const vals = Array.from(inps).map((el) => el.value);
      store.answers[q.id] = { blanks: vals, ok: gradeBlanks(q, vals) };
      saveStore();
      renderQuiz();
      return;
    }

    if (e.target.closest("#prev-q-btn") && qState.idx > 0) {
      qState.idx--;
      renderQuiz();
      return;
    }
    if (e.target.closest("#next-q-btn") && qState.idx < qState.list.length - 1) {
      qState.idx++;
      renderQuiz();
      return;
    }
    if (e.target.closest("#retry-q-btn")) {
      delete store.answers[q.id];
      delete qState.multiDraft[q.id];
      delete qState.blankDraft[q.id];
      saveStore();
      renderQuiz();
      return;
    }
    if (e.target.closest("#star-cur-btn")) {
      store.starred[q.id] = !store.starred[q.id];
      saveStore();
      renderQuiz();
      return;
    }
    const backPpt = e.target.closest("[data-back-ppt]");
    if (backPpt) {
      selectLecture(backPpt.getAttribute("data-back-ppt"), true);
    }
  });

  quizCardMount.addEventListener("input", (e) => {
    const inp = e.target.closest(".zen-blank-inp");
    if (inp && qState.list.length) {
      const q = qState.list[qState.idx];
      const idx = Number(inp.getAttribute("data-bidx"));
      if (!qState.blankDraft[q.id]) qState.blankDraft[q.id] = [];
      qState.blankDraft[q.id][idx] = inp.value;
    }
  });

  quizSetSelect.addEventListener("change", () => {
    qState.set = quizSetSelect.value;
    qState.idx = 0;
    rebuildQuizList();
    renderQuiz();
  });

  function syncQTypeButtons() {
    quizTypeGroup.querySelectorAll(".qtype-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-qtype") === qState.type);
    });
  }

  quizTypeGroup.addEventListener("click", (e) => {
    const b = e.target.closest("[data-qtype]");
    if (!b) return;
    qState.type = b.getAttribute("data-qtype");
    qState.idx = 0;
    syncQTypeButtons();
    rebuildQuizList();
    renderQuiz();
  });

  memorizeBtn.addEventListener("click", () => {
    qState.memorize = !qState.memorize;
    memorizeBtn.setAttribute("aria-pressed", String(qState.memorize));
    renderQuiz();
  });

  shuffleBtn.addEventListener("click", () => {
    qState.shuffled = !qState.shuffled;
    shuffleBtn.setAttribute("aria-pressed", String(qState.shuffled));
    if (qState.shuffled) {
      const arr = QB.map((q) => q.id);
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      qState.order = arr;
    } else {
      qState.order = QB.map((q) => q.id);
    }
    qState.idx = 0;
    rebuildQuizList();
    renderQuiz();
  });

  // Answer sheet drawer dialog
  openSheetBtn.addEventListener("click", () => {
    let done = 0, ok = 0;
    qState.list.forEach((q) => {
      const r = store.answers[q.id];
      if (r) {
        done++;
        if (r.ok) ok++;
      }
    });
    sheetStatsText.textContent = done ? `已答 ${done} 题 · 正确率 ${Math.round((ok / done) * 100)}%` : "尚未作答";
    sheetCellsMount.innerHTML = qState.list
      .map((q, i) => {
        const r = store.answers[q.id];
        let cls = "scell";
        if (i === qState.idx) cls += " cur";
        if (r) cls += r.ok ? " ok" : " err";
        return `<button type="button" class="${cls}" data-jump-qidx="${i}">${i + 1}</button>`;
      })
      .join("");
    sheetDlg.showModal();
  });

  sheetCellsMount.addEventListener("click", (e) => {
    const b = e.target.closest("[data-jump-qidx]");
    if (b) {
      qState.idx = Number(b.getAttribute("data-jump-qidx"));
      sheetDlg.close();
      renderQuiz();
    }
  });

  document.getElementById("sheet-dlg-close").addEventListener("click", () => sheetDlg.close());
  sheetDlg.addEventListener("click", (e) => {
    if (e.target === sheetDlg) sheetDlg.close();
  });

  document.getElementById("reset-quiz-btn").addEventListener("click", () => {
    if (!window.confirm("确定清空本次刷题作答记录以便重练吗？")) return;
    store.answers = {};
    qState.multiDraft = {};
    qState.blankDraft = {};
    saveStore();
    sheetDlg.close();
    renderQuiz();
  });

  // ==================== GLOBAL SEARCH (Ctrl+K) ====================
  const searchDlg = document.getElementById("search-dialog");
  const searchInp = document.getElementById("global-search-input");
  const searchResMount = document.getElementById("search-results-mount");

  function openSearch() {
    searchDlg.showModal();
    searchInp.focus();
    renderSearchResults(searchInp.value);
  }

  document.getElementById("search-open-btn").addEventListener("click", openSearch);
  document.getElementById("search-dlg-close").addEventListener("click", () => searchDlg.close());
  searchDlg.addEventListener("click", (e) => {
    if (e.target === searchDlg) searchDlg.close();
  });

  function renderSearchResults(kw) {
    const q = kw.trim().toLowerCase();
    if (!q) {
      searchResMount.innerHTML = `<div style="padding:18px;color:var(--ink-muted);font-size:0.88rem;">输入关键词即可跨 17 讲课件标红考点与 134 道真题瞬时检索。</div>`;
      return;
    }
    const hits = [];
    Object.values(KB.chapters).forEach((ch) => {
      ch.reds.forEach((r) => {
        if (r.label.toLowerCase().includes(q) || r.val.toLowerCase().includes(q) || ch.title.toLowerCase().includes(q)) {
          hits.push({
            kind: `PPT ${ch.code} 标红重点 (${r.page})`,
            main: `${r.label}：${r.val.replace(/【|】/g, "")}`,
            action: () => selectLecture(ch.code, true)
          });
        }
      });
    });
    QB.forEach((item) => {
      if (item.stem.toLowerCase().includes(q) || item.explanation.toLowerCase().includes(q)) {
        hits.push({
          kind: `真题 · ${item.type} · ${item.set}`,
          main: item.stem,
          action: () => {
            qState.set = "ALL";
            quizSetSelect.value = "ALL";
            qState.type = "ALL";
            syncQTypeButtons();
            rebuildQuizList();
            const pos = qState.list.findIndex((x) => x.id === item.id);
            qState.idx = pos >= 0 ? pos : 0;
            switchView("quiz");
          }
        });
      }
    });

    const top = hits.slice(0, 18);
    searchResMount.innerHTML = top.length
      ? top
          .map(
            (h, idx) => `
          <button type="button" class="sres-item" data-sres-idx="${idx}">
            <span class="sres-kind">${esc(h.kind)}</span>
            <span class="sres-main">${esc(h.main)}</span>
          </button>`
          )
          .join("")
      : `<div style="padding:18px;color:var(--ink-muted);font-size:0.88rem;">未找到与“${esc(kw)}”匹配的考点或题目。</div>`;

    searchResMount._hits = top;
  }

  searchInp.addEventListener("input", () => renderSearchResults(searchInp.value));
  searchResMount.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sres-idx]");
    if (b && searchResMount._hits) {
      const h = searchResMount._hits[Number(b.getAttribute("data-sres-idx"))];
      searchDlg.close();
      if (h) h.action();
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
      return;
    }
    if (diagDlg.open || sheetDlg.open || searchDlg.open || viewQuiz.hidden || !qState.list.length) return;

    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") {
      if (e.key === "Enter" && document.activeElement.classList.contains("zen-blank-inp")) {
        e.preventDefault();
        const sb = document.getElementById("submit-blank-btn");
        if (sb) sb.click();
      }
      return;
    }

    const q = qState.list[qState.idx];
    const rec = store.answers[q.id];

    if (e.key === "ArrowLeft" && qState.idx > 0) {
      e.preventDefault();
      qState.idx--;
      renderQuiz();
    } else if (e.key === "ArrowRight" && qState.idx < qState.list.length - 1) {
      e.preventDefault();
      qState.idx++;
      renderQuiz();
    } else if (!rec && !qState.memorize) {
      const map = { "1": "A", "2": "B", "3": "C", "4": "D", a: "A", b: "B", c: "C", d: "D" };
      const k = map[e.key.toLowerCase()];
      if (k) {
        const btn = quizCardMount.querySelector(`[data-opt-key="${k}"]`);
        if (btn) {
          e.preventDefault();
          btn.click();
        }
      } else if (e.key === "Enter" && q.type === "多选题") {
        const sm = document.getElementById("submit-multi-btn");
        if (sm) {
          e.preventDefault();
          sm.click();
        }
      }
    } else if ((rec || qState.memorize) && e.key === "Enter" && qState.idx < qState.list.length - 1) {
      e.preventDefault();
      qState.idx++;
      renderQuiz();
    }
  });

  // Initial render
  renderStudio();
})();
