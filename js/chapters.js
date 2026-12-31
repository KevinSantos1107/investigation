/* ==========================================================================
   OPERAÇÃO PONTO FARMA — CASO 2210
   Implementação completa e jogável dos Capítulos 1 a 7.
   Todos os estados são persistidos em localStorage via OP2210.State.
   ========================================================================== */

window.OP2210 = window.OP2210 || {};

window.OP2210.Chapters = (function () {
  const DATA = window.OP2210.DATA;
  const State = window.OP2210.State;
  const Audio = window.OP2210.Audio;
  const Art = window.OP2210.Art;

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderHeader(chId) {
    const ch = DATA.CHAPTERS.find(function (c) { return c.id === chId; });
    const done = State.isChapterCompleted(chId);
    const warmthNote =
      chId === 5
        ? '<div class="warmth-notice"><span>◉</span><span>AQUECIMENTO DO ARQUIVO: 34% — Registros pessoais detectados.</span></div>'
        : chId === 6
          ? '<div class="warmth-notice"><span>◉</span><span>AQUECIMENTO DO ARQUIVO: 62% — Vínculo confirmado à distância.</span></div>'
          : chId === 7
            ? '<div class="warmth-notice"><span>◉</span><span>AQUECIMENTO DO ARQUIVO: 82% — Reconstrução final prestes a ser liberada.</span></div>'
            : '';

    const cocoaCallback =
      chId >= 3 && State.get().evidences.includes('EV-001')
        ? `<button type="button" class="cocoa-callback" data-open-evidence="EV-001">
             ${Art.cocoaButterSVG({ size: 18 })}
             <span>EV-001 · Manteiga de Cacau</span>
           </button>`
        : '';

    return `
      <div class="chapter-topbar">
        <button type="button" class="btn btn-subtle" data-nav="hub">← Central</button>
        <div class="btn-row">
          ${cocoaCallback}
          <span class="stamp ${done ? 'stamp-ok' : ''}">${done ? 'CONCLUÍDO' : ch.code}</span>
        </div>
      </div>
      ${warmthNote}
      <div class="page-header">
        <div>
          <span class="mono-xs accent-text">${ch.code} · OPERAÇÃO PONTO FARMA</span>
          <h1 class="page-title">${esc(ch.title)}</h1>
        </div>
      </div>
      <div class="objective-strip">
        <span aria-hidden="true">◎</span>
        <div>
          <strong>Objetivo verificável</strong>
          <span>${esc(ch.objective)}</span>
        </div>
      </div>
    `;
  }

  function renderHintsBox(hints, level, prefix) {
    if (!level) return '';
    const shown = hints.slice(0, level);
    return `
      <div class="feedback-box is-hint">
        <strong class="mono-xs accent-text">${esc(prefix || 'Dicas progressivas')} (${shown.length}/${hints.length})</strong>
        <ul class="hint-list">
          ${shown.map(function (h) { return `<li>${esc(h)}</li>`; }).join('')}
        </ul>
      </div>
    `;
  }

  function renderChapterFooterAction(chId, app) {
    if (!State.isChapterCompleted(chId)) return '';
    const next = chId < 7 ? chId + 1 : null;
    if (!next) {
      return '';
    }
    const nextCh = DATA.CHAPTERS.find(function (c) { return c.id === next; });
    return `
      <div class="panel panel-gold" style="margin-top:1rem;">
        <div class="btn-row" style="justify-content:space-between;">
          <div>
            <span class="stamp stamp-ok">ETAPA CONCLUÍDA</span>
            <p class="muted-sm" style="margin-top:0.35rem;">Próximo arquivo liberado na Central: <strong>${esc(nextCh.code)} — ${esc(nextCh.title)}</strong></p>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-subtle" data-nav="hub">Voltar à Central</button>
            <button type="button" class="btn btn-primary" data-open-chapter="${next}">Abrir ${nextCh.code} →</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     CAPÍTULO 1 — IDENTIFICAÇÃO DO LOCAL
     ======================================================================== */
  let ch1ActiveDoc = 'DOC-101';
  let ch1Feedback = null;

  function renderCh1(container, app) {
    const s = State.get().ch1;
    const doc = DATA.CH1_DOCS.find(function (d) { return d.id === ch1ActiveDoc; }) || DATA.CH1_DOCS[0];
    if (!s.inspectedDocs.includes(doc.id)) {
      s.inspectedDocs.push(doc.id);
      State.save();
    }

    const tabsHtml = DATA.CH1_DOCS.map(function (d) {
      const inspected = s.inspectedDocs.includes(d.id);
      const isDisc = d.isFalseLead && s.falseLeadDiscarded;
      return `
        <button type="button" class="doc-tab ${d.id === ch1ActiveDoc ? 'is-active' : ''} ${isDisc ? 'is-discarded' : ''}" data-ch1-doc="${d.id}">
          ${inspected ? '<span class="dot-ok" aria-hidden="true"></span>' : ''}
          <span>${d.code}</span>
        </button>
      `;
    }).join('');

    const contrastVal = typeof s.contrastLevel === 'number'
      ? s.contrastLevel
      : (s.photoEnhanced ? 100 : 0);

    const photoHtml = doc.hasPhotoFilter
      ? `
        <div class="photo-frame" id="ch1-photo-frame">${Art.facadeSVG(contrastVal)}</div>
        <div class="contrast-slider-box">
          <div class="contrast-slider-head">
            <label for="ch1-contrast-range" class="mono-xs accent-text">CONTROLE DE CONTRASTE</label>
            <strong id="ch1-contrast-val" class="mono-xs">${contrastVal}%</strong>
          </div>
          <input type="range" id="ch1-contrast-range" class="contrast-range" min="0" max="100" step="5" value="${contrastVal}" />
          <span id="ch1-contrast-note" class="mono-xs muted-sm">
            ${contrastVal >= 70 ? 'Letreiro e horário revelados pelo filtro' : 'Deslize para clarear e focar o letreiro obscurecido'}
          </span>
        </div>
      `
      : '';

    const falseLeadActions = doc.isFalseLead
      ? `
        <div class="feedback-box ${s.falseLeadDiscarded ? 'is-ok' : 'is-hint'}" style="margin-top:0.85rem;">
          <strong class="mono-xs">${s.falseLeadDiscarded ? 'PISTA FALSA DESCARTADA' : 'CHECAGEM CRUZADA RECOMENDADA'}</strong>
          <p style="margin:0.35rem 0 0.6rem;">
            ${s.falseLeadChecked ? esc(doc.discrepancy) : 'Compare este registro de endereço com o horário do LOG-103 e com a FOTO-102.'}
          </p>
          <div class="btn-row">
            ${!s.falseLeadChecked
              ? '<button type="button" class="btn btn-primary" id="ch1-cross-check">Comparar com Relatório</button>'
              : !s.falseLeadDiscarded
                ? '<button type="button" class="btn btn-danger" id="ch1-discard-lead">Descartar Pista Falsa</button>'
                : '<span class="stamp stamp-discarded">DESCARTADO</span>'
            }
          </div>
        </div>
      `
      : '';

    const candidatesHtml = DATA.CH1_CANDIDATES.map(function (c) {
      const isDisc = c.id === 'sol_nascente' && s.falseLeadDiscarded;
      const isSel = s.selectedLocation === c.id;
      return `
        <button type="button" class="candidate-card ${isSel ? 'is-selected' : ''} ${isDisc ? 'is-discarded' : ''}" data-ch1-cand="${c.id}" ${s.solved ? 'disabled' : ''}>
          <div>
            <strong style="display:block;">${esc(c.name)}</strong>
            <span class="muted-sm">${esc(c.note)}</span>
          </div>
          <span class="stamp ${isDisc ? 'stamp-discarded' : isSel ? '' : 'stamp-unsolved'}">
            ${isDisc ? 'DESCARTADO' : isSel ? 'SELECIONADO' : 'ANALISAR'}
          </span>
        </button>
      `;
    }).join('');

    container.innerHTML = `
      ${renderHeader(1)}

      <div class="panel">
        <div class="page-header" style="margin-bottom:0.5rem;">
          <span class="mono-xs accent-text">ARQUIVOS DO LOCAL (${s.inspectedDocs.length}/${DATA.CH1_DOCS.length} inspecionados)</span>
          <span class="stamp">${doc.stamp}</span>
        </div>

        <div class="doc-tabs" role="tablist" aria-label="Arquivos do Capítulo 1">${tabsHtml}</div>

        <article class="doc-viewer">
          <div class="stamp-row">
            <span class="stamp">${doc.code}</span>
            <span class="stamp">${esc(doc.type)}</span>
            ${doc.isFalseLead && s.falseLeadDiscarded ? '<span class="stamp stamp-discarded">PISTA FALSA</span>' : ''}
          </div>
          <h3>${esc(doc.title)}</h3>
          <p class="muted-sm" style="margin-bottom:0.65rem;">${esc(doc.summary)}</p>
          ${photoHtml}
          <ul class="doc-lines">
            ${doc.content.map(function (l) { return `<li>${esc(l)}</li>`; }).join('')}
          </ul>
          <p class="mono-xs accent-text" style="margin:0.65rem 0 0;">Pista extraída: ${esc(doc.clueTag)}</p>
          ${falseLeadActions}
        </article>
      </div>

      <div class="panel panel-gold">
        <span class="mono-xs accent-text">CONFIRMAÇÃO DE LOCAL</span>
        <h2 class="dialog-title" style="margin-top:0.2rem;">Onde o acontecimento ocorreu?</h2>
        <p class="muted-sm">Selecione o estabelecimento compatível com todos os registros verificados.</p>
        <div class="candidate-list">${candidatesHtml}</div>

        <div class="btn-row" style="margin-top:0.9rem;">
          <button type="button" class="btn btn-primary" id="ch1-confirm-btn" ${s.solved ? 'disabled' : ''}>
            ${s.solved ? 'Local Confirmado' : 'Confirmar Local'}
          </button>
          <button type="button" class="btn btn-subtle" id="ch1-hint-btn" ${s.hintLevel >= DATA.CH1_HINTS.length || s.solved ? 'disabled' : ''}>
            Pedir Dica (${s.hintLevel}/${DATA.CH1_HINTS.length})
          </button>
        </div>

        ${ch1Feedback ? `<div class="feedback-box ${ch1Feedback.type}">${esc(ch1Feedback.text)}</div>` : ''}
        ${s.solved ? '<div class="feedback-box is-ok"><strong>LOCAL CONFIRMADO: PONTO FARMA.</strong> A cena interna da farmácia foi liberada para exploração no Capítulo 2.</div>' : ''}
        ${renderHintsBox(DATA.CH1_HINTS, s.hintLevel, 'Dicas de cruzamento')}
      </div>

      ${renderChapterFooterAction(1, app)}
    `;

    container.querySelectorAll('[data-ch1-doc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Audio.playKey();
        ch1ActiveDoc = btn.dataset.ch1Doc;
        renderCh1(container, app);
      });
    });

    const contrastRange = container.querySelector('#ch1-contrast-range');
    if (contrastRange) {
      contrastRange.addEventListener('input', function () {
        const val = Number(contrastRange.value);
        s.contrastLevel = val;
        s.photoEnhanced = val >= 70;
        const img = container.querySelector('.facade-photo-img');
        const vig = container.querySelector('.facade-vig');
        const hudBr = container.querySelector('.facade-hud-br');
        const wrap = container.querySelector('.facade-photo-wrap');
        const valEl = container.querySelector('#ch1-contrast-val');
        const noteEl = container.querySelector('#ch1-contrast-note');
        const t = val / 100;
        if (img) {
          img.style.filter = `brightness(${(0.24 + t * 0.82).toFixed(2)}) contrast(${(0.68 + t * 0.42).toFixed(2)}) grayscale(${(0.92 - t * 0.92).toFixed(2)}) blur(${(2.6 - t * 2.6).toFixed(2)}px)`;
        }
        if (vig) vig.style.opacity = (0.95 - t * 0.65).toFixed(2);
        if (wrap) {
          wrap.classList.toggle('is-enhanced', val >= 70);
          wrap.classList.toggle('is-obscured', val < 70);
        }
        if (hudBr) hudBr.textContent = `CONTRASTE: ${val}% ${val >= 70 ? '· LEGÍVEL' : '· ESCURO'}`;
        if (valEl) valEl.textContent = `${val}%`;
        if (noteEl) noteEl.textContent = val >= 70 ? 'Letreiro e horário revelados pelo filtro' : 'Deslize para clarear e focar o letreiro obscurecido';
      });
      contrastRange.addEventListener('change', function () {
        Audio.playScan();
        State.save();
      });
    }

    const crossBtn = container.querySelector('#ch1-cross-check');
    if (crossBtn) {
      crossBtn.addEventListener('click', function () {
        Audio.playScan();
        s.falseLeadChecked = true;
        State.save();
        app.toast('Discrepância detectada na checagem cruzada!');
        renderCh1(container, app);
      });
    }

    const discardBtn = container.querySelector('#ch1-discard-lead');
    if (discardBtn) {
      discardBtn.addEventListener('click', function () {
        Audio.playStamp();
        s.falseLeadDiscarded = true;
        State.save();
        app.toast('Pista falsa arquivada e descartada.');
        renderCh1(container, app);
      });
    }

    container.querySelectorAll('[data-ch1-cand]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Audio.playKey();
        s.selectedLocation = btn.dataset.ch1Cand;
        ch1Feedback = null;
        State.save();
        renderCh1(container, app);
      });
    });

    const hintBtn = container.querySelector('#ch1-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        Audio.playKey();
        s.hintLevel = Math.min(DATA.CH1_HINTS.length, s.hintLevel + 1);
        State.save();
        renderCh1(container, app);
      });
    }

    const confirmBtn = container.querySelector('#ch1-confirm-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        if (!s.selectedLocation) {
          Audio.playError();
          ch1Feedback = { type: 'is-error', text: 'Selecione um dos estabelecimentos antes de confirmar.' };
          renderCh1(container, app);
          return;
        }
        if (s.selectedLocation === 'ponto_farma') {
          if (!s.falseLeadDiscarded) {
            Audio.playError();
            ch1Feedback = {
              type: 'is-hint',
              text: 'Antes de encerrar, abra o DOC-105, faça a checagem cruzada e descarte a pista falsa para completar o relatório.'
            };
            renderCh1(container, app);
            return;
          }
          s.solved = true;
          State.completeChapter(1);
          Audio.playSuccess();
          Audio.playStamp();
          ch1Feedback = null;
          app.syncChrome();
          app.showUnlockBanner('LOCAL CONFIRMADO', 'PONTO FARMA · CAPÍTULO 2 LIBERADO');
          renderCh1(container, app);
        } else {
          s.attempts += 1;
          if (s.attempts >= 2 && s.hintLevel < DATA.CH1_HINTS.length) {
            s.hintLevel += 1;
          }
          Audio.playError();
          ch1Feedback = {
            type: 'is-error',
            text:
              s.selectedLocation === 'sol_nascente'
                ? 'Os registros não fecham com este endereço. Confira os horários e a fachada com calma.'
                : 'Este estabelecimento não aparece nos registros de localização deste caso.'
          };
          State.save();
          renderCh1(container, app);
        }
      });
    }
  }

  /* ========================================================================
     CAPÍTULO 2 — O OBJETO DA OPERAÇÃO (Cena da Farmácia)
     ======================================================================== */
  let ch2SelectedItem = null;
  let ch2ClockTaps = 0;

  function renderCh2(container, app) {
    const s = State.get().ch2;
    const item = ch2SelectedItem
      ? DATA.PHARMACY_ITEMS.find(function (i) { return i.id === ch2SelectedItem; })
      : null;

    const inspectorHtml = !item
      ? `<div class="scene-inspector">
           <span class="mono-xs accent-text">INSTRUÇÃO DE VARREDURA</span>
           <p class="muted-sm" style="margin-top:0.35rem;">Toque diretamente nos objetos da farmácia (balcão, cartaz, relógio, prateleiras e expositor) para inspecionar cada detalhe.</p>
         </div>`
      : item.isTarget
        ? `
          <div class="cocoa-zoom-card">
            <div class="cocoa-zoom-art">
              ${Art.cocoaButterSVG({ size: 118, glow: s.solved })}
            </div>
            <div>
              <div class="stamp-row">
                <span class="stamp">${s.solved ? 'EVIDÊNCIA 001' : 'OBJETO LOCALIZADO'}</span>
                <span class="stamp">CUIDADO PESSOAL</span>
              </div>
              <h3 style="margin:0.25rem 0;font-family:var(--font-display);font-size:1.5rem;">${esc(item.name)}</h3>
              <p style="margin:0 0 0.5rem;font-size:0.9rem;color:var(--ink-main);">${esc(item.note)}</p>
              <p class="muted-sm" style="margin-bottom:0.8rem;">${esc(item.detail)}</p>
              ${s.solved
                ? '<span class="stamp stamp-ok">ADICIONADA AO INVENTÁRIO (EV-001)</span>'
                : '<button type="button" class="btn btn-primary" id="ch2-collect-cocoa">Adicionar à Evidência</button>'}
            </div>
          </div>`
        : `
          <div class="scene-inspector">
            <div class="stamp-row">
              <span class="stamp ${item.isSecondary ? '' : 'stamp-unsolved'}">${esc(item.category)}</span>
            </div>
            <h3 style="margin:0.2rem 0 0.35rem;font-family:var(--font-display);font-size:1.35rem;">${esc(item.name)}</h3>
            <p style="margin:0;font-size:0.9rem;color:var(--ink-main);">${esc(item.note)}</p>
            ${item.detail ? `<p class="muted-sm" style="margin-top:0.35rem;">${esc(item.detail)}</p>` : ''}
          </div>`;

    container.innerHTML = `
      ${renderHeader(2)}

      <div class="panel">
        <div class="page-header" style="margin-bottom:0.5rem;">
          <span class="mono-xs accent-text">CENA INTERATIVA · PONTO FARMA (${s.inspectedItems.length}/${DATA.PHARMACY_ITEMS.length} itens verificados)</span>
          <span class="stamp">17:58</span>
        </div>

        <div class="scene-frame">
          ${Art.pharmacySceneSVG(s.inspectedItems, s.solved)}
        </div>

        <div class="scene-discovery-bar">
          <span class="mono-xs accent-text">DESCOBERTAS NA CENA (${s.inspectedItems.length}/${DATA.PHARMACY_ITEMS.length})</span>
          <div class="scene-checklist">
            ${s.inspectedItems.length === 0
              ? '<span class="muted-sm" style="margin:0;">Explore a foto acima tocando nos objetos da farmácia.</span>'
              : s.inspectedItems.map(function (id) {
                  const it = DATA.PHARMACY_ITEMS.find(function (x) { return x.id === id; });
                  if (!it) return '';
                  return `<button type="button" class="chip is-done" data-item-jump="${it.id}">✓ ${esc(it.name)}</button>`;
                }).join('')}
          </div>
          ${s.inspectedItems.length === DATA.PHARMACY_ITEMS.length
            ? `<div class="feedback-box is-ok" style="margin-top:0.65rem;"><strong>${esc(DATA.EASTER_EGGS.allItems.code)}:</strong> ${esc(DATA.EASTER_EGGS.allItems.text)}</div>`
            : ''}
        </div>

        ${inspectorHtml}

        <div class="btn-row" style="margin-top:0.85rem;">
          <button type="button" class="btn btn-subtle" id="ch2-hint-btn" ${s.hintLevel >= DATA.CH2_HINTS.length || s.solved ? 'disabled' : ''}>
            Pedir Dica (${s.hintLevel}/${DATA.CH2_HINTS.length})
          </button>
          ${s.solved ? '<button type="button" class="btn btn-subtle" data-open-evidence="EV-001">Reabrir EV-001</button>' : ''}
        </div>

        ${renderHintsBox(DATA.CH2_HINTS, s.hintLevel, 'Dicas de varredura')}
      </div>

      ${renderChapterFooterAction(2, app)}
    `;

    function inspect(id) {
      ch2SelectedItem = id;
      // Easter egg: tocar 5x no relógio 17:58
      if (id === 'clock') {
        ch2ClockTaps += 1;
        if (ch2ClockTaps >= 5) {
          ch2ClockTaps = 0;
          const eg = DATA.EASTER_EGGS.clock;
          State.unlockEasterEgg('clock');
          Audio.playSuccess();
          app.showUnlockBanner(eg.code, eg.title);
          app.toast(eg.text);
        }
      }
      const found = DATA.PHARMACY_ITEMS.find(function (i) { return i.id === id; });
      if (!s.inspectedItems.includes(id)) {
        s.inspectedItems.push(id);
        if (s.inspectedItems.length === DATA.PHARMACY_ITEMS.length) {
          State.unlockEasterEgg('allItems');
          app.toast('Varredura 8/8 completa! Olhar clínico desbloqueado.');
        }
      }
      if (found && found.docId) {
        if (State.addSecondaryNote(found.docId)) {
          app.toast('Pista secundária arquivada: ' + found.docId);
        }
      }
      if (found && found.isTarget) {
        Audio.playScan();
        s.cocoaZoomed = true;
      } else {
        Audio.playKey();
      }
      State.save();
      renderCh2(container, app);
    }

    container.querySelectorAll('[data-item]').forEach(function (el) {
      el.addEventListener('click', function () { inspect(el.dataset.item); });
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          inspect(el.dataset.item);
        }
      });
    });

    container.querySelectorAll('[data-item-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () { inspect(btn.dataset.itemJump); });
    });

    const collectBtn = container.querySelector('#ch2-collect-cocoa');
    if (collectBtn) {
      collectBtn.addEventListener('click', function () {
        s.solved = true;
        State.addEvidence('EV-001');
        State.completeChapter(2);
        Audio.playStamp();
        Audio.playSuccess();
        app.syncChrome();
        app.showUnlockBanner('EVIDÊNCIA 001 REGISTRADA', 'MANTEIGA DE CACAU · CAPÍTULO 3 LIBERADO');
        renderCh2(container, app);
      });
    }

    const hintBtn = container.querySelector('#ch2-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        Audio.playKey();
        s.hintLevel = Math.min(DATA.CH2_HINTS.length, s.hintLevel + 1);
        State.save();
        renderCh2(container, app);
      });
    }
  }

  /* ========================================================================
     CAPÍTULO 3 — RECONSTRUÇÃO DO ATENDIMENTO (2 camadas)
     ======================================================================== */
  let ch3SelectedSlot = 's1';
  let ch3AudioFeedback = null;
  let ch3TimeFeedback = null;

  function renderCh3(container, app) {
    const s = State.get().ch3;
    const usedWords = Object.values(s.audioAnswers).filter(Boolean);

    const bars = Array.from({ length: 28 }, function (_, i) {
      const h = 35 + ((i * 37) % 60);
      return `<span class="wave-bar ${s.audioSolved ? 'is-clean' : ''}" style="height:${h}%;animation-delay:${(i * 0.08).toFixed(2)}s;"></span>`;
    }).join('');

    const transcriptHtml = DATA.CH3_AUDIO_SLOTS.map(function (slot) {
      const val = s.audioAnswers[slot.id] || '';
      const active = ch3SelectedSlot === slot.id && !s.audioSolved;
      return `
        <div>
          <span>${esc(slot.before)}</span>
          <button type="button" class="transcript-slot ${active ? 'is-selected' : ''} ${val ? 'is-filled' : ''}" data-slot="${slot.id}" ${s.audioSolved ? 'disabled' : ''}>
            ${val ? esc(val) : '_____'}
          </button>
          <span>${esc(slot.after)}</span>
        </div>
      `;
    }).join('');

    const bankHtml = DATA.CH3_AUDIO_BANK.map(function (word) {
      const isUsed = usedWords.includes(word);
      return `<button type="button" class="word-chip" data-word="${esc(word)}" ${isUsed || s.audioSolved ? 'disabled' : ''}>${esc(word)}</button>`;
    }).join('');

    const timelineHtml = s.timelineOrder.map(function (id, idx) {
      const item = DATA.CH3_TIMELINE_ITEMS.find(function (t) { return t.id === id; });
      return `
        <div class="reorder-item">
          <span class="reorder-num">0${idx + 1}</span>
          <span class="reorder-text">${esc(item.text)}</span>
          <div class="reorder-btns">
            <button type="button" class="reorder-btn" data-tmove="${idx}" data-dir="-1" aria-label="Mover para cima" ${idx === 0 || s.timelineSolved ? 'disabled' : ''}>▲</button>
            <button type="button" class="reorder-btn" data-tmove="${idx}" data-dir="1" aria-label="Mover para baixo" ${idx === s.timelineOrder.length - 1 || s.timelineSolved ? 'disabled' : ''}>▼</button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      ${renderHeader(3)}

      <!-- CAMADA 1: Áudio corrompido -->
      <div class="panel">
        <div class="page-header" style="margin-bottom:0.5rem;">
          <span class="mono-xs accent-text">CAMADA 1/2 · ÁUDIO CORROMPIDO (REC-301)</span>
          <span class="stamp ${s.audioSolved ? 'stamp-ok' : ''}">${s.audioSolved ? 'RESTAURADO' : 'RUÍDO'}</span>
        </div>

        <div class="waveform-box waveform-with-prop">
          <img src="assets/ev-gravador.png" alt="Gravador de áudio da evidência" class="chapter-prop-float" />
          <div class="waveform-side">
            <div class="waveform-head">
              <span class="mono-xs accent-text">FREQUÊNCIA · BALCÃO PRINCIPAL</span>
              <button type="button" class="btn btn-subtle waveform-play-btn" id="ch3-play-tape">
                ${s.audioSolved ? '▶ Sinal limpo' : '▶ Ouvir fita'}
              </button>
            </div>
            <div class="waveform-bars" aria-hidden="true">${bars}</div>
          </div>
        </div>

        <p class="muted-sm" style="margin-bottom:0.7rem;">Toque em uma lacuna vazia e escolha o fragmento. Toque em uma lacuna preenchida para remover só aquela palavra.</p>
        <div class="transcript-lines">${transcriptHtml}</div>

        <div class="word-bank">${bankHtml}</div>

        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="ch3-verify-audio" ${s.audioSolved ? 'disabled' : ''}>
            ${s.audioSolved ? 'Áudio Reconstruído' : 'Verificar Transcrição'}
          </button>
          <button type="button" class="btn btn-subtle" id="ch3-clear-audio" ${s.audioSolved ? 'disabled' : ''}>Limpar</button>
          <button type="button" class="btn btn-subtle" id="ch3-audio-hint" ${s.audioHintLevel >= DATA.CH3_HINTS_AUDIO.length || s.audioSolved ? 'disabled' : ''}>
            Dica (${s.audioHintLevel}/${DATA.CH3_HINTS_AUDIO.length})
          </button>
        </div>
        ${ch3AudioFeedback ? `<div class="feedback-box ${ch3AudioFeedback.type}">${esc(ch3AudioFeedback.text)}</div>` : ''}
        ${renderHintsBox(DATA.CH3_HINTS_AUDIO, s.audioHintLevel, 'Dicas de áudio')}
      </div>

      <!-- CAMADA 2: Linha do tempo -->
      <div class="panel ${s.audioSolved ? 'panel-gold' : ''}">
        <div class="page-header" style="margin-bottom:0.5rem;">
          <span class="mono-xs accent-text">CAMADA 2/2 · LINHA DO TEMPO DO ATENDIMENTO</span>
          <span class="stamp ${s.timelineSolved ? 'stamp-ok' : s.audioSolved ? '' : 'stamp-unsolved'}">
            ${s.timelineSolved ? 'VERIFICADA' : s.audioSolved ? 'DISPONÍVEL' : 'BLOQUEADA'}
          </span>
        </div>

        ${!s.audioSolved
          ? '<p class="muted-sm">Reconstrua o áudio na Camada 1 para desbloquear a ordenação cronológica dos eventos.</p>'
          : `
            <p class="muted-sm">Use os botões ▲ e ▼ para colocar os 5 acontecimentos na ordem correta.</p>
            <div class="reorder-list">${timelineHtml}</div>
            <div class="btn-row">
              <button type="button" class="btn btn-primary" id="ch3-verify-time" ${s.timelineSolved ? 'disabled' : ''}>
                ${s.timelineSolved ? 'Sequência Confirmada' : 'Confirmar Ordem'}
              </button>
              <button type="button" class="btn btn-subtle" id="ch3-time-hint" ${s.timelineHintLevel >= DATA.CH3_HINTS_TIMELINE.length || s.timelineSolved ? 'disabled' : ''}>
                Dica (${s.timelineHintLevel}/${DATA.CH3_HINTS_TIMELINE.length})
              </button>
            </div>
            ${ch3TimeFeedback ? `<div class="feedback-box ${ch3TimeFeedback.type}">${esc(ch3TimeFeedback.text)}</div>` : ''}
            ${renderHintsBox(DATA.CH3_HINTS_TIMELINE, s.timelineHintLevel, 'Dicas da linha do tempo')}
          `
        }

        ${s.solved ? `
          <div class="quote-reveal">
            <span class="stamp stamp-ok stamp-anim">TRANSCRIÇÃO RECUPERADA</span>
            <blockquote id="ch3-quote-el">“${esc(DATA.CH3_REVEAL_QUOTE)}”</blockquote>
            <p class="muted-sm">Evidência 002 (Abordagem Direta) adicionada ao inventário.</p>
            <p class="mono-xs accent-text" style="margin:0.45rem 0 0;">OBS. DA PERÍCIA: nível de coragem no caixa atingiu recorde histórico deste turno.</p>
            <div class="btn-row" style="justify-content:center;margin-top:0.65rem;">
              <button type="button" class="btn btn-subtle" data-open-evidence="EV-002">Abrir EV-002</button>
            </div>
          </div>
        ` : ''}
      </div>

      ${renderChapterFooterAction(3, app)}
    `;

    const playTapeBtn = container.querySelector('#ch3-play-tape');
    if (playTapeBtn) {
      playTapeBtn.addEventListener('click', function () {
        Audio.unlock();
        if (s.audioSolved) {
          Audio.playSuccess();
        } else {
          Audio.playCorruptedTape(true);
          app.toast('Áudio com interferência — restaure as palavras abaixo.');
        }
      });
    }

    container.querySelectorAll('[data-slot]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const slotId = btn.dataset.slot;
        Audio.playKey();
        if (s.audioAnswers[slotId]) {
          // Devolve somente esta palavra ao banco para correção rápida
          s.audioAnswers[slotId] = '';
          ch3SelectedSlot = slotId;
          ch3AudioFeedback = null;
          State.save();
          renderCh3(container, app);
          return;
        }
        ch3SelectedSlot = slotId;
        renderCh3(container, app);
      });
    });

    container.querySelectorAll('[data-word]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Audio.playKey();
        s.audioAnswers[ch3SelectedSlot] = btn.dataset.word;
        // Avança automaticamente para próxima lacuna vazia
        const nextEmpty = DATA.CH3_AUDIO_SLOTS.find(function (sl) { return !s.audioAnswers[sl.id]; });
        if (nextEmpty) ch3SelectedSlot = nextEmpty.id;
        ch3AudioFeedback = null;
        State.save();
        renderCh3(container, app);
      });
    });

    const clearBtn = container.querySelector('#ch3-clear-audio');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        Audio.playKey();
        s.audioAnswers = { s1: '', s2: '', s3: '', s4: '' };
        ch3SelectedSlot = 's1';
        ch3AudioFeedback = null;
        State.save();
        renderCh3(container, app);
      });
    }

    const audioHintBtn = container.querySelector('#ch3-audio-hint');
    if (audioHintBtn) {
      audioHintBtn.addEventListener('click', function () {
        Audio.playKey();
        s.audioHintLevel = Math.min(DATA.CH3_HINTS_AUDIO.length, s.audioHintLevel + 1);
        State.save();
        renderCh3(container, app);
      });
    }

    const verifyAudioBtn = container.querySelector('#ch3-verify-audio');
    if (verifyAudioBtn) {
      verifyAudioBtn.addEventListener('click', function () {
        let wrong = 0;
        DATA.CH3_AUDIO_SLOTS.forEach(function (sl) {
          if (s.audioAnswers[sl.id] !== sl.answer) wrong++;
        });
        if (wrong === 0) {
          s.audioSolved = true;
          Audio.playSuccess();
          ch3AudioFeedback = { type: 'is-ok', text: 'Áudio estabilizado! Agora ordene os eventos na Camada 2.' };
          State.save();
          renderCh3(container, app);
        } else {
          s.audioAttempts += 1;
          if (s.audioAttempts >= 2 && s.audioHintLevel < DATA.CH3_HINTS_AUDIO.length) {
            s.audioHintLevel += 1;
          }
          Audio.playError();
          ch3AudioFeedback = {
            type: 'is-error',
            text: `Existem ${wrong} lacuna(s) incorreta(s) ou vazias. Revise o contexto da farmácia e tente novamente.`
          };
          State.save();
          renderCh3(container, app);
        }
      });
    }

    container.querySelectorAll('[data-tmove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.dataset.tmove);
        const dir = Number(btn.dataset.dir);
        const target = idx + dir;
        if (target < 0 || target >= s.timelineOrder.length) return;
        const arr = s.timelineOrder.slice();
        const tmp = arr[idx];
        arr[idx] = arr[target];
        arr[target] = tmp;
        s.timelineOrder = arr;
        Audio.playKey();
        ch3TimeFeedback = null;
        State.save();
        renderCh3(container, app);
      });
    });

    const timeHintBtn = container.querySelector('#ch3-time-hint');
    if (timeHintBtn) {
      timeHintBtn.addEventListener('click', function () {
        Audio.playKey();
        s.timelineHintLevel = Math.min(DATA.CH3_HINTS_TIMELINE.length, s.timelineHintLevel + 1);
        State.save();
        renderCh3(container, app);
      });
    }

    const verifyTimeBtn = container.querySelector('#ch3-verify-time');
    if (verifyTimeBtn) {
      verifyTimeBtn.addEventListener('click', function () {
        const expected = DATA.CH3_TIMELINE_ITEMS.map(function (t) { return t.id; });
        let outOfPlace = 0;
        expected.forEach(function (id, i) {
          if (s.timelineOrder[i] !== id) outOfPlace++;
        });
        if (outOfPlace === 0) {
          s.timelineSolved = true;
          s.solved = true;
          State.addEvidence('EV-002');
          State.completeChapter(3);
          Audio.playStamp();
          Audio.playSuccess();
          ch3TimeFeedback = null;
          app.syncChrome();
          app.showUnlockBanner('EVIDÊNCIA 002 REGISTRADA', 'ABORDAGEM DIRETA · CAPÍTULO 4 LIBERADO');
          renderCh3(container, app);
          // Efeito de máquina de escrever na revelação da fala
          const qEl = container.querySelector('#ch3-quote-el');
          if (qEl && !State.get().reducedMotion) {
            const fullQ = `“${DATA.CH3_REVEAL_QUOTE}”`;
            qEl.textContent = '';
            let qi = 0;
            const qt = setInterval(function () {
              qi += 2;
              qEl.textContent = fullQ.slice(0, qi);
              if (qi >= fullQ.length) clearInterval(qt);
            }, 34);
          }
        } else {
          s.timelineAttempts += 1;
          if (s.timelineAttempts >= 2 && s.timelineHintLevel < DATA.CH3_HINTS_TIMELINE.length) {
            s.timelineHintLevel += 1;
          }
          Audio.playError();
          ch3TimeFeedback = {
            type: 'is-error',
            text: `${outOfPlace} cartão(ões) ainda está(ão) fora de posição. Releia a ordem lógica do atendimento.`
          };
          State.save();
          renderCh3(container, app);
        }
      });
    }
  }

  /* ========================================================================
     CAPÍTULO 4 — O NÚMERO DESAPARECIDO
     ======================================================================== */
  let ch4Feedback = null;
  let ch4VoicePlaying = false;
  let ch4Shake = false;
  let ch4Dialing = false;
  let ch4VoiceCur = 0;
  let ch4VoiceDur = 8.2;

  function fmtSec(sec) {
    const n = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(n / 60);
    const s = String(n % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function renderCh4(container, app) {
    const s = State.get().ch4;
    if (!Array.isArray(s.triedDigits)) s.triedDigits = [];
    const targetDigit = State.getCh4TargetDigit();
    const activeHints = targetDigit === '3' ? DATA.CH4_HINTS_ALT3 : DATA.CH4_HINTS;
    const hintsUnlocked = s.attempts >= 1 || s.solved;
    const digitShown = s.solved ? targetDigit : s.selectedDigit || '_';
    const isWrongShown = Boolean(ch4Feedback && ch4Feedback.type === 'is-error' && ch4Feedback.wrongDigit !== undefined);
    const voicePct = ch4VoiceDur > 0 ? Math.min(100, (ch4VoiceCur / ch4VoiceDur) * 100) : 0;
    const waveBars = Array.from({ length: 18 }, function (_, i) {
      const h = 32 + ((i * 41) % 62);
      return `<span class="voice-bar" style="height:${h}%;animation-delay:${(i * 0.06).toFixed(2)}s;"></span>`;
    }).join('');

    const triedHtml = s.triedDigits.length && !s.solved
      ? `<div class="tried-digits-row">
           <span class="mono-xs muted-sm" style="margin:0;">JÁ TESTADOS:</span>
           ${s.triedDigits.map(function (d) { return `<span class="tried-chip">${esc(d)}</span>`; }).join('')}
         </div>`
      : '';

    const wrongCardHtml = ch4Feedback && ch4Feedback.isWrongNumber
      ? `
        <div class="feedback-box is-error intercepted-card ${ch4VoicePlaying ? 'is-playing' : ''}" role="alert">
          <div class="intercepted-head">
            <span class="stamp stamp-confidential">LINHA ERRADA</span>
            <span class="mono-xs">TENTATIVA: ${esc(DATA.CH4_MASKED_DISPLAY + ch4Feedback.wrongDigit + DATA.CH4_SUFFIX_DIGIT)}</span>
          </div>
          <div class="intercepted-player">
            <button type="button" class="btn btn-subtle intercepted-play-btn" id="ch4-replay-voice">
              <span aria-hidden="true">${ch4VoicePlaying ? '■' : '▶'}</span>
              <span>${ch4VoicePlaying ? 'Parar áudio' : 'Ouvir áudio recebido'}</span>
            </button>
            <div class="voice-meta-wrap">
              <div class="voice-bars" aria-hidden="true">${waveBars}</div>
              <div class="voice-progress-track" aria-hidden="true">
                <div class="voice-progress-fill" id="ch4-voice-fill" style="width:${voicePct.toFixed(1)}%"></div>
              </div>
              <div class="voice-time mono-xs" id="ch4-voice-time">${fmtSec(ch4VoiceCur)} / ${fmtSec(ch4VoiceDur)}</div>
            </div>
          </div>
          <blockquote class="intercepted-quote">${esc(DATA.CH4_WRONG_TRANSCRIPT)}</blockquote>
          <p class="muted-sm" style="margin:0.45rem 0 0;">${esc(ch4Feedback.text)}</p>
        </div>
      `
      : ch4Feedback
        ? `<div class="feedback-box ${ch4Feedback.type}">${esc(ch4Feedback.text)}</div>`
        : '';

    container.innerHTML = `
      ${renderHeader(4)}

      <div class="panel panel-gold">
        <div class="stamp-row">
          <span class="stamp">REGISTRO TELEFÔNICO</span>
          <span class="stamp ${s.solved ? 'stamp-ok' : ''}">${ch4Dialing ? 'CONECTANDO...' : s.solved ? 'RECUPERADO' : 'DIVERGÊNCIA: 1 DÍGITO'}</span>
        </div>

        <div class="terminal-display terminal-with-scan ${ch4Shake ? 'is-shake' : ''} ${ch4Dialing ? 'is-dialing' : ''}">
          <img src="assets/scanner-digital.jpg" alt="" class="terminal-scan-bg" aria-hidden="true" />
          <div class="terminal-scan-fg">
            <span class="mono-xs muted-sm" style="display:block;margin-bottom:0.45rem;">${ch4Dialing ? 'VERIFICANDO LINHA NO SERVIDOR...' : 'TERMINAL DE RECUPERAÇÃO · LINHA REGISTRADA'}</span>
            <div class="phone-readout" aria-live="polite">
              <span>${esc(DATA.CH4_MASKED_DISPLAY)}</span>
              <span class="missing-digit ${s.solved ? 'is-solved' : ''} ${isWrongShown ? 'is-wrong' : ''}">${esc(digitShown)}</span>
              <span>${esc(DATA.CH4_SUFFIX_DIGIT)}</span>
            </div>
            <p class="muted-sm" style="margin-top:0.65rem;">
              ${ch4Dialing
                ? 'Chamando número...'
                : s.solved
                  ? 'Linha confirmada! Contato original reconstruído com sucesso.'
                  : 'Use o teclado numérico (0–9) para restaurar o penúltimo dígito.'}
            </p>
            ${triedHtml}
          </div>
        </div>

        <div class="keypad" aria-label="Teclado numérico">
          ${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map(function (k) {
            const isAct = k === 'C' || k === '⌫';
            const isTried = !isAct && s.triedDigits.includes(k) && !s.solved;
            return `<button type="button" class="key-btn ${isAct ? 'is-action' : ''} ${isTried ? 'is-tried' : ''}" data-key="${k}" ${s.solved || ch4Dialing ? 'disabled' : ''}>${k}</button>`;
          }).join('')}
        </div>

        <div class="btn-row" style="justify-content:center;">
          <button type="button" class="btn btn-primary btn-lg" id="ch4-confirm" ${s.solved || ch4Dialing ? 'disabled' : ''}>
            ${ch4Dialing ? 'Chamando...' : s.solved ? 'Registro Confirmado' : 'Confirmar Registro'}
          </button>
          <button type="button" class="btn btn-subtle" id="ch4-hint-btn" ${!hintsUnlocked || s.hintLevel >= activeHints.length || s.solved ? 'disabled' : ''}>
            ${!hintsUnlocked ? 'Dica (faça 1 tentativa)' : `Pedir Dica (${s.hintLevel}/${activeHints.length})`}
          </button>
        </div>

        ${wrongCardHtml}
        ${s.solved ? `
          <div class="feedback-box is-ok">
            <strong>EVIDÊNCIA 003 ADICIONADA: REGISTRO DE CONTATO.</strong>
            A falha ocorreu durante a anotação feita pelo Indivíduo A — não no fornecimento pela Atendente B.
            <span class="mono-xs accent-text" style="display:block;margin-top:0.4rem;">OBS. DA PERÍCIA: digitação 4/10 · persistência 10/10.</span>
            <div class="btn-row" style="margin-top:0.55rem;">
              <button type="button" class="btn btn-subtle" data-open-evidence="EV-003">Abrir EV-003</button>
            </div>
          </div>
        ` : ''}
        ${hintsUnlocked ? renderHintsBox(activeHints, s.hintLevel, 'Dicas de recuperação') : ''}
      </div>

      <div class="panel">
        <span class="mono-xs accent-text">LOGS DO TERMINAL</span>
        <div class="log-cards">
          ${DATA.CH4_LOGS.map(function (l) {
            return `<div class="log-card"><strong>${esc(l.code)} · ${esc(l.title)}</strong><span>${esc(l.text)}</span></div>`;
          }).join('')}
        </div>
      </div>

      ${renderChapterFooterAction(4, app)}
    `;

    ch4Shake = false;

    container.querySelectorAll('[data-key]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Audio.playKey();
        Audio.vibrate(14);
        const k = btn.dataset.key;
        if (k === 'C' || k === '⌫') {
          s.selectedDigit = '';
          Audio.stopVoice();
          ch4VoicePlaying = false;
        } else {
          s.selectedDigit = k;
        }
        ch4Feedback = null;
        State.save();
        renderCh4(container, app);
      });
    });

    const replayVoiceBtn = container.querySelector('#ch4-replay-voice');
    function syncCh4VoiceUI(playing) {
      ch4VoicePlaying = Boolean(playing);
      const card = container.querySelector('.intercepted-card');
      if (card) card.classList.toggle('is-playing', ch4VoicePlaying);
      const btnLabel = container.querySelector('#ch4-replay-voice span:last-child');
      const btnIcon = container.querySelector('#ch4-replay-voice span:first-child');
      if (btnLabel) btnLabel.textContent = ch4VoicePlaying ? 'Parar áudio' : 'Ouvir áudio recebido';
      if (btnIcon) btnIcon.textContent = ch4VoicePlaying ? '■' : '▶';
    }
    function syncCh4VoiceProgress(cur, dur) {
      ch4VoiceCur = cur || 0;
      ch4VoiceDur = dur || 8.2;
      const fill = container.querySelector('#ch4-voice-fill');
      const time = container.querySelector('#ch4-voice-time');
      if (fill) fill.style.width = Math.min(100, (ch4VoiceCur / ch4VoiceDur) * 100).toFixed(1) + '%';
      if (time) time.textContent = `${fmtSec(ch4VoiceCur)} / ${fmtSec(ch4VoiceDur)}`;
    }

    if (replayVoiceBtn) {
      replayVoiceBtn.addEventListener('click', function () {
        Audio.unlock();
        if (ch4VoicePlaying) {
          Audio.stopVoice();
          syncCh4VoiceUI(false);
        } else {
          syncCh4VoiceProgress(0, ch4VoiceDur);
          syncCh4VoiceUI(true);
          const started = Audio.playVoice(DATA.CH4_WRONG_AUDIO_SRC, true, syncCh4VoiceUI, syncCh4VoiceProgress);
          if (!started) syncCh4VoiceUI(false);
        }
      });
    }

    const hintBtn = container.querySelector('#ch4-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        if (s.attempts < 1) return;
        Audio.playKey();
        const curHints = State.getCh4TargetDigit() === '3' ? DATA.CH4_HINTS_ALT3 : DATA.CH4_HINTS;
        s.hintLevel = Math.min(curHints.length, s.hintLevel + 1);
        State.save();
        renderCh4(container, app);
      });
    }

    const confirmBtn = container.querySelector('#ch4-confirm');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        if (ch4Dialing) return;
        if (!s.selectedDigit) {
          Audio.playError();
          Audio.vibrate([35, 30, 35]);
          ch4Shake = true;
          ch4Feedback = { type: 'is-error', text: 'Digite um número de 0 a 9 antes de confirmar.' };
          renderCh4(container, app);
          return;
        }
        const chosen = s.selectedDigit;
        ch4Dialing = true;
        ch4Feedback = null;
        Audio.playDialing();
        renderCh4(container, app);

        setTimeout(function () {
          ch4Dialing = false;
          // Garante que ela NUNCA acerte de primeira: se o 1º palpite for 1, o alvo muda para 3!
          if (s.attempts === 0) {
            s.targetDigit = chosen === '1' ? '3' : '1';
          }
          const curTarget = State.getCh4TargetDigit();
          const curHints = curTarget === '3' ? DATA.CH4_HINTS_ALT3 : DATA.CH4_HINTS;
          if (chosen === curTarget) {
            Audio.stopVoice();
            ch4VoicePlaying = false;
            s.solved = true;
            State.addEvidence('EV-003');
            State.completeChapter(4);
            Audio.playStamp();
            Audio.playSuccess();
            Audio.vibrate([25, 40, 25]);
            ch4Feedback = null;
            app.syncChrome();
            app.showUnlockBanner('EVIDÊNCIA 003 REGISTRADA', 'REGISTRO DE CONTATO · CAPÍTULO 5 LIBERADO');
            renderCh4(container, app);
          } else {
            s.attempts += 1;
            if (!s.triedDigits.includes(chosen)) {
              s.triedDigits.push(chosen);
            }
            const n = Number(chosen);
            if (s.attempts >= 2 && s.hintLevel < curHints.length) {
              s.hintLevel += 1;
            }
            Audio.playError();
            Audio.vibrate([45, 30, 45]);
            ch4Shake = true;
            ch4VoiceCur = 0;
            const mutedNote = Audio.isMuted() ? ' (Áudio silenciado — toque em "Ouvir áudio recebido" acima.)' : '';
            const msg = s.attempts >= 2
              ? `Dígito ${n} não confere com a linha registrada. Se precisar, use o botão de dica abaixo.${mutedNote}`
              : `Dígito ${n} levou à linha errada. Ouça a gravação e revise os logs do terminal antes de tentar novamente.${mutedNote}`;
            ch4Feedback = {
              type: 'is-error',
              isWrongNumber: true,
              wrongDigit: chosen,
              text: msg
            };
            State.save();
            renderCh4(container, app);
            // Dispara o áudio real do número errado com barra de progresso ao vivo
            const started = Audio.playVoice(DATA.CH4_WRONG_AUDIO_SRC, false, syncCh4VoiceUI, syncCh4VoiceProgress);
            syncCh4VoiceUI(started);
          }
        }, 720);
      });
    }
  }

  /* ========================================================================
     CAPÍTULO 5 — PRIMEIRO CONTATO (interface começa a aquecer!)
     ======================================================================== */
  let ch5Feedback = null;

  function renderCh5(container, app) {
    const s = State.get().ch5;

    const docsHtml = DATA.CH5_DOCS.map(function (d) {
      const chatHtml = d.type === 'chat' && Array.isArray(d.messages)
        ? `<div class="chat-thread">
             ${d.messages.map(function (m, idx) {
               const who = m.from === 'a' ? 'Indivíduo A' : 'Atendente B';
               return `<div class="chat-bubble ${m.from === 'a' ? 'is-a' : 'is-b'}" style="animation-delay:${(idx * 0.1).toFixed(2)}s;">
                         <span class="chat-who">${who}</span>
                         <p>${esc(m.text)}</p>
                         <span class="chat-time">${esc(m.time)}</span>
                       </div>`;
             }).join('')}
           </div>`
        : '';
      return `
        <details class="msg-card" data-ch5-doc="${d.id}">
          <summary>
            <span><strong class="mono-xs accent-text" style="margin-right:0.45rem;">${d.code}</strong> ${esc(d.title)}</span>
            <span class="stamp">${esc(d.tag)}</span>
          </summary>
          <div class="msg-card-body">
            ${d.body.map(function (p) { return `<p>${esc(p)}</p>`; }).join('')}
            ${chatHtml}
          </div>
        </details>
      `;
    }).join('');

    const timelineHtml = s.timelineOrder.map(function (id, idx) {
      const item = DATA.CH5_TIMELINE_ITEMS.find(function (t) { return t.id === id; });
      return `
        <div class="reorder-item">
          <span class="reorder-num">0${idx + 1}</span>
          <span class="reorder-text">${esc(item.text)}</span>
          <div class="reorder-btns">
            <button type="button" class="reorder-btn" data-c5move="${idx}" data-dir="-1" aria-label="Subir" ${idx === 0 || s.solved ? 'disabled' : ''}>▲</button>
            <button type="button" class="reorder-btn" data-c5move="${idx}" data-dir="1" aria-label="Descer" ${idx === s.timelineOrder.length - 1 || s.solved ? 'disabled' : ''}>▼</button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      ${renderHeader(5)}

      <div class="panel">
        <span class="mono-xs accent-text">REGISTROS DE CONVERSA &amp; ENCONTROS</span>
        <p class="muted-sm">Toque em cada registro para abrir os detalhes analisados entre Indivíduo A e Atendente B.</p>
        <div class="msg-cards">${docsHtml}</div>
      </div>

      <div class="panel panel-gold">
        <div class="page-header" style="margin-bottom:0.4rem;">
          <span class="mono-xs accent-text">ANÁLISE CRONOLÓGICA · EVOLUÇÃO DO CONTATO</span>
          <span class="stamp ${s.solved ? 'stamp-ok' : ''}">${s.solved ? 'CONCLUÍDO' : '5 EVENTOS'}</span>
        </div>
        <p class="muted-sm">Ordene a evolução entre os dois envolvidos usando os botões ▲ e ▼.</p>

        <div class="reorder-list">${timelineHtml}</div>

        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="ch5-confirm" ${s.solved ? 'disabled' : ''}>
            ${s.solved ? 'Cronologia Validada' : 'Confirmar Cronologia'}
          </button>
          <button type="button" class="btn btn-subtle" id="ch5-hint-btn" ${s.hintLevel >= DATA.CH5_HINTS.length || s.solved ? 'disabled' : ''}>
            Pedir Dica (${s.hintLevel}/${DATA.CH5_HINTS.length})
          </button>
        </div>

        ${ch5Feedback ? `<div class="feedback-box ${ch5Feedback.type}">${esc(ch5Feedback.text)}</div>` : ''}
        ${s.solved ? `
          <div class="feedback-box is-ok">
            <strong>EVIDÊNCIA 004 ADICIONADA: APROXIMAÇÃO.</strong>
            O vínculo demonstrou intenção de continuidade — mas a variável da viagem aos EUA entrou no radar.
            <span class="mono-xs accent-text" style="display:block;margin-top:0.4rem;">OBS. DA PERÍCIA: a equipe já tentou manter postura neutra, mas está ficando difícil.</span>
            <div class="btn-row" style="margin-top:0.55rem;">
              <button type="button" class="btn btn-subtle" data-open-evidence="EV-004">Abrir EV-004</button>
            </div>
          </div>
        ` : ''}
        ${renderHintsBox(DATA.CH5_HINTS, s.hintLevel, 'Dicas de cronologia')}
      </div>

      ${renderChapterFooterAction(5, app)}
    `;

    container.querySelectorAll('[data-ch5-doc]').forEach(function (det) {
      det.addEventListener('toggle', function () {
        if (det.open) {
          Audio.playKey();
          const id = det.dataset.ch5Doc;
          if (!s.readDocs.includes(id)) {
            s.readDocs.push(id);
            State.save();
          }
        }
      });
    });

    container.querySelectorAll('[data-c5move]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.dataset.c5move);
        const dir = Number(btn.dataset.dir);
        const target = idx + dir;
        if (target < 0 || target >= s.timelineOrder.length) return;
        const arr = s.timelineOrder.slice();
        const tmp = arr[idx];
        arr[idx] = arr[target];
        arr[target] = tmp;
        s.timelineOrder = arr;
        Audio.playKey();
        ch5Feedback = null;
        State.save();
        renderCh5(container, app);
      });
    });

    const hintBtn = container.querySelector('#ch5-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        Audio.playKey();
        s.hintLevel = Math.min(DATA.CH5_HINTS.length, s.hintLevel + 1);
        State.save();
        renderCh5(container, app);
      });
    }

    const confirmBtn = container.querySelector('#ch5-confirm');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        const expected = DATA.CH5_TIMELINE_ITEMS.map(function (t) { return t.id; });
        let wrong = 0;
        expected.forEach(function (id, i) { if (s.timelineOrder[i] !== id) wrong++; });
        if (wrong === 0) {
          s.solved = true;
          State.addEvidence('EV-004');
          State.completeChapter(5);
          Audio.playStamp();
          Audio.playSuccess();
          ch5Feedback = null;
          app.syncChrome();
          app.showUnlockBanner('EVIDÊNCIA 004 REGISTRADA', 'APROXIMAÇÃO · CAPÍTULO 6 LIBERADO');
          renderCh5(container, app);
        } else {
          s.attempts += 1;
          if (s.attempts >= 2 && s.hintLevel < DATA.CH5_HINTS.length) s.hintLevel += 1;
          Audio.playError();
          ch5Feedback = {
            type: 'is-error',
            text: `${wrong} evento(s) ainda estão fora de ordem cronológica. Revise os documentos acima.`
          };
          State.save();
          renderCh5(container, app);
        }
      });
    }
  }

  /* ========================================================================
     CAPÍTULO 6 — OPERAÇÃO INTERNACIONAL (Mapa + Associação)
     ======================================================================== */
  let ch6ActiveNode = 'trip';
  let ch6Feedback = null;

  function renderCh6(container, app) {
    const s = State.get().ch6;
    if (!s.visitedNodes.includes(ch6ActiveNode)) {
      s.visitedNodes.push(ch6ActiveNode);
      State.save();
    }
    const active = DATA.CH6_NODES.find(function (n) { return n.id === ch6ActiveNode; }) || DATA.CH6_NODES[0];

    const phaseLabels = [
      { order: 1, label: 'ETAPA 01' },
      { order: 2, label: 'ETAPA 02' },
      { order: 3, label: 'ETAPA 03' },
      { order: 4, label: 'ETAPA 04' }
    ];

    const matchRows = phaseLabels.map(function (ph) {
      const docVal = s.matches[ph.order] || '';
      const perVal = s.periodMatches[ph.order] || '';
      return `
        <div class="match-row">
          <span class="stamp">${ph.label}</span>
          <select class="match-select" data-c6doc="${ph.order}" aria-label="Documento da ${ph.label}" ${s.solved ? 'disabled' : ''}>
            <option value="">Selecionar documento...</option>
            ${DATA.CH6_NODES.map(function (n) {
              return `<option value="${n.id}" ${docVal === n.id ? 'selected' : ''}>${n.code} — ${esc(n.shortTitle)}</option>`;
            }).join('')}
          </select>
          <select class="match-select" data-c6per="${ph.order}" aria-label="Período da ${ph.label}" ${s.solved ? 'disabled' : ''}>
            <option value="">Selecionar período...</option>
            ${DATA.CH6_PERIOD_OPTIONS.map(function (p) {
              return `<option value="${p.id}" ${perVal === p.id ? 'selected' : ''}>${esc(p.label)}</option>`;
            }).join('')}
          </select>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      ${renderHeader(6)}

      <div class="panel">
        <div class="page-header" style="margin-bottom:0.5rem;">
          <span class="mono-xs accent-text">MAPA DE ROTA · INTERCÂMBIO DE 5 MESES</span>
          <span class="stamp">${s.visitedNodes.length}/4 pontos lidos</span>
        </div>

        <div class="flight-map-wrap">
          ${Art.flightMapSVG(s.visitedNodes, ch6ActiveNode)}
        </div>

        <div class="btn-row" style="margin-bottom:0.75rem;">
          ${DATA.CH6_NODES.map(function (n) {
            return `<button type="button" class="btn ${ch6ActiveNode === n.id ? 'btn-primary' : 'btn-subtle'}" data-c6node="${n.id}">${n.phaseOrder}. ${esc(n.shortTitle)}</button>`;
          }).join('')}
        </div>

        <article class="doc-viewer doc-with-ticket">
          <div>
            <div class="stamp-row">
              <span class="stamp">${active.code}</span>
              <span class="stamp">${esc(active.dayLabel || active.period)}</span>
              <span class="stamp stamp-ok stamp-anim">${esc(active.stampText || 'REGISTRO')}</span>
            </div>
            <h3>${esc(active.title)}</h3>
            <p style="margin:0;font-size:0.92rem;line-height:1.58;color:var(--ink-main);">${esc(active.summary)}</p>
          </div>
          <img src="assets/ev-bilhete.png" alt="Bilhete de embarque Brasil para Estados Unidos" class="boarding-prop-float" />
        </article>
      </div>

      <div class="panel panel-gold">
        <span class="mono-xs accent-text">CORRELAÇÃO DE DOSSIÊS · DATAS E ETAPAS</span>
        <p class="muted-sm">Associe cada etapa na ordem correta (viagem → despedida → período à distância → reencontro) com o documento e o período correspondentes.</p>

        <div class="match-grid">${matchRows}</div>

        <div class="btn-row" style="margin-top:0.9rem;">
          <button type="button" class="btn btn-primary" id="ch6-confirm" ${s.solved ? 'disabled' : ''}>
            ${s.solved ? 'Operação Verificada' : 'Confirmar Associação'}
          </button>
          <button type="button" class="btn btn-subtle" id="ch6-hint-btn" ${s.hintLevel >= DATA.CH6_HINTS.length || s.solved ? 'disabled' : ''}>
            Pedir Dica (${s.hintLevel}/${DATA.CH6_HINTS.length})
          </button>
        </div>

        ${ch6Feedback ? `<div class="feedback-box ${ch6Feedback.type}">${esc(ch6Feedback.text)}</div>` : ''}
        ${s.solved ? `
          <div class="feedback-box is-ok">
            <strong>EVIDÊNCIAS 005 E 006 ADICIONADAS!</strong>
            <em>A Distância</em> e <em>O Reencontro</em> agora fazem parte do inventário. O Quadro de Investigação completo foi liberado no Capítulo 7.
            <div class="btn-row" style="margin-top:0.55rem;">
              <button type="button" class="btn btn-subtle" data-open-evidence="EV-005">Abrir EV-005</button>
              <button type="button" class="btn btn-subtle" data-open-evidence="EV-006">Abrir EV-006</button>
            </div>
          </div>
        ` : ''}
        ${renderHintsBox(DATA.CH6_HINTS, s.hintLevel, 'Dicas de associação')}
      </div>

      ${renderChapterFooterAction(6, app)}
    `;

    function pickNode(id) {
      Audio.playScan();
      ch6ActiveNode = id;
      if (!s.visitedNodes.includes(id)) {
        s.visitedNodes.push(id);
      }
      State.save();
      renderCh6(container, app);
    }

    container.querySelectorAll('[data-node]').forEach(function (el) {
      el.addEventListener('click', function () { pickNode(el.dataset.node); });
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pickNode(el.dataset.node); }
      });
    });

    container.querySelectorAll('[data-c6node]').forEach(function (btn) {
      btn.addEventListener('click', function () { pickNode(btn.dataset.c6node); });
    });

    container.querySelectorAll('[data-c6doc]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        s.matches[sel.dataset.c6doc] = sel.value;
        ch6Feedback = null;
        State.save();
      });
    });

    container.querySelectorAll('[data-c6per]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        s.periodMatches[sel.dataset.c6per] = sel.value;
        ch6Feedback = null;
        State.save();
      });
    });

    const hintBtn = container.querySelector('#ch6-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        Audio.playKey();
        s.hintLevel = Math.min(DATA.CH6_HINTS.length, s.hintLevel + 1);
        State.save();
        renderCh6(container, app);
      });
    }

    const confirmBtn = container.querySelector('#ch6-confirm');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        let wrong = 0;
        DATA.CH6_NODES.forEach(function (n) {
          const perOpt = DATA.CH6_PERIOD_OPTIONS.find(function (p) { return p.matchNode === n.id; });
          if (s.matches[n.phaseOrder] !== n.id || s.periodMatches[n.phaseOrder] !== perOpt.id) {
            wrong++;
          }
        });
        if (wrong === 0) {
          s.solved = true;
          State.addEvidence('EV-005');
          State.addEvidence('EV-006');
          State.completeChapter(6);
          Audio.playStamp();
          Audio.playSuccess();
          ch6Feedback = null;
          app.syncChrome();
          app.showUnlockBanner('DUAS EVIDÊNCIAS REGISTRADAS', 'EV-005 & EV-006 · QUADRO FINAL LIBERADO');
          renderCh6(container, app);
        } else {
          s.attempts += 1;
          if (s.attempts >= 2 && s.hintLevel < DATA.CH6_HINTS.length) s.hintLevel += 1;
          Audio.playError();
          ch6Feedback = {
            type: 'is-error',
            text: `${wrong} etapa(s) estão incompletas ou trocadas. Confira cada ponto no mapa acima e tente novamente.`
          };
          State.save();
          renderCh6(container, app);
        }
      });
    }
  }

  /* ========================================================================
     CAPÍTULO 7 — QUADRO DE INVESTIGAÇÃO (tap A->B mobile + drag desktop + replay)
     ======================================================================== */
  let boardSelected = null;
  let boardPairA = '';
  let boardPairB = '';
  let dragFrom = null;
  let dragPoint = null;
  let replayOpen = false;
  let boardFeedback = null;
  let boardResizeHandler = null;

  function isEssentialDone(edges) {
    return DATA.BOARD_REQUIRED_EDGES.every(function (pair) {
      return edges.includes(State.edgeKey(pair[0], pair[1]));
    });
  }

  function countEssentialDone(edges) {
    return DATA.BOARD_REQUIRED_EDGES.filter(function (pair) {
      return edges.includes(State.edgeKey(pair[0], pair[1]));
    }).length;
  }

  function getNodeDegree(edges, nodeId) {
    return edges.filter(function (ek) {
      const parts = ek.split('|');
      return parts[0] === nodeId || parts[1] === nodeId;
    }).length;
  }

  function renderBoardModule(container, app, embeddedInHub) {
    const s = State.get().ch7;
    const ch7Unlocked = State.isChapterUnlocked(7);
    const essentialDoneCount = countEssentialDone(s.edges);
    const allEssential = essentialDoneCount === DATA.BOARD_REQUIRED_EDGES.length;
    const replayEvs = DATA.EVIDENCES;
    const activeEv = replayEvs[s.replayIndex] || replayEvs[0];

    const headerHtml = embeddedInHub
      ? `
        <div class="page-header">
          <div>
            <span class="mono-xs accent-text">MURAL INTERATIVO · CONEXÕES DO CASO</span>
            <h1 class="page-title">Quadro de Investigação</h1>
            <p class="page-sub">
              ${ch7Unlocked
                ? 'Conecte as 8 ligações essenciais entre os fatos — pelo mural (toque ou arraste) ou pelo seletor rápido logo abaixo.'
                : 'O mural já exibe os elementos liberados. Complete o Capítulo 6 para liberar a reconstrução final.'}
            </p>
          </div>
          <span class="stamp ${s.solved ? 'stamp-ok' : ''}">${essentialDoneCount}/8 CONEXÕES</span>
        </div>`
      : renderHeader(7);

    const nodesHtml = DATA.BOARD_NODES.map(function (n, idx) {
      const sel = boardSelected === n.id;
      const isHint = s.hintPair && (s.hintPair[0] === n.id || s.hintPair[1] === n.id);
      const hasEv = n.evidenceId && State.get().evidences.includes(n.evidenceId);
      const degree = getNodeDegree(s.edges, n.id);
      const isLast = idx === DATA.BOARD_NODES.length - 1;
      return `
        <div class="board-node-wrap ${isLast ? 'is-last-node' : ''}">
          <span class="board-pin-head ${sel ? 'is-selected' : ''} ${degree > 0 ? 'is-linked' : ''}" data-bpin="${n.id}" aria-hidden="true"></span>
          <button type="button" class="board-node ${sel ? 'is-selected' : ''} ${isHint ? 'is-hint' : ''} ${degree > 0 ? 'has-links' : ''}" data-bnode="${n.id}" aria-label="${esc(n.label)} (${degree} conexões)">
            <span class="board-node-title">${esc(n.label)}</span>
            <span class="board-node-sub">${esc(n.sub)}</span>
            <span class="board-node-meta">${degree === 0 ? 'sem fio' : degree === 1 ? '1 fio ligado' : `${degree} fios ligados`}</span>
          </button>
          ${hasEv ? `<button type="button" class="board-node-inspect" data-open-evidence="${n.evidenceId}" title="Abrir ${n.evidenceId}" aria-label="Abrir ${n.evidenceId}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg></button>` : ''}
        </div>
      `;
    }).join('');

    const nodeOptions = DATA.BOARD_NODES.map(function (n) {
      return `<option value="${n.id}">${esc(n.label)} (${esc(n.sub)})</option>`;
    }).join('');

    const activeEdgesHtml = s.edges.length
      ? s.edges.map(function (ek) {
          const parts = ek.split('|');
          const na = DATA.BOARD_NODES.find(function (n) { return n.id === parts[0]; });
          const nb = DATA.BOARD_NODES.find(function (n) { return n.id === parts[1]; });
          const isBonus = ek === State.edgeKey(DATA.BOARD_BONUS_EDGE[0], DATA.BOARD_BONUS_EDGE[1]);
          return `
            <div class="edge-chip ${isBonus ? 'is-bonus' : ''}">
              <span class="edge-chip-label">${esc(na ? na.label : parts[0])} <span class="edge-arrow">━━</span> ${esc(nb ? nb.label : parts[1])}</span>
              <button type="button" class="edge-chip-remove" data-remove-edge="${ek}" aria-label="Remover ligação entre ${esc(na ? na.label : parts[0])} e ${esc(nb ? nb.label : parts[1])}">✕</button>
            </div>
          `;
        }).join('')
      : '<p class="muted-sm" style="margin:0;">Nenhuma ligação feita ainda. Comece selecionando dois fatos relacionados.</p>';

    const replayHtml = allEssential && replayOpen
      ? `
        <div class="replay-card">
          <span class="stamp">MODO REPLAY · RESUMO DAS 6 EVIDÊNCIAS</span>
          <div style="margin:0.85rem 0;">${Art.evidenceIconSVG(activeEv.id, 84)}</div>
          <span class="mono-xs accent-text">${activeEv.id} · ${activeEv.num}/006</span>
          <h3 style="margin:0.2rem 0 0.45rem;font-family:var(--font-display);font-size:1.5rem;">${esc(activeEv.title)}</h3>
          <p style="margin:0 auto;max-width:460px;font-size:0.9rem;color:var(--ink-soft);">${esc(activeEv.description)}</p>
          <div class="replay-dots">
            ${replayEvs.map(function (ev, i) {
              return `<span class="replay-dot ${i === s.replayIndex ? 'is-active' : ''}"></span>`;
            }).join('')}
          </div>
          <div class="btn-row" style="justify-content:center;">
            <button type="button" class="btn btn-subtle" id="rep-prev" ${s.replayIndex === 0 ? 'disabled' : ''}>← Anterior</button>
            ${s.replayIndex < replayEvs.length - 1
              ? '<button type="button" class="btn btn-primary" id="rep-next">Próxima evidência →</button>'
              : s.solved
                ? '<button type="button" class="btn btn-primary" id="rep-close">Fechar resumo</button>'
                : '<button type="button" class="btn btn-primary btn-lg" id="rep-finish">Confirmar Reconstrução</button>'
            }
          </div>
        </div>
      `
      : '';

    container.innerHTML = `
      ${headerHtml}

      <div class="panel panel-gold">
        <div class="board-status-bar">
          <span>
            ${boardSelected
              ? `ORIGEM SELECIONADA: <strong>${esc(DATA.BOARD_NODES.find(function (n) { return n.id === boardSelected; }).label)}</strong> — toque no destino.`
              : `Conexões essenciais: <strong>${essentialDoneCount}/8</strong> ${s.bonusFound ? '· +1 vínculo extra' : ''}`}
          </span>
          <div class="btn-row">
            ${boardSelected ? '<button type="button" class="btn btn-subtle" id="board-cancel-sel">Cancelar</button>' : ''}
            <button type="button" class="btn btn-subtle" id="board-undo" ${s.edges.length === 0 ? 'disabled' : ''}>Desfazer</button>
            <button type="button" class="btn btn-subtle" id="board-hint" ${allEssential ? 'disabled' : ''}>Dica</button>
          </div>
        </div>

        <div class="board-canvas-wrap" id="board-canvas">
          <div class="board-nodes-grid">${nodesHtml}</div>
          <svg class="board-lines-svg" id="board-svg" aria-hidden="true"></svg>
        </div>

        <!-- Seletor rápido de conexão (muito mais confortável no celular) -->
        ${!allEssential ? `
          <div class="board-quick-connect">
            <span class="mono-xs accent-text">LIGAÇÃO RÁPIDA (DE → PARA)</span>
            <div class="quick-connect-row">
              <select id="board-sel-a" class="match-select" aria-label="Cartão de origem" ${!ch7Unlocked && !s.solved ? 'disabled' : ''}>
                <option value="">Origem...</option>
                ${nodeOptions}
              </select>
              <span class="quick-arrow" aria-hidden="true">━━</span>
              <select id="board-sel-b" class="match-select" aria-label="Cartão de destino" ${!ch7Unlocked && !s.solved ? 'disabled' : ''}>
                <option value="">Destino...</option>
                ${nodeOptions}
              </select>
              <button type="button" class="btn btn-primary" id="board-quick-btn" ${!ch7Unlocked && !s.solved ? 'disabled' : ''}>Ligar Fios</button>
            </div>
          </div>
        ` : ''}

        ${boardFeedback ? `<div class="feedback-box ${boardFeedback.type}">${esc(boardFeedback.text)}</div>` : ''}

        <!-- Lista espaçosa de fios conectados com remoção em 1 toque -->
        <div class="board-edges-panel">
          <span class="mono-xs accent-text">FIOS CONECTADOS (${s.edges.length})</span>
          <div class="edge-chips-list">${activeEdgesHtml}</div>
        </div>

        ${allEssential && !s.solved && !replayOpen ? `
          <div class="feedback-box is-ok" style="margin-top:0.85rem;">
            <strong>TODAS AS 8 CONEXÕES ESSENCIAIS FORAM FEITAS!</strong>
            Antes de liberar o Relatório Final, percorra o breve resumo das 6 evidências reunidas.
            <div class="btn-row" style="margin-top:0.65rem;">
              <button type="button" class="btn btn-primary btn-lg" id="board-start-replay">Iniciar Replay das 6 Evidências →</button>
            </div>
          </div>
        ` : ''}

        ${replayHtml}

        ${s.solved ? `
          <div class="feedback-box is-ok" style="margin-top:0.9rem;">
            <strong>RECONSTRUÇÃO CONCLUÍDA!</strong> O arquivo original foi autorizado e está disponível na aba <em>Relatório</em>.
            <div class="btn-row" style="margin-top:0.65rem;">
              <button type="button" class="btn btn-primary btn-lg" data-nav="report">Abrir Relatório Final →</button>
              <button type="button" class="btn btn-subtle" id="board-reopen-replay">Rever resumo das 6 evidências</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    // Restaura valores selecionados no seletor rápido
    const selAEl = container.querySelector('#board-sel-a');
    const selBEl = container.querySelector('#board-sel-b');
    if (selAEl) selAEl.value = boardPairA;
    if (selBEl) selBEl.value = boardPairB;

    function getPinCenter(wrap, wr, id) {
      const pin = wrap.querySelector(`[data-bpin="${id}"]`);
      const node = wrap.querySelector(`[data-bnode="${id}"]`);
      const el = pin || node;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        x: r.left - wr.left + r.width / 2,
        y: r.top - wr.top + r.height / 2
      };
    }

    function curvedWirePath(p1, p2) {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy);
      // Leve caimento de barbante real + afastamento para não cruzar o meio dos cartões
      const sag = Math.min(34, Math.max(12, dist * 0.14));
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2 + (Math.abs(dy) < 35 ? sag : sag * 0.35);
      return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }

    function drawLines() {
      const wrap = container.querySelector('#board-canvas');
      const svg = container.querySelector('#board-svg');
      if (!wrap || !svg) return;
      const wr = wrap.getBoundingClientRect();
      if (!wr.width || !wr.height) return;
      svg.setAttribute('viewBox', `0 0 ${wr.width} ${wr.height}`);
      let html = '';

      s.edges.forEach(function (ek) {
        const parts = ek.split('|');
        const p1 = getPinCenter(wrap, wr, parts[0]);
        const p2 = getPinCenter(wrap, wr, parts[1]);
        if (!p1 || !p2) return;
        const d = curvedWirePath(p1, p2);
        const bonusCls = ek === State.edgeKey(DATA.BOARD_BONUS_EDGE[0], DATA.BOARD_BONUS_EDGE[1]) ? 'is-bonus' : '';
        html += `<path class="board-wire-shadow" d="${d}"></path>`;
        html += `<path class="board-line ${bonusCls}" data-edge="${ek}" d="${d}"></path>`;
        html += `<circle class="board-wire-knot" cx="${p1.x.toFixed(1)}" cy="${p1.y.toFixed(1)}" r="3.2"></circle>`;
        html += `<circle class="board-wire-knot" cx="${p2.x.toFixed(1)}" cy="${p2.y.toFixed(1)}" r="3.2"></circle>`;
      });

      if (dragFrom && dragPoint) {
        const p1 = getPinCenter(wrap, wr, dragFrom);
        if (p1) {
          const p2 = { x: dragPoint.x - wr.left, y: dragPoint.y - wr.top };
          html += `<path class="board-line is-temp" d="${curvedWirePath(p1, p2)}"></path>`;
        }
      }

      svg.innerHTML = html;
    }

    function attemptConnect(a, b) {
      if (!ch7Unlocked && !s.solved) {
        Audio.playError();
        boardFeedback = { type: 'is-hint', text: 'Complete até o Capítulo 6 para destravar as conexões finais no mural.' };
        renderBoardModule(container, app, embeddedInHub);
        return;
      }
      if (!a || !b || a === b) {
        Audio.playError();
        boardFeedback = { type: 'is-hint', text: 'Escolha dois cartões diferentes para ligar.' };
        renderBoardModule(container, app, embeddedInHub);
        return;
      }
      const key = State.edgeKey(a, b);
      if (s.edges.includes(key)) {
        boardFeedback = { type: 'is-hint', text: 'Esses dois cartões já estão conectados.' };
        boardSelected = null;
        renderBoardModule(container, app, embeddedInHub);
        return;
      }

      const isRequired = DATA.BOARD_REQUIRED_EDGES.some(function (p) { return State.edgeKey(p[0], p[1]) === key; });
      const isBonus = key === State.edgeKey(DATA.BOARD_BONUS_EDGE[0], DATA.BOARD_BONUS_EDGE[1]);

      if (isRequired) {
        s.edges.push(key);
        s.hintPair = null;
        s.hintLevel = 0;
        s.hintTargetKey = '';
        boardPairA = '';
        boardPairB = '';
        Audio.playConnect();
        Audio.vibrate(18);
        const count = countEssentialDone(s.edges);
        boardFeedback = {
          type: 'is-ok',
          text: count === 8
            ? 'Conexão final validada! Inicie o replay das 6 evidências para liberar o relatório.'
            : `Fio conectado! (${count}/8 essenciais completas)`
        };
        State.save();
      } else if (isBonus) {
        s.edges.push(key);
        s.bonusFound = true;
        boardPairA = '';
        boardPairB = '';
        Audio.playSuccess();
        Audio.vibrate([20, 30, 20]);
        boardFeedback = {
          type: 'is-ok',
          text: 'Achado extra! Da manteiga de cacau até o reencontro — o álibi mais subestimado da história.'
        };
        State.save();
      } else {
        Audio.playError();
        Audio.vibrate([35, 25, 35]);
        boardFeedback = {
          type: 'is-error',
          text: 'Esses dois elementos não são vizinhos diretos na cadeia de acontecimentos. Pense na ordem cronológica!'
        };
      }
      boardSelected = null;
      renderBoardModule(container, app, embeddedInHub);
    }

    // Bind tap-to-connect + optional mouse drag
    let pointerDownPos = null;
    container.querySelectorAll('[data-bnode]').forEach(function (node) {
      const id = node.dataset.bnode;

      node.addEventListener('pointerdown', function (ev) {
        pointerDownPos = { x: ev.clientX, y: ev.clientY };
        if (ev.pointerType === 'mouse') {
          dragFrom = id;
          dragPoint = { x: ev.clientX, y: ev.clientY };
        }
      });

      node.addEventListener('click', function () {
        if (!boardSelected) {
          Audio.playButton('card');
          boardSelected = id;
          boardFeedback = null;
          renderBoardModule(container, app, embeddedInHub);
        } else if (boardSelected === id) {
          boardSelected = null;
          renderBoardModule(container, app, embeddedInHub);
        } else {
          attemptConnect(boardSelected, id);
        }
      });
    });

    // Seletor rápido De -> Para
    if (selAEl) {
      selAEl.addEventListener('change', function () {
        boardPairA = selAEl.value;
        Audio.playButton('toggle');
      });
    }
    if (selBEl) {
      selBEl.addEventListener('change', function () {
        boardPairB = selBEl.value;
        Audio.playButton('toggle');
      });
    }
    const quickBtn = container.querySelector('#board-quick-btn');
    if (quickBtn) {
      quickBtn.addEventListener('click', function () {
        attemptConnect(boardPairA, boardPairB);
      });
    }

    const cancelSelBtn = container.querySelector('#board-cancel-sel');
    if (cancelSelBtn) {
      cancelSelBtn.addEventListener('click', function () {
        boardSelected = null;
        renderBoardModule(container, app, embeddedInHub);
      });
    }

    // Remover fio pela lista abaixo
    container.querySelectorAll('[data-remove-edge]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const ek = btn.dataset.removeEdge;
        s.edges = s.edges.filter(function (x) { return x !== ek; });
        Audio.playButton('danger');
        boardFeedback = { type: 'is-hint', text: 'Fio desconectado.' };
        State.save();
        renderBoardModule(container, app, embeddedInHub);
      });
    });

    const wrap = container.querySelector('#board-canvas');
    if (wrap) {
      wrap.addEventListener('pointermove', function (ev) {
        if (!dragFrom) return;
        dragPoint = { x: ev.clientX, y: ev.clientY };
        drawLines();
      });

      wrap.addEventListener('pointerup', function (ev) {
        if (!dragFrom) return;
        const dist = pointerDownPos
          ? Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y)
          : 0;
        const fromId = dragFrom;
        dragFrom = null;
        dragPoint = null;
        if (dist > 18) {
          const under = document.elementFromPoint(ev.clientX, ev.clientY);
          const targetNode = under ? under.closest('[data-bnode]') : null;
          if (targetNode && targetNode.dataset.bnode !== fromId) {
            attemptConnect(fromId, targetNode.dataset.bnode);
            return;
          }
        }
        drawLines();
      });
    }

    const undoBtn = container.querySelector('#board-undo');
    if (undoBtn) {
      undoBtn.addEventListener('click', function () {
        if (s.edges.length === 0) return;
        Audio.playKey();
        s.edges.pop();
        boardFeedback = { type: 'is-hint', text: 'Última conexão desfeita.' };
        State.save();
        renderBoardModule(container, app, embeddedInHub);
      });
    }

    const hintBtn = container.querySelector('#board-hint');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        const missing = DATA.BOARD_REQUIRED_EDGES.find(function (p) {
          return !s.edges.includes(State.edgeKey(p[0], p[1]));
        });
        if (!missing) return;
        const mKey = State.edgeKey(missing[0], missing[1]);
        if (s.hintTargetKey !== mKey) {
          s.hintTargetKey = mKey;
          s.hintLevel = 1;
        } else {
          s.hintLevel = Math.min(3, (s.hintLevel || 0) + 1);
        }
        Audio.playScan();
        const a = DATA.BOARD_NODES.find(function (n) { return n.id === missing[0]; });
        const b = DATA.BOARD_NODES.find(function (n) { return n.id === missing[1]; });
        if (s.hintLevel === 1) {
          s.hintPair = null;
          boardFeedback = {
            type: 'is-hint',
            text: 'Dica 1/3: Pense na ordem real em que os fatos aconteceram — cada cartão liga apenas ao seu vizinho imediato no tempo.'
          };
        } else if (s.hintLevel === 2) {
          s.hintPair = [missing[0]];
          boardFeedback = {
            type: 'is-hint',
            text: `Dica 2/3: O cartão destacado (${a.label}) ainda precisa de um fio saindo dele para o próximo passo.`
          };
        } else {
          s.hintPair = missing;
          boardFeedback = {
            type: 'is-hint',
            text: `Dica 3/3: Conecte ${a.label} diretamente a ${b.label}.`
          };
        }
        State.save();
        renderBoardModule(container, app, embeddedInHub);
      });
    }

    const startReplayBtn = container.querySelector('#board-start-replay');
    if (startReplayBtn) {
      startReplayBtn.addEventListener('click', function () {
        Audio.playScan();
        replayOpen = true;
        s.replayIndex = 0;
        State.save();
        renderBoardModule(container, app, embeddedInHub);
      });
    }

    const reopenReplayBtn = container.querySelector('#board-reopen-replay');
    if (reopenReplayBtn) {
      reopenReplayBtn.addEventListener('click', function () {
        Audio.playScan();
        replayOpen = true;
        s.replayIndex = 0;
        State.save();
        renderBoardModule(container, app, embeddedInHub);
      });
    }

    const repClose = container.querySelector('#rep-close');
    if (repClose) {
      repClose.addEventListener('click', function () {
        replayOpen = false;
        renderBoardModule(container, app, embeddedInHub);
      });
    }

    const repPrev = container.querySelector('#rep-prev');
    if (repPrev) {
      repPrev.addEventListener('click', function () {
        Audio.playKey();
        s.replayIndex = Math.max(0, s.replayIndex - 1);
        State.save();
        renderBoardModule(container, app, embeddedInHub);
      });
    }

    const repNext = container.querySelector('#rep-next');
    if (repNext) {
      repNext.addEventListener('click', function () {
        Audio.playKey();
        s.replayIndex = Math.min(DATA.EVIDENCES.length - 1, s.replayIndex + 1);
        State.save();
        renderBoardModule(container, app, embeddedInHub);
      });
    }

    const repFinish = container.querySelector('#rep-finish');
    if (repFinish) {
      repFinish.addEventListener('click', function () {
        s.replayCompleted = true;
        s.solved = true;
        State.get().report.unlocked = true;
        State.completeChapter(7);
        Audio.playStamp();
        Audio.playSuccess();
        app.syncChrome();
        app.runFinalTransitionSequence(function () {
          app.navigate('report');
        });
      });
    }

    // Desenha as linhas após layout sem acumular listeners
    requestAnimationFrame(drawLines);
    if (boardResizeHandler) {
      window.removeEventListener('resize', boardResizeHandler);
    }
    boardResizeHandler = function () {
      if (document.body.contains(container.querySelector('#board-svg'))) {
        drawLines();
      }
    };
    window.addEventListener('resize', boardResizeHandler);
  }

  function render(chapterId, container, app) {
    if (chapterId === 1) return renderCh1(container, app);
    if (chapterId === 2) return renderCh2(container, app);
    if (chapterId === 3) return renderCh3(container, app);
    if (chapterId === 4) return renderCh4(container, app);
    if (chapterId === 5) return renderCh5(container, app);
    if (chapterId === 6) return renderCh6(container, app);
    if (chapterId === 7) return renderBoardModule(container, app, false);
  }

  return {
    render: render,
    renderBoard: renderBoardModule
  };
})();
