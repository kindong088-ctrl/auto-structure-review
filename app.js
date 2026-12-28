/**
 * Auto Structure & Principles Review — Showroom Application Controller (v3)
 * - Strictly 2 Modules: 知识图解与串联 (17 Mentor-Guided Lectures + 18 Interactive Animations + Annotated Formulas)
 *                       真题练习 (134 Uniform Questions + Option-Origin Confetti Cannon & Combo Streak)
 * - Zero page numbers · Offline LaTeX-to-HTML Math Renderer · View Transitions + Focus Routing
 */
(function () {
  'use strict';

  const KB = window.KNOWLEDGE_BASE;
  const QB = window.QUESTION_BANK || [];
  const CHAPTER_ORDER = KB.modules.flatMap((m) => m.ppts);

  const state = {
    view: 'knowledge', // 'knowledge' | 'quiz'
    chainId: KB.masterChains[0].id,
    chapterCode: '1-1',
    quizSet: 'ALL',
    quizType: 'ALL',
    quizMode: 'card', // 'card' | 'list'
    shuffledIds: null,
    currentIdx: 0,
    answers: {}, // { [qId]: { userVal, isCorrect } }
    multiDraft: {}, // { [qId]: Set<string> }
    combo: 0,
    bestCombo: 0
  };

  try {
    const saved = JSON.parse(localStorage.getItem('szpu_auto_v3_state') || '{}');
    if (saved.chapterCode && KB.chapters[saved.chapterCode]) state.chapterCode = saved.chapterCode;
    if (saved.answers && typeof saved.answers === 'object') state.answers = saved.answers;
    if (typeof saved.bestCombo === 'number') state.bestCombo = saved.bestCombo;
  } catch (_) {}

  function persist() {
    try {
      localStorage.setItem(
        'szpu_auto_v3_state',
        JSON.stringify({
          chapterCode: state.chapterCode,
          answers: state.answers,
          bestCombo: state.bestCombo
        })
      );
    } catch (_) {}
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** Highlights 【...】 PPT red-highlighted phrases in Porsche Guards Red */
  function formatRedText(str) {
    return esc(str).replace(/【([^】]+)】/g, '<span class="hl-red">$1</span>');
  }

  /** Smooth SPA View Transition wrapper with concurrency safety & programmatic focus routing */
  let activeVT = null;
  function runTransition(updateFn, focusEl) {
    if (document.startViewTransition) {
      if (activeVT && typeof activeVT.skipTransition === 'function') {
        try { activeVT.skipTransition(); } catch (_) {}
      }
      const vt = document.startViewTransition(() => {
        updateFn();
      });
      activeVT = vt;
      vt.finished.finally(() => {
        if (activeVT === vt) activeVT = null;
        if (focusEl && !focusEl.hidden) focusEl.focus({ preventScroll: true });
      });
    } else {
      updateFn();
      if (focusEl && !focusEl.hidden) focusEl.focus({ preventScroll: true });
    }
  }

  // =========================================================================
  // OFFLINE TEXTBOOK MATH RENDERER (Converts LaTeX to clean semantic HTML)
  // =========================================================================
  const LATEX_SYMBOLS = {
    '\\varepsilon': 'ε',
    '\\varphi': 'φ',
    '\\alpha': 'α',
    '\\beta': 'β',
    '\\gamma': 'γ',
    '\\delta': 'δ',
    '\\theta': 'θ',
    '\\lambda': 'λ',
    '\\eta': 'η',
    '\\omega': 'ω',
    '\\rho': 'ρ',
    '\\mu': 'μ',
    '\\sum': '∑',
    '\\cdot': '·',
    '\\times': '×',
    '\\le': '≤',
    '\\ge': '≥',
    '\\circ': '°',
    '\\%': '%',
    '\\lg': 'lg'
  };

  function readBraced(s, idx) {
    if (s[idx] !== '{') return { content: s[idx] || '', next: idx + 1 };
    let depth = 0;
    let i = idx;
    for (; i < s.length; i++) {
      if (s[i] === '{') depth++;
      else if (s[i] === '}') {
        depth--;
        if (depth === 0) {
          return { content: s.slice(idx + 1, i), next: i + 1 };
        }
      }
    }
    return { content: s.slice(idx + 1), next: s.length };
  }

  function parseLatex(src) {
    let out = '';
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (ch === '\\') {
        if (src[i + 1] === ' ') {
          out += '&nbsp;';
          i += 2;
          continue;
        }
        if (src[i + 1] === '%') {
          out += '%';
          i += 2;
          continue;
        }
        const m = src.slice(i).match(/^\\[a-zA-Z]+/);
        if (!m) {
          out += esc(src[i + 1] || '');
          i += 2;
          continue;
        }
        const cmd = m[0];
        i += cmd.length;
        while (src[i] === ' ' && (cmd === '\\frac' || cmd === '\\text' || cmd === '\\sqrt' || cmd === '\\underbrace')) i++;

        if (cmd === '\\frac') {
          const num = readBraced(src, i);
          const den = readBraced(src, num.next);
          i = den.next;
          out += `<span class="m-frac"><span class="m-num">${parseLatex(num.content)}</span><span class="m-den">${parseLatex(den.content)}</span></span>`;
        } else if (cmd === '\\sqrt') {
          const rad = readBraced(src, i);
          i = rad.next;
          out += `<span class="m-sqrt"><span class="m-rad">√</span><span class="m-radicand">${parseLatex(rad.content)}</span></span>`;
        } else if (cmd === '\\text') {
          const txt = readBraced(src, i);
          i = txt.next;
          out += `<span class="m-txt">${esc(txt.content)}</span>`;
        } else if (cmd === '\\underbrace') {
          const top = readBraced(src, i);
          let nextIdx = top.next;
          while (src[nextIdx] === ' ') nextIdx++;
          let botHtml = '';
          if (src[nextIdx] === '_') {
            const bot = readBraced(src, nextIdx + 1);
            botHtml = parseLatex(bot.content);
            nextIdx = bot.next;
          }
          i = nextIdx;
          out += `<span class="m-ubrace"><span class="m-ub-top">${parseLatex(top.content)}</span><span class="m-ub-bot">${botHtml}</span></span>`;
        } else if (cmd === '\\quad') {
          out += '<span class="m-sep"></span>';
        } else if (cmd === '\\Big' || cmd === '\\left' || cmd === '\\right') {
          // Next delimiter char renders naturally
        } else if (LATEX_SYMBOLS[cmd]) {
          out += LATEX_SYMBOLS[cmd];
        } else {
          out += esc(cmd.slice(1));
        }
      } else if (ch === '_') {
        const sub = readBraced(src, i + 1);
        i = sub.next;
        out += `<sub>${parseLatex(sub.content)}</sub>`;
      } else if (ch === '^') {
        if (src.slice(i + 1).startsWith('\\circ')) {
          out += '°';
          i += 6;
        } else {
          const sup = readBraced(src, i + 1);
          i = sup.next;
          out += `<sup>${parseLatex(sup.content)}</sup>`;
        }
      } else if (ch === '{' || ch === '}') {
        i++;
      } else {
        out += esc(ch);
        i++;
      }
    }
    return out;
  }

  function renderMathHTML(latex) {
    return `<div class="math-expr">${parseLatex(latex)}</div>`;
  }

  // =========================================================================
  // VIEW SWITCHING (Part 1 Knowledge <-> Part 2 Quiz)
  // =========================================================================
  const tabKnowledge = document.getElementById('tab-knowledge');
  const tabQuiz = document.getElementById('tab-quiz');
  const viewKnowledge = document.getElementById('view-knowledge');
  const viewQuiz = document.getElementById('view-quiz');
  const searchBox = document.getElementById('knowledge-search-box');
  const quizHudPill = document.getElementById('quiz-hud-pill');

  function switchView(targetView, opts = {}) {
    const apply = () => {
      state.view = targetView;
      const isK = targetView === 'knowledge';
      tabKnowledge.classList.toggle('active', isK);
      tabQuiz.classList.toggle('active', !isK);
      viewKnowledge.hidden = !isK;
      viewQuiz.hidden = isK;
      searchBox.hidden = !isK;
      quizHudPill.hidden = isK;

      if (isK) {
        if (opts.chapterCode) selectChapter(opts.chapterCode, false);
      } else {
        if (opts.quizSet !== undefined) {
          state.quizSet = opts.quizSet;
          state.quizType = 'ALL';
          state.shuffledIds = null;
          state.currentIdx = 0;
          document.getElementById('quiz-set-select').value = state.quizSet;
          document.querySelectorAll('[data-qtype]').forEach((x) =>
            x.classList.toggle('active', x.dataset.qtype === 'ALL')
          );
        }
        renderQuizAll();
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    runTransition(apply, targetView === 'knowledge' ? viewKnowledge : viewQuiz);
  }

  tabKnowledge.addEventListener('click', () => switchView('knowledge'));
  tabQuiz.addEventListener('click', () => switchView('quiz'));

  // =========================================================================
  // PART 1: KNOWLEDGE CHAINS, SIDEBAR & MENTOR-GUIDED LECTURE STAGE
  // =========================================================================
  function renderChains() {
    const tabsEl = document.getElementById('chain-tabs');
    const leadEl = document.getElementById('chain-lead');
    const nodesEl = document.getElementById('chain-nodes');
    const activeChain = KB.masterChains.find((c) => c.id === state.chainId) || KB.masterChains[0];

    tabsEl.innerHTML = KB.masterChains
      .map(
        (c) => `
      <button type="button" role="tab" aria-selected="${c.id === activeChain.id}"
              class="chain-tab ${c.id === activeChain.id ? 'active' : ''}" data-cid="${c.id}">
        ${esc(c.name)}
      </button>`
      )
      .join('');

    leadEl.textContent = activeChain.lead;

    nodesEl.innerHTML = activeChain.nodes
      .map(
        (n) => `
      <button type="button" class="chain-node" data-goto="${n.goto}">
        <div class="chain-node-head">
          <span class="chain-stage-pill">${esc(n.stage)}</span>
          <span class="chain-goto-tag">直达 ${esc(n.goto)} →</span>
        </div>
        <div class="chain-node-title">${esc(n.title)}</div>
        <div class="chain-compare-line"><strong>燃油：</strong>${esc(n.ice)}</div>
        <div class="chain-compare-line"><strong>电动/混动：</strong>${esc(n.nev)}</div>
      </button>`
      )
      .join('');

    tabsEl.querySelectorAll('[data-cid]').forEach((b) =>
      b.addEventListener('click', () => {
        state.chainId = b.dataset.cid;
        renderChains();
      })
    );
    nodesEl.querySelectorAll('[data-goto]').forEach((b) =>
      b.addEventListener('click', () => selectChapter(b.dataset.goto, true))
    );
  }

  function renderSidebar() {
    const listEl = document.getElementById('chapter-nav-list');
    const mobSel = document.getElementById('mobile-chapter-select');

    listEl.innerHTML = KB.modules
      .map(
        (m) => `
      <div class="mod-group">
        <p class="mod-group-title">${esc(m.name)}</p>
        ${m.ppts
          .map((code) => {
            const ch = KB.chapters[code];
            return `
          <button type="button" class="chap-btn ${code === state.chapterCode ? 'active' : ''}" data-code="${code}">
            <span class="chap-code">${esc(code)}</span>
            <span>${esc(ch.title)}</span>
          </button>`;
          })
          .join('')}
      </div>`
      )
      .join('');

    mobSel.innerHTML = CHAPTER_ORDER.map((code) => {
      const ch = KB.chapters[code];
      return `<option value="${code}" ${code === state.chapterCode ? 'selected' : ''}>${esc(code)} · ${esc(ch.title)}</option>`;
    }).join('');

    listEl.querySelectorAll('[data-code]').forEach((b) =>
      b.addEventListener('click', () => selectChapter(b.dataset.code, false))
    );
    mobSel.onchange = () => selectChapter(mobSel.value, false);
  }

  function selectChapter(code, scrollToStage) {
    if (!KB.chapters[code]) return;
    const stageEl = document.getElementById('chapter-stage');
    const update = () => {
      state.chapterCode = code;
      persist();
      renderSidebar();
      renderChapterStage();
      if (scrollToStage) {
        stageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    runTransition(update, stageEl);
  }

  function renderDiagramsHTML(diagrams) {
    if (!diagrams || !diagrams.length) return '';
    return `
      <div class="diags-grid">
        ${diagrams
          .map(
            (d) => `
          <figure class="diag-card" tabindex="0" role="button" data-zoom-src="${esc(d.src)}" data-zoom-cap="${esc(d.caption)}" aria-label="点击放大查看图解：${esc(d.caption)}">
            <div class="diag-plate">
              <img src="${esc(d.src)}" alt="${esc(d.caption)}" loading="lazy" width="${d.width}" height="${d.height}" />
            </div>
            <figcaption class="diag-cap">
              <span>${esc(d.caption)}</span>
              <span class="diag-zoom-hint">放大查看</span>
            </figcaption>
          </figure>`
          )
          .join('')}
      </div>
    `;
  }

  function renderFormulasHTML(formulas) {
    if (!formulas || !formulas.length) return '';
    return `
      <h3 class="sec-heading"><span class="sec-dot"></span>核心工程公式与全字母物理释义</h3>
      <div class="formulas-stack">
        ${formulas
          .map(
            (f) => `
          <div class="formula-card">
            <div class="formula-head">
              <h4 class="formula-name">${esc(f.name)}</h4>
            </div>
            <p class="formula-desc">${esc(f.desc)}</p>
            <div class="formula-eq-box">
              ${renderMathHTML(f.latex)}
            </div>
            <div class="vars-grid">
              ${f.vars
                .map(
                  (v) => `
                <div class="var-item">
                  <div class="var-left">
                    <span class="var-sym">${esc(v.sym)}</span>
                    <span class="var-mean">${formatRedText(v.mean)}</span>
                  </div>
                  <span class="var-unit">${esc(v.unit)}</span>
                </div>`
                )
                .join('')}
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;
  }

  function renderChapterStage() {
    const stageEl = document.getElementById('chapter-stage');
    const ch = KB.chapters[state.chapterCode];
    const idx = CHAPTER_ORDER.indexOf(ch.code);
    const prevCode = idx > 0 ? CHAPTER_ORDER[idx - 1] : null;
    const nextCode = idx < CHAPTER_ORDER.length - 1 ? CHAPTER_ORDER[idx + 1] : null;

    stageEl.innerHTML = `
      <header class="stage-header">
        <div class="stage-title-row">
          <span class="stage-code-pill">${esc(ch.code)}</span>
          <h1 class="stage-title">${esc(ch.title)}</h1>
        </div>
        <button type="button" class="stage-practice-btn" data-practice-set="${esc(ch.quizSet)}">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6.5 10.2l2.3 2.3 4.8-5" />
            <rect x="2.5" y="2.5" width="15" height="15" rx="3.5" />
          </svg>
          <span>练本讲配套真题</span>
        </button>
      </header>

      <!-- Teacher Engineering Pain-Point Lead-In -->
      <div class="mentor-box">
        <span class="mentor-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 2.5a5.5 5.5 0 0 1 3.5 9.7c-.6.5-1 1.2-1 2v.8h-5v-.8c0-.8-.4-1.5-1-2A5.5 5.5 0 0 1 10 2.5Z" />
            <path d="M8 17.5h4" />
          </svg>
        </span>
        <div class="mentor-body">
          <span class="mentor-tag">老师导学 · 工程引入</span>${esc(ch.mentorIntro)}
        </div>
      </div>

      <!-- PPT Red Highlights -->
      <h3 class="sec-heading"><span class="sec-dot is-red"></span>课件标红必背核心</h3>
      <div class="reds-grid">
        ${ch.reds
          .map(
            (r) => `
          <div class="red-card">
            <div class="red-card-title">
              <svg width="14" height="14" viewBox="0 0 20 20" fill="#FF3B30" aria-hidden="true"><circle cx="10" cy="10" r="6"/></svg>
              <span>${esc(r.label)}</span>
            </div>
            <p class="red-card-val">${formatRedText(r.val)}</p>
          </div>`
          )
          .join('')}
      </div>

      <!-- Dedicated Interactive Lecture Simulator (100% 17-Lecture Coverage) -->
      <div id="chapter-sim-container" class="chapter-sim-mount"></div>

      <!-- Engineering Formulas with Every Letter's Chinese Meaning -->
      ${renderFormulasHTML(ch.formulas)}

      <!-- Structured Knowledge Blocks + Teacher Pitfall Warnings + Cropped PPT Diagrams -->
      ${ch.blocks
        .map(
          (b) => `
        <section class="k-block">
          <h3 class="k-block-title">${esc(b.title)}</h3>
          ${
            b.mentorPitfall
              ? `
            <div class="mentor-box is-pitfall">
              <span class="mentor-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M10 3.2L2.6 16.2h14.8L10 3.2Z" />
                  <path d="M10 8.2v3.8M10 14.3h.01" />
                </svg>
              </span>
              <div class="mentor-body">
                <span class="mentor-tag">考场避坑点拨</span>${formatRedText(b.mentorPitfall)}
              </div>
            </div>`
              : ''
          }

          ${
            b.type === 'flow'
              ? `
            <div class="flow-grid">
              ${b.steps
                .map(
                  (s) => `
                <div class="flow-step ${s.red ? 'is-red' : ''}">
                  <span class="flow-k">${esc(s.k)}</span>
                  <div class="flow-t">${esc(s.t)}</div>
                  <p class="flow-d">${formatRedText(s.d)}</p>
                </div>`
                )
                .join('')}
            </div>`
              : `
            <div class="compare-grid">
              ${b.cols
                .map(
                  (col) => `
                <div class="compare-col">
                  <div class="compare-head">
                    <h4 class="compare-h">${esc(col.h)}</h4>
                    <span class="compare-badge">${esc(col.badge)}</span>
                  </div>
                  <ul class="compare-list">
                    ${col.items.map((it) => `<li>${formatRedText(it)}</li>`).join('')}
                  </ul>
                </div>`
                )
                .join('')}
            </div>`
          }

          ${renderDiagramsHTML(b.diagrams)}
        </section>`
        )
        .join('')}

      <!-- Teacher Handoff to Next Lecture -->
      <div class="mentor-box is-next">
        <span class="mentor-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 10h12M11.5 5.5L16 10l-4.5 4.5" />
          </svg>
        </span>
        <div class="mentor-body">
          <span class="mentor-tag">承上启下 · 串讲衔接</span>${esc(ch.mentorNext)}
        </div>
      </div>

      <footer class="stage-footer-nav">
        <button type="button" class="nav-step-btn" ${prevCode ? `data-nav="${prevCode}"` : 'disabled'}>
          ← 上一讲${prevCode ? `：${esc(prevCode)} ${esc(KB.chapters[prevCode].title)}` : ''}
        </button>
        <button type="button" class="stage-practice-btn" data-practice-set="${esc(ch.quizSet)}">
          去刷本讲配套真题 →
        </button>
        <button type="button" class="nav-step-btn" ${nextCode ? `data-nav="${nextCode}"` : 'disabled'}>
          下一讲${nextCode ? `：${esc(nextCode)} ${esc(KB.chapters[nextCode].title)}` : ''} →
        </button>
      </footer>
    `;

    // Mount dedicated chapter interactive animation
    if (window.AutoAnimations && ch.simId) {
      window.AutoAnimations.mountChapterSim(
        ch.simId,
        document.getElementById('chapter-sim-container')
      );
    }

    // Bind diagram lightbox zoom
    stageEl.querySelectorAll('[data-zoom-src]').forEach((card) => {
      const open = () => openLightbox(card.dataset.zoomSrc, card.dataset.zoomCap);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    // Bind Prev/Next lecture navigation
    stageEl.querySelectorAll('[data-nav]').forEach((btn) =>
      btn.addEventListener('click', () => selectChapter(btn.dataset.nav, true))
    );

    // Bind Jump to Practice
    stageEl.querySelectorAll('[data-practice-set]').forEach((btn) =>
      btn.addEventListener('click', () =>
        switchView('quiz', { quizSet: btn.dataset.practiceSet })
      )
    );
  }

  // =========================================================================
  // GLOBAL KNOWLEDGE SEARCH
  // =========================================================================
  function initSearch() {
    const input = document.getElementById('global-search');
    const dd = document.getElementById('search-dropdown');

    document.addEventListener('keydown', (e) => {
      if (
        e.key === '/' &&
        state.view === 'knowledge' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        input.focus();
      }
    });

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        dd.hidden = true;
        return;
      }
      const hits = [];
      for (const code of CHAPTER_ORDER) {
        const ch = KB.chapters[code];
        const pool = [
          ch.title,
          ch.mentorIntro,
          ...ch.reds.map((r) => `${r.label}：${r.val}`),
          ...ch.formulas.map((f) => `${f.name} ${f.vars.map((v) => v.sym + v.mean).join(' ')}`),
          ...ch.blocks.flatMap((b) => [
            b.title,
            b.mentorPitfall || '',
            ...(b.steps ? b.steps.map((s) => `${s.t} ${s.d}`) : []),
            ...(b.cols ? b.cols.flatMap((c) => c.items) : [])
          ])
        ];
        const matched = pool.find((line) => line.toLowerCase().includes(q));
        if (matched) {
          hits.push({
            code,
            title: `${code} ${ch.title}`,
            snip: matched.replace(/【|】/g, '').slice(0, 72)
          });
        }
      }

      if (!hits.length) {
        dd.innerHTML = `<div class="search-hit"><div class="search-hit-snip">未找到匹配考点，请尝试其他关键词</div></div>`;
      } else {
        dd.innerHTML = hits
          .slice(0, 8)
          .map(
            (h) => `
          <button type="button" class="search-hit" data-hit="${h.code}">
            <div class="search-hit-top"><span>${esc(h.title)}</span><span>查看 →</span></div>
            <div class="search-hit-snip">${esc(h.snip)}…</div>
          </button>`
          )
          .join('');
        dd.querySelectorAll('[data-hit]').forEach((b) =>
          b.addEventListener('click', () => {
            dd.hidden = true;
            input.value = '';
            selectChapter(b.dataset.hit, true);
          })
        );
      }
      dd.hidden = false;
    });

    document.addEventListener('click', (e) => {
      if (!searchBox.contains(e.target)) dd.hidden = true;
    });
  }

  // =========================================================================
  // NATIVE TOP-LAYER LIGHTBOX (<dialog closedby="any"> + Fallback)
  // =========================================================================
  const dialogEl = document.getElementById('lightbox-dialog');
  const dialogImg = document.getElementById('lightbox-img');
  const dialogCap = document.getElementById('lightbox-caption');

  function openLightbox(src, caption) {
    dialogImg.src = src;
    dialogImg.alt = caption;
    dialogCap.textContent = caption;
    if (typeof dialogEl.showModal === 'function') {
      dialogEl.showModal();
    }
  }

  document.getElementById('lightbox-close').addEventListener('click', () => dialogEl.close());

  // Mandatory fallback for browsers without declarative closedby="any" support
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialogEl.addEventListener('click', (event) => {
      if (event.target !== dialogEl) return;
      const rect = dialogEl.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialogEl.close();
    });
  }

  // =========================================================================
  // PART 2: UNIFORM 134-QUESTION PRACTICE ENGINE + CONFETTI & COMBO STREAK
  // =========================================================================
  const TYPE_LABELS = {
    single: '单选题',
    multiple: '多选题',
    boolean: '判断题',
    fill: '填空题'
  };

  function initQuizControls() {
    const sel = document.getElementById('quiz-set-select');
    const sets = [];
    const counts = {};
    QB.forEach((q) => {
      if (!counts[q.set]) {
        counts[q.set] = 0;
        sets.push(q.set);
      }
      counts[q.set]++;
    });

    sel.innerHTML =
      `<option value="ALL">全部 13 套课程作业（共 ${QB.length} 题）</option>` +
      sets.map((s) => `<option value="${esc(s)}">${esc(s)}（${counts[s]} 题）</option>`).join('');

    sel.addEventListener('change', () => {
      state.quizSet = sel.value;
      state.shuffledIds = null;
      state.currentIdx = 0;
      renderQuizAll();
    });

    document.querySelectorAll('[data-qtype]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.quizType = btn.dataset.qtype;
        state.shuffledIds = null;
        state.currentIdx = 0;
        document.querySelectorAll('[data-qtype]').forEach((x) => x.classList.toggle('active', x === btn));
        renderQuizAll();
      })
    );

    document.querySelectorAll('[data-qmode]').forEach((btn) =>
      btn.addEventListener('click', () => {
        state.quizMode = btn.dataset.qmode;
        document.querySelectorAll('[data-qmode]').forEach((x) => x.classList.toggle('active', x === btn));
        renderQuizAll();
      })
    );

    document.getElementById('btn-shuffle').addEventListener('click', () => {
      const list = getFilteredQuestions(false);
      const ids = list.map((q) => q.id);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      state.shuffledIds = ids;
      state.currentIdx = 0;
      renderQuizAll();
    });

    document.getElementById('btn-reset-quiz').addEventListener('click', () => {
      const list = getFilteredQuestions(true);
      list.forEach((q) => {
        delete state.answers[q.id];
        delete state.multiDraft[q.id];
      });
      state.combo = 0;
      state.currentIdx = 0;
      persist();
      updateComboBanner();
      renderQuizAll();
    });

    // Keyboard shortcuts in single-card quiz mode (IME safe)
    document.addEventListener('keydown', (e) => {
      if (state.view !== 'quiz' || state.quizMode !== 'card' || e.isComposing) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const list = getFilteredQuestions(true);
      if (!list.length) return;
      if (e.key === 'ArrowRight') {
        if (state.currentIdx < list.length - 1) {
          state.currentIdx++;
          renderQuizAll();
        }
      } else if (e.key === 'ArrowLeft') {
        if (state.currentIdx > 0) {
          state.currentIdx--;
          renderQuizAll();
        }
      }
    });
  }

  function getFilteredQuestions(applyShuffle) {
    let list = QB.filter((q) => {
      if (state.quizSet !== 'ALL' && q.set !== state.quizSet) return false;
      if (state.quizType !== 'ALL' && q.type !== state.quizType) return false;
      return true;
    });
    if (applyShuffle && state.shuffledIds) {
      const byId = new Map(list.map((q) => [q.id, q]));
      list = state.shuffledIds.map((id) => byId.get(id)).filter(Boolean);
    }
    return list;
  }

  function normalizeFill(s) {
    return String(s || '')
      .trim()
      .toLowerCase()
      .replace(/[\s，,。、；;（）()]/g, '');
  }

  function checkFillAnswer(userArr, ansDef) {
    if (!Array.isArray(ansDef) || userArr.length < ansDef.length) return false;
    for (let i = 0; i < ansDef.length; i++) {
      const u = normalizeFill(userArr[i]);
      if (!u) return false;
      const accepted = Array.isArray(ansDef[i]) ? ansDef[i] : [ansDef[i]];
      if (!accepted.some((cand) => normalizeFill(cand) === u)) return false;
    }
    return true;
  }

  function formatStandardAnswer(q) {
    if (q.type === '填空题' && Array.isArray(q.blanks)) {
      return q.blanks
        .map((slot, idx) => `空${idx + 1}：${Array.isArray(slot) ? slot.join(' / ') : slot}`)
        .join(' ； ');
    }
    if (Array.isArray(q.answer)) return q.answer.join('');
    return String(q.answer);
  }

  function recordResult(q, userVal, isCorrect, triggerEl) {
    state.answers[q.id] = { userVal, isCorrect };
    if (isCorrect) {
      state.combo += 1;
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      if (window.ConfettiFX) {
        window.ConfettiFX.burstFromElement(triggerEl, state.combo);
      }
    } else {
      state.combo = 0;
    }
    persist();
    updateComboBanner();
    renderQuizAll();
  }

  function updateComboBanner() {
    const banner = document.getElementById('combo-banner');
    const hudCombo = document.getElementById('hud-combo');
    hudCombo.textContent = `连对 ×${state.combo}`;

    if (state.combo < 2 || !window.ConfettiFX) {
      banner.hidden = true;
      return;
    }
    const meta = window.ConfettiFX.getComboMeta(state.combo);
    banner.hidden = false;
    banner.className = `combo-banner is-${meta.level} combo-pop`;
    banner.innerHTML = `
      <span class="combo-badge">${esc(meta.label)}</span>
      <span class="combo-tag">${esc(meta.tag)}</span>
    `;
  }

  function renderQuestionCardHTML(q, idx, total) {
    const rec = state.answers[q.id];
    const answered = Boolean(rec);

    let bodyHTML = '';
    if (q.type === '单选题' || q.type === '判断题') {
      const opts =
        q.type === '判断题'
          ? [
              { key: '对', text: '正确（对）' },
              { key: '错', text: '错误（错）' }
            ]
          : q.options;

      bodyHTML = `
        <div class="q-options">
          ${opts
            .map((o) => {
              let cls = '';
              if (answered) {
                if (o.key === q.answer) cls = 'is-correct';
                else if (rec.userVal === o.key) cls = 'is-wrong';
              }
              return `
            <button type="button" class="opt-btn ${cls}" data-qid="${q.id}" data-pick="${esc(o.key)}" ${answered ? 'disabled' : ''}>
              <span class="opt-key">${esc(o.key)}</span>
              <span>${esc(o.text)}</span>
            </button>`;
            })
            .join('')}
        </div>`;
    } else if (q.type === '多选题') {
      const draft = state.multiDraft[q.id] || new Set();
      const ansArr = Array.isArray(q.answer) ? q.answer : Array.from(String(q.answer));
      const ansSet = new Set(ansArr);
      bodyHTML = `
        <div class="q-options">
          ${q.options
            .map((o) => {
              let cls = '';
              if (answered) {
                const picked = rec.userVal.includes(o.key);
                const right = ansSet.has(o.key);
                if (picked && right) cls = 'is-correct';
                else if (picked && !right) cls = 'is-wrong';
                else if (!picked && right) cls = 'is-missed';
              } else if (draft.has(o.key)) {
                cls = 'is-picked';
              }
              return `
            <button type="button" class="opt-btn ${cls}" data-qid="${q.id}" data-mpick="${esc(o.key)}" ${answered ? 'disabled' : ''}>
              <span class="opt-key">${esc(o.key)}</span>
              <span>${esc(o.text)}</span>
            </button>`;
            })
            .join('')}
        </div>
        ${
          !answered
            ? `<div class="q-submit-row">
                 <button type="button" class="primary-btn" data-msubmit="${q.id}">确认提交多选答案</button>
               </div>`
            : ''
        }`;
    } else if (q.type === '填空题') {
      const blanks = Array.isArray(q.blanks) ? q.blanks : [[q.answer]];
      const blankCount = blanks.length;
      bodyHTML = `
        <div class="fill-inputs">
          ${Array.from({ length: blankCount })
            .map(
              (_, bIdx) => `
            <div class="fill-row">
              <span class="fill-lbl">第 ${bIdx + 1} 空</span>
              <input type="text" class="fill-input" data-fill-qid="${q.id}" data-fill-idx="${bIdx}"
                     value="${answered ? esc(rec.userVal[bIdx] || '') : ''}"
                     placeholder="输入标准术语答案" ${answered ? 'disabled' : ''} />
            </div>`
            )
            .join('')}
        </div>
        ${
          !answered
            ? `<div class="q-submit-row">
                 <button type="button" class="primary-btn" data-fsubmit="${q.id}">提交填空答案</button>
               </div>`
            : ''
        }`;
    }

    const explainHTML = answered
      ? `
      <div class="q-explain ${rec.isCorrect ? '' : 'is-wrong'}">
        <div class="exp-head">
          <span class="exp-verdict">
            ${rec.isCorrect ? '✓ 回答正确！' : `✗ 本题需留意 · 标准答案：${esc(formatStandardAnswer(q))}`}
          </span>
          <button type="button" class="exp-jump-btn" data-jump-lec="${esc(q.lectureCode)}">
            回看 ${esc(q.lectureTitle)} 图解动画 →
          </button>
        </div>
        <p class="exp-text">${esc(q.explanation)}</p>
      </div>`
      : '';

    const navHTML =
      state.quizMode === 'card'
        ? `
      <div class="q-nav-bar">
        <button type="button" class="nav-step-btn" data-qprev="1" ${idx === 0 ? 'disabled' : ''}>← 上一题</button>
        <button type="button" class="nav-step-btn" data-qnext="1" ${idx >= total - 1 ? 'disabled' : ''}>下一题 →</button>
      </div>`
        : '';

    return `
      <article class="q-card" id="qcard-${q.id}">
        <div class="q-meta">
          <div class="q-badges">
            <span class="q-type-tag">${esc(TYPE_LABELS[q.type] || q.type)}</span>
            <span class="q-set-tag">${esc(q.set)}</span>
          </div>
          <span class="q-index-tag">第 ${idx + 1} / ${total} 题</span>
        </div>
        <h2 class="q-stem">${esc(q.stem)}</h2>
        ${bodyHTML}
        ${explainHTML}
        ${navHTML}
      </article>
    `;
  }

  function renderQuizAll() {
    const list = getFilteredQuestions(true);
    const arena = document.getElementById('quiz-arena');
    const matrixGrid = document.getElementById('quiz-matrix-grid');

    const totalAnswered = Object.keys(state.answers).length;
    const totalCorrect = Object.values(state.answers).filter((a) => a.isCorrect).length;
    document.getElementById('hud-score').textContent = `已练 ${totalAnswered} / ${QB.length}`;
    document.getElementById('stat-answered').textContent = `${totalAnswered}/${QB.length}`;
    document.getElementById('stat-accuracy').textContent =
      totalAnswered > 0 ? `${Math.round((totalCorrect / totalAnswered) * 100)}%` : '—';
    document.getElementById('stat-best-combo').textContent = String(state.bestCombo);

    if (!list.length) {
      arena.innerHTML = `<div class="q-card"><p class="exp-text">当前筛选条件下暂无题目，请切换题型或作业范围。</p></div>`;
      matrixGrid.innerHTML = '';
      return;
    }

    if (state.currentIdx >= list.length) state.currentIdx = 0;

    if (state.quizMode === 'card') {
      arena.innerHTML = renderQuestionCardHTML(list[state.currentIdx], state.currentIdx, list.length);
    } else {
      arena.innerHTML = list.map((q, i) => renderQuestionCardHTML(q, i, list.length)).join('');
    }

    matrixGrid.innerHTML = list
      .map((q, i) => {
        const rec = state.answers[q.id];
        const cls = [
          'm-dot',
          i === state.currentIdx && state.quizMode === 'card' ? 'is-current' : '',
          rec ? (rec.isCorrect ? 'is-ok' : 'is-err') : ''
        ]
          .filter(Boolean)
          .join(' ');
        return `<button type="button" class="${cls}" data-mjump="${i}">${i + 1}</button>`;
      })
      .join('');

    // Bind Single / Boolean option clicks
    arena.querySelectorAll('[data-pick]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const q = QB.find((x) => x.id === Number(btn.dataset.qid));
        if (!q) return;
        const val = btn.dataset.pick;
        recordResult(q, val, val === q.answer, btn);
      })
    );

    // Bind Multiple-choice option toggles & submit
    arena.querySelectorAll('[data-mpick]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.qid);
        if (!state.multiDraft[qid]) state.multiDraft[qid] = new Set();
        const s = state.multiDraft[qid];
        const k = btn.dataset.mpick;
        if (s.has(k)) s.delete(k);
        else s.add(k);
        btn.classList.toggle('is-picked', s.has(k));
      })
    );

    arena.querySelectorAll('[data-msubmit]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const qid = Number(btn.dataset.msubmit);
        const q = QB.find((x) => x.id === qid);
        const picked = Array.from(state.multiDraft[qid] || []).sort();
        if (!q || !picked.length) return;
        const ansArr = Array.isArray(q.answer) ? q.answer : Array.from(String(q.answer));
        const target = [...ansArr].sort();
        const ok = picked.length === target.length && picked.every((v, idx) => v === target[idx]);
        recordResult(q, picked, ok, btn);
      })
    );

    // Bind Fill-in-the-blank submit & Enter key (with IME composition guard)
    const submitFill = (qid, triggerBtn) => {
      const q = QB.find((x) => x.id === qid);
      if (!q) return;
      const inputs = Array.from(arena.querySelectorAll(`[data-fill-qid="${qid}"]`));
      const vals = inputs.map((inp) => inp.value.trim());
      if (vals.every((v) => !v)) return;
      const blanksDef = Array.isArray(q.blanks) ? q.blanks : [[q.answer]];
      const ok = checkFillAnswer(vals, blanksDef);
      recordResult(q, vals, ok, triggerBtn);
    };

    arena.querySelectorAll('[data-fsubmit]').forEach((btn) =>
      btn.addEventListener('click', () => submitFill(Number(btn.dataset.fsubmit), btn))
    );
    arena.querySelectorAll('[data-fill-qid]').forEach((inp) =>
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          const qid = Number(inp.dataset.fillQid);
          const btn = arena.querySelector(`[data-fsubmit="${qid}"]`) || inp;
          submitFill(qid, btn);
        }
      })
    );

    // Bind Prev / Next & Lecture Jump
    arena.querySelectorAll('[data-qprev]').forEach((b) =>
      b.addEventListener('click', () => {
        if (state.currentIdx > 0) {
          state.currentIdx--;
          renderQuizAll();
        }
      })
    );
    arena.querySelectorAll('[data-qnext]').forEach((b) =>
      b.addEventListener('click', () => {
        if (state.currentIdx < list.length - 1) {
          state.currentIdx++;
          renderQuizAll();
        }
      })
    );
    arena.querySelectorAll('[data-jump-lec]').forEach((b) =>
      b.addEventListener('click', () =>
        switchView('knowledge', { chapterCode: b.dataset.jumpLec })
      )
    );

    // Bind Matrix Grid Jump
    matrixGrid.querySelectorAll('[data-mjump]').forEach((b) =>
      b.addEventListener('click', () => {
        const targetIdx = Number(b.dataset.mjump);
        state.currentIdx = targetIdx;
        if (state.quizMode === 'card') {
          renderQuizAll();
        } else {
          const targetCard = document.getElementById(`qcard-${list[targetIdx].id}`);
          targetCard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      })
    );
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  function boot() {
    if (window.AutoAnimations) {
      window.AutoAnimations.initVehicleBlueprint(
        document.getElementById('vehicle-blueprint-mount'),
        (code) => selectChapter(code, true)
      );
    }
    renderChains();
    renderSidebar();
    renderChapterStage();
    initSearch();
    initQuizControls();
  }

  boot();
})();
