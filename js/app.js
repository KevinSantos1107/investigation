/* ==========================================================================
   OPERAÇÃO PONTO FARMA — CASO 2210
   Orquestrador principal: abertura, hub persistente, inventário, arquivos,
   modais acessíveis, rádio da central, relatório final e final emocional.
   ========================================================================== */

(function () {
  const DATA = window.OP2210.DATA;
  const State = window.OP2210.State;
  const Audio = window.OP2210.Audio;
  const Art = window.OP2210.Art;
  const Chapters = window.OP2210.Chapters;

  const els = {
    bootScreen: document.getElementById('boot-screen'),
    bootVideoStage: document.getElementById('boot-video-stage'),
    introVideo: document.getElementById('intro-video'),
    introStartOverlay: document.getElementById('intro-start-overlay'),
    btnReplayIntroVideo: document.getElementById('btn-replay-intro-video'),
    bootCard: document.getElementById('boot-card'),
    bootLog: document.getElementById('boot-log'),
    bootDossier: document.getElementById('boot-dossier'),
    bootIntroText: document.getElementById('boot-intro-text'),
    bootSkipType: document.getElementById('boot-skip-type'),
    btnStartCase: document.getElementById('btn-start-case'),
    btnBootAudio: document.getElementById('btn-boot-audio'),
    bootAudioLabel: document.getElementById('boot-audio-label'),

    shell: document.getElementById('app-shell'),
    viewport: document.getElementById('main-viewport'),
    topbarPct: document.getElementById('topbar-pct'),
    topbarSubtitle: document.getElementById('topbar-subtitle'),
    topbarHeatFill: document.getElementById('topbar-heat-fill'),
    navEvCount: document.getElementById('nav-ev-count'),
    navEvNew: document.getElementById('nav-ev-new'),
    navFilesNew: document.getElementById('nav-files-new'),
    navReportBtn: document.getElementById('nav-report-btn'),

    btnMute: document.getElementById('btn-mute'),
    muteIcon: document.getElementById('mute-icon'),
    btnSettings: document.getElementById('btn-settings'),

    evDialog: document.getElementById('evidence-dialog'),
    evDialogCode: document.getElementById('ev-dialog-code'),
    evDialogTitle: document.getElementById('ev-dialog-title'),
    evDialogBody: document.getElementById('ev-dialog-body'),

    settingsDialog: document.getElementById('settings-dialog'),
    settingToggleAudio: document.getElementById('setting-toggle-audio'),
    settingToggleMotion: document.getElementById('setting-toggle-motion'),
    settingReplayBoot: document.getElementById('setting-replay-boot'),
    settingResetBtn: document.getElementById('setting-reset-btn'),
    resetConfirmBox: document.getElementById('reset-confirm-box'),
    resetConfirmYes: document.getElementById('reset-confirm-yes'),
    resetConfirmNo: document.getElementById('reset-confirm-no'),

    transitionDialog: document.getElementById('transition-dialog'),
    transitionBody: document.getElementById('transition-body'),

    toastRegion: document.getElementById('toast-region')
  };

  let radioInterval = null;
  let typeInterval = null;
  let particleRaf = null;

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    els.toastRegion.appendChild(el);
    setTimeout(function () {
      el.remove();
    }, 3200);
  }

  /* Sistema de aquecimento visual progressivo (0 -> 1) */
  function applyWarmth() {
    const w = State.getWarmthLevel();
    document.documentElement.style.setProperty('--w', w.toFixed(2));
    document.body.classList.remove('warm-0', 'warm-1', 'warm-2', 'warm-3', 'warm-4');
    if (w >= 0.9) document.body.classList.add('warm-4');
    else if (w >= 0.72) document.body.classList.add('warm-3');
    else if (w >= 0.5) document.body.classList.add('warm-2');
    else if (w >= 0.22) document.body.classList.add('warm-1');
    else document.body.classList.add('warm-0');

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', w >= 0.85 ? '#160f12' : w >= 0.5 ? '#110f12' : '#060a12');
    }

    if (els.topbarSubtitle) {
      const s = State.get();
      els.topbarSubtitle.textContent =
        s.currentView === 'finale'
          ? 'História em andamento'
          : s.report.declassified
            ? 'Arquivo original liberado'
            : w >= 0.3
              ? 'Análise em aquecimento'
              : 'Arquivo confidencial';
    }

    // Modo de áudio ambiente
    if (State.get().currentView === 'finale' || (State.get().currentView === 'report' && State.get().report.declassified)) {
      Audio.setMode('romantic');
    } else if (State.get().bootComplete) {
      Audio.setMode('police');
    }
  }

  function syncChrome() {
    const s = State.get();
    const pct = State.getProgressPercent();
    els.topbarPct.textContent = pct + '%';
    els.topbarHeatFill.style.width = pct + '%';
    els.navEvCount.textContent = String(s.evidences.length);
    if (els.navEvNew) els.navEvNew.hidden = !(s.unseenEvidences > 0);
    if (els.navFilesNew) els.navFilesNew.hidden = !(s.unseenFiles > 0);

    document.body.classList.toggle('reduced-motion', Boolean(s.reducedMotion));

    const muted = Audio.isMuted();
    els.btnMute.setAttribute('aria-pressed', String(muted));
    els.muteIcon.innerHTML = muted
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    els.bootAudioLabel.textContent = muted ? 'Áudio: Silenciado' : 'Áudio: Ativado';
    els.settingToggleAudio.textContent = muted ? 'Silenciado' : 'Ativado';
    els.settingToggleMotion.textContent = s.reducedMotion ? 'Reduzidas' : 'Padrão';
    if (els.introVideo) {
      els.introVideo.muted = muted;
    }

    // Nav ativa
    document.querySelectorAll('.nav-item').forEach(function (item) {
      const target = item.dataset.nav;
      const isAct =
        s.currentView === target ||
        (s.currentView === 'chapter' && target === 'hub' && s.activeChapter !== 7) ||
        (s.currentView === 'chapter' && s.activeChapter === 7 && target === 'board') ||
        (s.currentView === 'finale' && target === 'report');
      item.classList.toggle('is-active', isAct);
    });

    if (els.navReportBtn) {
      const repUnlocked = Boolean(s.report.unlocked || s.completedChapters.includes(7));
      els.navReportBtn.style.opacity = repUnlocked ? '1' : '0.52';
    }

    applyWarmth();
  }

  /* Light-dismiss fallback para navegadores sem suporte a closedby */
  function wireDialogDismiss(dialogEl) {
    if (!dialogEl) return;
    dialogEl.addEventListener('click', function (ev) {
      if (dialogEl === els.transitionDialog) return;
      const rect = dialogEl.getBoundingClientRect();
      const clickedOutside =
        ev.clientX < rect.left ||
        ev.clientX > rect.right ||
        ev.clientY < rect.top ||
        ev.clientY > rect.bottom;
      if (clickedOutside) {
        dialogEl.close();
      }
    });
  }

  function openEvidenceModal(evId) {
    const ev = DATA.EVIDENCES.find(function (e) { return e.id === evId; });
    if (!ev) return;
    if (!State.get().evidences.includes(evId)) {
      toast('Evidência ainda não coletada.');
      return;
    }
    Audio.playKey();
    els.evDialogCode.textContent = `${ev.id} · ${ev.category}`;
    els.evDialogTitle.textContent = ev.title;
    const fullPhone = State.getCh4FullPhone();
    const evNote = ev.id === 'EV-003'
      ? ev.analysisNote.replace('(31) 98971-7218', fullPhone)
      : ev.analysisNote;
    els.evDialogBody.innerHTML = `
      <div class="ev-modal-art">${Art.evidenceIconSVG(ev.id, 108)}</div>
      <div class="stamp-row">
        <span class="stamp">${esc(ev.stamp)}</span>
        <span class="stamp">${esc(ev.location)}</span>
      </div>
      <p class="ev-modal-desc">${esc(ev.description)}</p>
      <div class="ev-modal-note"><strong>NOTA TÉCNICA:</strong> ${esc(evNote)}</div>
    `;
    if (typeof els.evDialog.showModal === 'function') {
      els.evDialog.showModal();
    }
  }

  function showUnlockBanner(title, subtitle) {
    els.transitionBody.innerHTML = `
      <span class="stamp stamp-ok stamp-anim">${esc(title)}</span>
      <p style="margin:0;font-size:0.9rem;color:var(--ink-main);letter-spacing:0.06em;">${esc(subtitle)}</p>
    `;
    if (typeof els.transitionDialog.showModal === 'function') {
      els.transitionDialog.showModal();
      setTimeout(function () {
        if (els.transitionDialog.open) els.transitionDialog.close();
      }, 1500);
    } else {
      toast(`${title} — ${subtitle}`);
    }
  }

  function runFinalTransitionSequence(doneCb) {
    const steps = [
      'RECONSTRUÇÃO CONCLUÍDA',
      'GERANDO RELATÓRIO FINAL...',
      'ACESSO AO ARQUIVO ORIGINAL AUTORIZADO'
    ];
    let i = 0;
    function showStep() {
      els.transitionBody.innerHTML = `
        <span class="stamp stamp-anim">${esc(steps[i])}</span>
        <p class="muted-sm" style="margin:0;">Processando registro 2210 (${i + 1}/3)</p>
      `;
      if (i === steps.length - 1) {
        Audio.playStamp();
        Audio.playSuccess();
      } else {
        Audio.playScan();
      }
      i++;
      if (i < steps.length) {
        setTimeout(showStep, 950);
      } else {
        setTimeout(function () {
          if (els.transitionDialog.open) els.transitionDialog.close();
          if (doneCb) doneCb();
        }, 1250);
      }
    }
    if (typeof els.transitionDialog.showModal === 'function') {
      els.transitionDialog.showModal();
    }
    showStep();
  }

  /* ========================================================================
     RÁDIO DA CENTRAL (atmosfera)
     ======================================================================== */
  function startRadioLoop() {
    if (radioInterval) clearInterval(radioInterval);
    radioInterval = setInterval(function () {
      const s = State.get();
      if (s.currentView !== 'hub' || !s.bootComplete) return;
      s.radioIndex = (s.radioIndex + 1) % DATA.RADIO_MESSAGES.length;
      const msgEl = document.getElementById('hub-radio-msg');
      if (msgEl) {
        msgEl.textContent = DATA.RADIO_MESSAGES[s.radioIndex];
        Audio.playRadioBlip();
      }
      State.save();
    }, 11000);
  }

  /* ========================================================================
     TELAS DO HUB
     ======================================================================== */
  function stopParticles() {
    if (particleRaf) {
      cancelAnimationFrame(particleRaf);
      particleRaf = null;
    }
  }

  function renderHub() {
    const s = State.get();
    const pct = State.getProgressPercent();
    const nextUnlocked = DATA.CHAPTERS.find(function (c) {
      return State.isChapterUnlocked(c.id) && !State.isChapterCompleted(c.id);
    });
    const caseStatus = s.report.declassified
      ? 'CORAÇÃO ROUBADO'
      : s.finale.visited
        ? 'HISTÓRIA EM ANDAMENTO'
        : s.report.unlocked
          ? 'ARQUIVO AUTORIZADO'
          : 'NÃO SOLUCIONADO';

    const chapterCards = DATA.CHAPTERS.map(function (ch) {
      const unlocked = State.isChapterUnlocked(ch.id);
      const done = State.isChapterCompleted(ch.id);
      const isCurrent = nextUnlocked && nextUnlocked.id === ch.id;
      const statusLabel = done ? 'CONCLUÍDO' : unlocked ? 'DISPONÍVEL' : 'BLOQUEADO';
      const stampCls = done ? 'stamp-ok' : unlocked ? '' : 'stamp-discarded';
      return `
        <button type="button" class="chapter-card ${done ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''} ${!unlocked ? 'is-locked' : ''}" data-open-chapter="${ch.id}" ${!unlocked ? 'disabled' : ''}>
          <div class="chapter-card-top">
            <span class="mono-xs accent-text">${ch.code}</span>
            <span class="stamp ${stampCls}">${statusLabel}</span>
          </div>
          <h3 class="chapter-card-title">${esc(ch.title)}</h3>
          <p class="chapter-card-obj">${esc(ch.objective)}</p>
          <div class="chapter-card-foot">
            <span>${done ? 'Revisitar arquivo' : unlocked ? 'Abrir investigação' : 'Aguardando etapa anterior'}</span>
            <span>${unlocked ? '→' : '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'}</span>
          </div>
        </button>
      `;
    }).join('');

    const reportCard = s.report.unlocked || s.completedChapters.includes(7)
      ? `
        <div class="panel panel-gold" style="margin-top:0.9rem;">
          <div class="btn-row" style="justify-content:space-between;">
            <div>
              <span class="stamp stamp-ok">ACESSO AUTORIZADO</span>
              <h3 style="margin:0.35rem 0 0.15rem;font-family:var(--font-display);font-size:1.4rem;">Relatório Final &amp; Arquivo Original</h3>
              <p class="muted-sm">Reconstrução completa pronta para leitura e revisão.</p>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-primary" data-nav="report">Abrir Relatório</button>
              ${s.report.declassified ? '<button type="button" class="btn btn-subtle" data-nav="finale">Rever Carta Final</button>' : ''}
            </div>
          </div>
        </div>`
      : '';

    els.viewport.innerHTML = `
      <div class="radio-bar" role="region" aria-label="Rádio da Central">
        <div class="radio-text">
          <span class="radio-tag">◉ Rádio da Central · Plantão</span>
          <span id="hub-radio-msg">${esc(DATA.RADIO_MESSAGES[s.radioIndex % DATA.RADIO_MESSAGES.length])}</span>
        </div>
        <button type="button" class="icon-btn" id="hub-next-radio" title="Próxima frequência" aria-label="Sintonizar próxima frequência">↻</button>
      </div>

      <section class="panel panel-gold hero-dossier-panel">
        <img src="assets/dossie-stack.jpg" alt="" class="hero-dossier-bg" aria-hidden="true" />
        <div class="hero-dossier-fg">
          <div class="page-header" style="margin-bottom:0.35rem;">
            <div>
              <span class="mono-xs accent-text">CASO 2210 · CENTRAL DE INTELIGÊNCIA</span>
              <h1 class="page-title">Operação Ponto Farma</h1>
              <p class="page-sub">
                ${nextUnlocked
                  ? `Objetivo atual: <strong>${esc(nextUnlocked.code)} — ${esc(nextUnlocked.title)}</strong>`
                  : 'Todos os 7 capítulos foram reconstruídos. O relatório final está disponível.'}
              </p>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-subtle" id="hub-replay-intro" title="Rever vídeo de abertura">↻ Abertura</button>
              <span class="stamp ${s.report.unlocked ? 'stamp-ok' : 'stamp-confidential'}">${caseStatus}</span>
            </div>
          </div>

          <div class="progress-bar-wrap" aria-label="Progresso geral ${pct}%">
            <div class="progress-bar-fill" style="width:${pct}%"></div>
          </div>

          <div class="status-grid">
            <div class="stat-card">
              <span class="stat-label">Progresso</span>
              <strong class="stat-value">${pct}%</strong>
            </div>
            <div class="stat-card">
              <span class="stat-label">Capítulos</span>
              <strong class="stat-value">${s.completedChapters.length}/7</strong>
            </div>
            <div class="stat-card">
              <span class="stat-label">Evidências</span>
              <strong class="stat-value">${s.evidences.length}/6</strong>
            </div>
            <div class="stat-card">
              <span class="stat-label">Conexões</span>
              <strong class="stat-value">${s.ch7.edges.length}</strong>
            </div>
          </div>
          <div class="hub-rank-bar">
            <span class="mono-xs accent-text">PATENTE ATUAL</span>
            <span class="stamp stamp-ok">${esc(State.getRankLabel())}</span>
            ${(s.easterEggs && s.easterEggs.length)
              ? `<span class="mono-xs muted-sm" style="margin:0;margin-left:auto;">SEGREDOS: ${s.easterEggs.length}/3</span>`
              : ''}
          </div>
        </div>
      </section>

      ${reportCard}

      <section class="panel" style="margin-top:0.9rem;">
        <div class="page-header" style="margin-bottom:0.25rem;">
          <div>
            <span class="mono-xs accent-text">DOSSIÊS DO CASO</span>
            <h2 class="dialog-title" style="margin-top:0.1rem;">Capítulos da Investigação</h2>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-subtle" data-nav="evidences">Evidências (${s.evidences.length})</button>
            <button type="button" class="btn btn-subtle" data-nav="board">Quadro</button>
          </div>
        </div>
        <div class="chapter-grid">${chapterCards}</div>
      </section>
    `;

    const radioBtn = document.getElementById('hub-next-radio');
    if (radioBtn) {
      radioBtn.addEventListener('click', function () {
        Audio.playRadioBlip();
        s.radioIndex = (s.radioIndex + 1) % DATA.RADIO_MESSAGES.length;
        const msgEl = document.getElementById('hub-radio-msg');
        if (msgEl) msgEl.textContent = DATA.RADIO_MESSAGES[s.radioIndex];
        State.save();
      });
    }

    const replayBtn = document.getElementById('hub-replay-intro');
    if (replayBtn) {
      replayBtn.addEventListener('click', function () {
        runBootSequence();
        startIntroVideoPlayback();
      });
    }
  }

  function renderEvidences() {
    State.markEvidencesSeen();
    syncChrome();
    const s = State.get();
    const cards = DATA.EVIDENCES.map(function (ev) {
      const unlocked = s.evidences.includes(ev.id);
      return `
        <button type="button" class="evidence-card ${unlocked ? '' : 'is-locked'}" ${unlocked ? `data-open-evidence="${ev.id}"` : 'disabled'}>
          <div class="ev-thumb">${unlocked ? Art.evidenceIconSVG(ev.id, 48) : '<span class="mono-sm">?</span>'}</div>
          <div class="ev-info">
            <span class="mono-xs accent-text">${ev.id} · CAP-0${ev.chapter}</span>
            <h3>${unlocked ? esc(ev.title) : 'Evidência bloqueada'}</h3>
            <p>${unlocked ? esc(ev.shortLabel) + ' · Toque para inspecionar' : 'Avance na investigação para registrar.'}</p>
          </div>
        </button>
      `;
    }).join('');

    els.viewport.innerHTML = `
      <div class="page-header">
        <div>
          <span class="mono-xs accent-text">INVENTÁRIO PERSISTENTE</span>
          <h1 class="page-title">Evidências Coletadas</h1>
          <p class="page-sub">Toque em qualquer evidência registrada para reabrir o laudo completo.</p>
        </div>
        <span class="stamp">${s.evidences.length}/6 COLETADAS</span>
      </div>
      <div class="evidence-grid">${cards}</div>
    `;
  }

  function openFileModal(doc) {
    if (!doc) return;
    Audio.playKey();
    els.evDialogCode.textContent = `${doc.code} · CAP-0${doc.chapter}`;
    els.evDialogTitle.textContent = doc.title;

    let extraHtml = '';
    if (doc.interactive === 'facade-photo') {
      extraHtml = `<div class="photo-frame" style="margin-bottom:0.85rem;">${Art.facadeSVG(100)}</div>`;
    } else if (doc.interactive === 'rec-301') {
      extraHtml = `<div class="quote-reveal" style="margin:0 0 0.85rem;">
                     <span class="stamp stamp-ok">TRANSCRIÇÃO RESTAURADA</span>
                     <blockquote>“${esc(DATA.CH3_REVEAL_QUOTE)}”</blockquote>
                   </div>`;
    } else if (doc.interactive === 'wrong-audio') {
      extraHtml = `<div class="intercepted-card feedback-box is-error" style="margin:0 0 0.85rem;">
                     <div class="intercepted-head">
                       <span class="stamp stamp-confidential">LINHA ERRADA</span>
                       <span class="mono-xs">ÁUDIO PRESERVADO</span>
                     </div>
                     <button type="button" class="btn btn-subtle intercepted-play-btn" id="file-play-wrong">▶ Ouvir gravação</button>
                     <blockquote class="intercepted-quote">${esc(DATA.CH4_WRONG_TRANSCRIPT)}</blockquote>
                   </div>`;
    }

    const fullPhone = State.getCh4FullPhone();
    const docText = doc.code === 'LOG-401'
      ? doc.text.replace('(31) 98971-7218', fullPhone)
      : doc.text;
    els.evDialogBody.innerHTML = `
      <div class="stamp-row"><span class="stamp">${esc(doc.tag)}</span></div>
      ${extraHtml}
      <p class="ev-modal-desc">${esc(docText)}</p>
    `;
    if (typeof els.evDialog.showModal === 'function') {
      els.evDialog.showModal();
    }
    const playBtn = document.getElementById('file-play-wrong');
    if (playBtn) {
      playBtn.addEventListener('click', function () {
        Audio.unlock();
        Audio.playVoice(DATA.CH4_WRONG_AUDIO_SRC, true, function (playing) {
          playBtn.textContent = playing ? '■ Parar gravação' : '▶ Ouvir gravação';
        });
      });
    }
  }

  function renderFiles() {
    State.markFilesSeen();
    syncChrome();
    const docs = State.getUnlockedDocuments();
    const fullPhone = State.getCh4FullPhone();
    const listHtml = docs.length
      ? docs.map(function (d, idx) {
          const isInteractive = Boolean(d.interactive);
          const displayText = d.code === 'LOG-401' ? d.text.replace('(31) 98971-7218', fullPhone) : d.text;
          return `
            <button type="button" class="file-card file-card-btn ${isInteractive ? 'is-interactive' : ''}" data-file-idx="${idx}">
              <div class="file-card-top">
                <span class="mono-xs accent-text">${esc(d.code)} · CAP-0${d.chapter}</span>
                <span class="stamp">${esc(d.tag)}</span>
              </div>
              <h3>${esc(d.title)}</h3>
              <p>${esc(displayText)}</p>
              ${isInteractive ? '<span class="mono-xs accent-text file-open-cta">Toque para abrir registro completo →</span>' : ''}
            </button>
          `;
        }).join('')
      : '<p class="muted-sm">Nenhum documento desbloqueado ainda.</p>';

    els.viewport.innerHTML = `
      <div class="panel hero-dossier-panel" style="margin-bottom:0.9rem;">
        <img src="assets/frasco-evidencia.jpg" alt="" class="hero-dossier-bg" aria-hidden="true" />
        <div class="hero-dossier-fg">
          <div class="page-header" style="margin-bottom:0;">
            <div>
              <span class="mono-xs accent-text">ARQUIVO DO DEPARTAMENTO</span>
              <h1 class="page-title">Documentos e Depoimentos</h1>
              <p class="page-sub">Toque em qualquer registro para inspecionar no dossiê (incluindo fotos e áudios recuperados).</p>
            </div>
            <span class="stamp">${docs.length} REGISTROS</span>
          </div>
        </div>
      </div>
      <div class="file-list">${listHtml}</div>
    `;

    els.viewport.querySelectorAll('[data-file-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const doc = docs[Number(btn.dataset.fileIdx)];
        if (doc) openFileModal(doc);
      });
    });
  }

  /* ========================================================================
     RELATÓRIO FINAL — REVELAÇÃO (aqui os nomes reais aparecem pela 1ª vez!)
     ======================================================================== */
  function renderReport() {
    const s = State.get();
    if (!s.report.unlocked && !s.completedChapters.includes(7)) {
      els.viewport.innerHTML = `
        <div class="panel">
          <span class="stamp stamp-confidential">ACESSO RESTRITO</span>
          <h1 class="page-title" style="margin-top:0.5rem;">Relatório Final Bloqueado</h1>
          <p class="page-sub">Conclua as conexões essenciais e o replay das 6 evidências no Capítulo 7 (Quadro de Investigação) para autorizar o acesso ao arquivo original.</p>
          <div class="btn-row" style="margin-top:1rem;">
            <button type="button" class="btn btn-primary" data-nav="board">Ir para o Quadro</button>
            <button type="button" class="btn btn-subtle" data-nav="hub">Voltar à Central</button>
          </div>
        </div>
      `;
      return;
    }

    s.report.visited = true;
    State.save();

    const fr = DATA.FINAL_REPORT;
    const bo = fr.boletim;
    const rev = Boolean(s.report.declassified);

    const boletimHtml = rev && bo
      ? `
        <section class="boletim-card" aria-label="Boletim de Ocorrência">
          <div class="boletim-top">
            <div>
              <span class="mono-xs accent-text">${esc(bo.code)} · REGISTRO ESPECIAL</span>
              <h2 class="boletim-crime-title">${esc(bo.crimeTitle)}</h2>
              <p class="boletim-crime-sub">${esc(bo.crimeSubtitle)}</p>
            </div>
            <span class="stamp stamp-confidential stamp-anim">CULPADA</span>
          </div>

          <dl class="boletim-grid">
            <div>
              <dt>ENQUADRAMENTO</dt>
              <dd>${esc(bo.article)}</dd>
            </div>
            <div>
              <dt>SUSPEITA PRINCIPAL</dt>
              <dd>${esc(bo.suspect)}</dd>
            </div>
            <div>
              <dt>VÍTIMA</dt>
              <dd>${esc(bo.victim)}</dd>
            </div>
            <div>
              <dt>CÚMPLICES</dt>
              <dd>${esc(bo.accomplices)}</dd>
            </div>
          </dl>

          <div class="boletim-sentence">
            <span class="mono-xs accent-text">PENA APLICADA · SEM FIANÇA</span>
            <p>${esc(bo.sentence)}</p>
          </div>

          <div class="boletim-offenses">
            ${bo.offenses.map(function (of) {
              return `
                <div class="offense-item">
                  <span class="mono-xs accent-text">${esc(of.code)}</span>
                  <strong>${esc(of.title)}</strong>
                  <span>${esc(of.text)}</span>
                </div>
              `;
            }).join('')}
          </div>

          <div class="boletim-actions">
            <button type="button" class="btn btn-primary" id="btn-bo-confess" ${s.report.boStatus === 'confessed' ? 'disabled' : ''}>
              ${s.report.boStatus === 'confessed' ? 'Confissão Registrada' : 'Registrar Confissão'}
            </button>
            <button type="button" class="btn btn-subtle" id="btn-bo-bail">Tentar Pagar Fiança</button>
            <button type="button" class="btn btn-subtle" id="btn-bo-download">Salvar Comprovante (Imagem)</button>
          </div>
          <div id="bo-verdict-reply" class="feedback-box ${s.report.boStatus === 'confessed' ? 'is-ok' : s.report.boStatus === 'bail_denied' ? 'is-error' : 'is-hint'}" ${s.report.boStatus ? '' : 'hidden'}>
            ${s.report.boStatus === 'confessed' ? esc(bo.confessResponse) : s.report.boStatus === 'bail_denied' ? esc(bo.bailResponse) : ''}
          </div>
        </section>
      `
      : '';

    els.viewport.innerHTML = `
      <div class="chapter-topbar">
        <button type="button" class="btn btn-subtle" data-nav="hub">← Central</button>
        <span class="stamp stamp-ok">ACESSO AO ARQUIVO ORIGINAL AUTORIZADO</span>
      </div>

      <article class="report-card">
        <div class="stamp-row">
          <span class="stamp stamp-ok">RELATÓRIO FINAL</span>
          <span class="stamp">CASO 2210</span>
        </div>

        <h1 class="page-title" style="color:var(--gold-bright);">Conclusão da Investigação</h1>

        <p class="report-verdict">${esc(fr.verdict)}</p>

        <div class="identity-grid">
          <div class="identity-card ${rev ? 'is-revealed' : ''}">
            <span class="identity-code">${esc(fr.identities.a.codename)}</span>
            <span class="identity-name">${rev ? esc(fr.identities.a.real) : '████████'}</span>
          </div>
          <div class="identity-card ${rev ? 'is-revealed' : ''}">
            <span class="identity-code">${esc(fr.identities.b.codename)}</span>
            <span class="identity-name">${rev ? esc(fr.identities.b.real) : '████████'}</span>
          </div>
        </div>

        ${!rev ? `
          <div style="text-align:center;margin:1.1rem 0;">
            <button type="button" class="btn btn-primary btn-lg" id="btn-declassify">
              Desclassificar Identidades Reais
            </button>
          </div>
        ` : `
          ${boletimHtml}

          <div class="chronicle-text">
            ${fr.chronicle.map(function (p) { return `<p>${esc(p)}</p>`; }).join('')}
          </div>

          <div class="official-date-banner">${esc(fr.officialDate)}</div>

          <div style="text-align:center;margin-top:1.1rem;">
            <button type="button" class="btn btn-primary btn-lg" data-nav="finale">
              Abrir Arquivo Original →
            </button>
          </div>
        `}
      </article>
    `;

    const decBtn = document.getElementById('btn-declassify');
    if (decBtn) {
      decBtn.addEventListener('click', function () {
        s.report.declassified = true;
        State.save();
        Audio.playStamp();
        Audio.playSuccess();
        syncChrome();
        renderReport();
      });
    }

    function downloadBOCertificate() {
      const c = document.createElement('canvas');
      c.width = 1080;
      c.height = 1350;
      const g = c.getContext('2d');
      if (!g) return;

      // Fundo quente cinematográfico
      const bg = g.createLinearGradient(0, 0, 0, 1350);
      bg.addColorStop(0, '#241819');
      bg.addColorStop(0.55, '#130d10');
      bg.addColorStop(1, '#1d1414');
      g.fillStyle = bg;
      g.fillRect(0, 0, 1080, 1350);

      // Brilho dourado topo
      const glow = g.createRadialGradient(540, 220, 40, 540, 220, 580);
      glow.addColorStop(0, 'rgba(245, 204, 122, 0.28)');
      glow.addColorStop(1, 'rgba(245, 204, 122, 0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, 1080, 1350);

      // Moldura dupla dourada
      g.strokeStyle = 'rgba(235, 196, 110, 0.65)';
      g.lineWidth = 4;
      g.strokeRect(56, 56, 968, 1238);
      g.strokeStyle = 'rgba(235, 196, 110, 0.28)';
      g.lineWidth = 2;
      g.strokeRect(76, 76, 928, 1198);

      g.textAlign = 'center';
      g.fillStyle = '#e5be6a';
      g.font = '600 26px "IBM Plex Mono", monospace';
      g.fillText('BO Nº 2210/2025 · OPERAÇÃO PONTO FARMA', 540, 170);

      // Carimbo CULPADA
      g.save();
      g.translate(540, 290);
      g.rotate(-0.08);
      g.strokeStyle = '#f09595';
      g.lineWidth = 6;
      g.strokeRect(-165, -46, 330, 92);
      g.fillStyle = '#f09595';
      g.font = '700 54px "IBM Plex Mono", monospace';
      g.fillText('CULPADA', 0, 18);
      g.restore();

      g.fillStyle = '#fde4a4';
      g.font = '700 66px "Barlow Condensed", sans-serif';
      g.fillText('VOCÊ ROUBOU O', 540, 465);
      g.fillText('CORAÇÃO DO KEVIN', 540, 540);

      g.fillStyle = '#e6dfd3';
      g.font = 'italic 32px Georgia, serif';
      g.fillText('E saiu da farmácia sem passar no caixa —', 540, 615);
      g.fillText('nem deixou recibo.', 540, 660);

      // Divisor
      g.strokeStyle = 'rgba(235, 196, 110, 0.4)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(190, 720);
      g.lineTo(890, 720);
      g.stroke();

      g.textAlign = 'left';
      g.font = '600 24px "IBM Plex Mono", monospace';
      g.fillStyle = '#e5be6a';
      g.fillText('SUSPEITA PRINCIPAL:', 130, 795);
      g.fillStyle = '#faf0e0';
      g.font = '400 30px "IBM Plex Sans", sans-serif';
      g.fillText('Iara (Atendente da Ponto Farma)', 130, 840);

      g.font = '600 24px "IBM Plex Mono", monospace';
      g.fillStyle = '#e5be6a';
      g.fillText('PROVA Nº 001:', 130, 915);
      g.fillStyle = '#faf0e0';
      g.font = '400 30px "IBM Plex Sans", sans-serif';
      g.fillText('Uma simples manteiga de cacau', 130, 960);

      g.font = '600 24px "IBM Plex Mono", monospace';
      g.fillStyle = '#e5be6a';
      g.fillText('SENTENÇA:', 130, 1035);
      g.fillStyle = '#faf0e0';
      g.font = '400 28px "IBM Plex Sans", sans-serif';
      g.fillText('Prisão perpétua ao lado do Kevin (sem fiança).', 130, 1080);

      g.textAlign = 'center';
      g.fillStyle = '#fde4a4';
      g.font = '700 48px "Barlow Condensed", sans-serif';
      g.fillText('27 DE OUTUBRO DE 2025', 540, 1190);
      g.fillStyle = '#d6c5ab';
      g.font = '500 22px "IBM Plex Mono", monospace';
      g.fillText('CASO ENCERRADO · HISTÓRIA EM ANDAMENTO', 540, 1236);

      try {
        const link = document.createElement('a');
        link.download = 'comprovante-bo-2210-kevin-e-iara.png';
        link.href = c.toDataURL('image/png');
        link.click();
        toast('Comprovante do BO 2210 salvo!');
      } catch (e) {
        toast('Não foi possível baixar a imagem neste navegador.');
      }
    }

    const boReply = document.getElementById('bo-verdict-reply');
    const confessBtn = document.getElementById('btn-bo-confess');
    if (confessBtn && boReply && bo) {
      confessBtn.addEventListener('click', function () {
        s.report.boStatus = 'confessed';
        State.save();
        Audio.playStamp();
        Audio.playSuccess();
        boReply.hidden = false;
        boReply.className = 'feedback-box is-ok';
        boReply.textContent = bo.confessResponse;
        confessBtn.disabled = true;
        confessBtn.textContent = 'Confissão Registrada';
        toast('Confissão registrada no BO 2210!');
      });
    }

    const bailBtn = document.getElementById('btn-bo-bail');
    if (bailBtn && boReply && bo) {
      bailBtn.addEventListener('click', function () {
        s.report.boStatus = 'bail_denied';
        State.save();
        Audio.playError();
        Audio.vibrate([30, 25, 30]);
        boReply.hidden = false;
        boReply.className = 'feedback-box is-error';
        boReply.textContent = bo.bailResponse;
        toast('Fiança negada pelo tribunal.');
      });
    }

    const dlBtn = document.getElementById('btn-bo-download');
    if (dlBtn) {
      dlBtn.addEventListener('click', function () {
        Audio.playButton('primary');
        downloadBOCertificate();
      });
    }
  }

  /* ========================================================================
     FINAL EMOCIONAL (dissolve luminoso, carta exata, partículas douradas)
     ======================================================================== */
  function startParticles(canvas) {
    stopParticles();
    if (!canvas || State.get().reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = (canvas.width = canvas.offsetWidth || 600);
    let h = (canvas.height = canvas.offsetHeight || 700);
    const motes = Array.from({ length: 34 }, function () {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.2,
        vy: 0.16 + Math.random() * 0.34,
        vx: (Math.random() - 0.5) * 0.18,
        a: 0.25 + Math.random() * 0.55
      };
    });

    function frame() {
      ctx.clearRect(0, 0, w, h);
      motes.forEach(function (m) {
        m.y -= m.vy;
        m.x += m.vx;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 214, 140, ${m.a})`;
        ctx.fill();
      });
      particleRaf = requestAnimationFrame(frame);
    }
    particleRaf = requestAnimationFrame(frame);
  }

  function renderFinale() {
    const s = State.get();
    s.finale.visited = true;
    State.save();
    syncChrome();

    const ef = DATA.EMOTIONAL_FINALE;
    const letterHtml = ef.letterParagraphs.map(function (p, i) {
      return `<p style="animation-delay:${(0.18 + i * 0.22).toFixed(2)}s;">${esc(p)}</p>`;
    }).join('');

    els.viewport.innerHTML = `
      <section class="finale-wrap" aria-label="Arquivo Original">
        <canvas id="finale-canvas" class="finale-particles" aria-hidden="true"></canvas>
        <div class="finale-content">
          <div class="finale-art">${Art.cocoaButterSVG({ size: 96, glow: true, romantic: true })}</div>
          <span class="mono-xs accent-text">ARQUIVO ORIGINAL · CASO 2210</span>

          <div class="finale-letter">${letterHtml}</div>

          <div class="finale-closing">
            <p class="finale-date">${esc(ef.dateStamp)}</p>
            <p class="finale-status">${esc(ef.line1)}</p>
            <p class="finale-status" style="color:var(--gold-bright);">${esc(ef.line2)}</p>
          </div>

          <div class="finale-actions">
            <button type="button" class="btn btn-primary" data-nav="hub">Revisitar investigação</button>
            <button type="button" class="btn btn-subtle" id="finale-music-btn">
              ${Audio.isMuted() ? 'Ativar música suave' : 'Silenciar música'}
            </button>
          </div>
        </div>
      </section>
    `;

    startParticles(document.getElementById('finale-canvas'));

    const musicBtn = document.getElementById('finale-music-btn');
    if (musicBtn) {
      musicBtn.addEventListener('click', function () {
        Audio.unlock();
        const nextMuted = !Audio.isMuted();
        Audio.setMuted(nextMuted);
        State.get().muted = nextMuted;
        State.save();
        musicBtn.textContent = nextMuted ? 'Ativar música suave' : 'Silenciar música';
        syncChrome();
      });
    }
  }

  /* ========================================================================
     NAVEGAÇÃO CENTRAL
     ======================================================================== */
  function navigate(view, chapterId) {
    stopParticles();
    Audio.stopVoice();
    const s = State.get();
    s.currentView = view;
    if (view === 'chapter') {
      s.activeChapter = chapterId;
    } else {
      s.activeChapter = null;
    }
    State.save();
    syncChrome();

    if (view === 'hub') renderHub();
    else if (view === 'evidences') renderEvidences();
    else if (view === 'files') renderFiles();
    else if (view === 'board') Chapters.renderBoard(els.viewport, api, true);
    else if (view === 'chapter') Chapters.render(chapterId, els.viewport, api);
    else if (view === 'report') renderReport();
    else if (view === 'finale') renderFinale();

    window.scrollTo({ top: 0, behavior: s.reducedMotion ? 'auto' : 'smooth' });
  }

  /* Desbloqueio silencioso da trilha sonora ao primeiro toque em qualquer área após a cutscene */
  document.addEventListener('pointerdown', function () {
    const s = State.get();
    if (s.bootComplete && !Audio.isMuted()) {
      Audio.unlock();
      if (s.currentView === 'finale' || (s.currentView === 'report' && s.report.declassified)) {
        Audio.setMode('romantic');
      } else {
        Audio.setMode('police');
      }
    }
  }, { passive: true });

  /* Som tátil estilo investigação para TODOS os botões da interface */
  document.addEventListener('pointerdown', function (ev) {
    const target = ev.target && ev.target.closest ? ev.target.closest('button, summary, .photo-hotspot, [data-node]') : null;
    if (!target || target.disabled) return;
    if (target.id === 'intro-start-overlay') {
      Audio.unlock();
      Audio.playButton('primary');
      return;
    }
    Audio.unlock();
    if (target.classList.contains('btn-danger')) {
      Audio.playButton('danger');
    } else if (target.classList.contains('btn-primary')) {
      Audio.playButton('primary');
    } else if (target.classList.contains('nav-item') || target.classList.contains('doc-tab') || target.hasAttribute('data-nav')) {
      Audio.playButton('nav');
    } else if (target.classList.contains('chapter-card') || target.classList.contains('evidence-card') || target.classList.contains('board-node')) {
      Audio.playButton('card');
    } else if (target.classList.contains('icon-btn') || target.id === 'ch1-toggle-filter') {
      Audio.playButton('toggle');
    } else {
      Audio.playButton('key');
    }
  }, { capture: true, passive: true });

  /* Delegação global de cliques para links de navegação / evidência */
  document.addEventListener('click', function (ev) {
    const navBtn = ev.target.closest('[data-nav]');
    if (navBtn) {
      Audio.unlock();
      Audio.playKey();
      navigate(navBtn.dataset.nav);
      return;
    }

    const chBtn = ev.target.closest('[data-open-chapter]');
    if (chBtn && !chBtn.disabled) {
      const id = Number(chBtn.dataset.openChapter);
      if (!State.isChapterUnlocked(id)) return;
      Audio.unlock();
      Audio.playKey();
      navigate('chapter', id);
      return;
    }

    const evBtn = ev.target.closest('[data-open-evidence]');
    if (evBtn) {
      ev.stopPropagation();
      Audio.unlock();
      openEvidenceModal(evBtn.dataset.openEvidence);
      return;
    }

    const closeBtn = ev.target.closest('[data-close-dialog]');
    if (closeBtn) {
      const d = document.getElementById(closeBtn.dataset.closeDialog);
      if (d && d.open) d.close();
    }
  });

  /* Teclado físico para o terminal numérico do Capítulo 4 */
  document.addEventListener('keydown', function (ev) {
    const s = State.get();
    if (!s.bootComplete || s.currentView !== 'chapter' || s.activeChapter !== 4 || s.ch4.solved) return;
    if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) return;
    if (/^[0-9]$/.test(ev.key)) {
      const k = document.querySelector(`[data-key="${ev.key}"]`);
      if (k) k.click();
    } else if (ev.key === 'Backspace') {
      const k = document.querySelector('[data-key="⌫"]');
      if (k) k.click();
    } else if (ev.key === 'Enter') {
      const c = document.getElementById('ch4-confirm');
      if (c && !c.disabled) c.click();
    }
  });

  /* ========================================================================
     CUTSCENE CINEMATOGRÁFICA LIMPA + BRIEFING DO TERMINAL
     (sem player, sem pausa, sem pular)
     ======================================================================== */
  let introTransitioning = false;
  let allowIntroPause = false;
  let cutscenePlaying = false;

  function finishTypingIntro() {
    if (typeInterval) {
      clearInterval(typeInterval);
      typeInterval = null;
    }
    els.bootIntroText.textContent = DATA.INTRO_TEXT;
    els.bootSkipType.hidden = true;
  }

  function stopIntroVideo() {
    allowIntroPause = true;
    cutscenePlaying = false;
    if (els.introVideo) {
      try {
        els.introVideo.pause();
      } catch (e) {}
    }
  }

  function showBriefingCard(fromVideo) {
    if (introTransitioning) return;
    introTransitioning = true;
    stopIntroVideo();

    function revealDossier() {
      if (els.bootVideoStage) {
        els.bootVideoStage.hidden = true;
        els.bootVideoStage.classList.remove('is-fading');
      }
      if (els.bootCard) els.bootCard.hidden = false;
      els.bootLog.innerHTML = '';
      els.bootDossier.hidden = true;
      els.bootIntroText.textContent = '';
      els.bootSkipType.hidden = false;

      if (fromVideo) {
        // Quando vem do vídeo, os textos de boot já foram exibidos na abertura cinematográfica
        DATA.BOOT_LINES.forEach(function (line, idx) {
          const div = document.createElement('div');
          div.className = 'boot-log-line' + (idx === DATA.BOOT_LINES.length - 1 ? ' is-auth' : '');
          div.textContent = `> ${line}`;
          els.bootLog.appendChild(div);
        });
        els.bootDossier.hidden = false;
        let pos = 0;
        if (State.get().reducedMotion) {
          finishTypingIntro();
        } else {
          if (typeInterval) clearInterval(typeInterval);
          typeInterval = setInterval(function () {
            pos += 3;
            els.bootIntroText.textContent = DATA.INTRO_TEXT.slice(0, pos);
            if (pos >= DATA.INTRO_TEXT.length) finishTypingIntro();
          }, 22);
        }
        introTransitioning = false;
        return;
      }

      // Fallback textual animado caso vídeo falhe ou seja desativado
      const lines = DATA.BOOT_LINES;
      lines.forEach(function (line, idx) {
        setTimeout(function () {
          const div = document.createElement('div');
          div.className = 'boot-log-line' + (idx === lines.length - 1 ? ' is-auth' : '');
          div.textContent = `> ${line}`;
          els.bootLog.appendChild(div);
          if (idx === lines.length - 1) {
            Audio.playBoot();
            setTimeout(function () {
              els.bootDossier.hidden = false;
              let pos = 0;
              if (State.get().reducedMotion) {
                finishTypingIntro();
              } else {
                if (typeInterval) clearInterval(typeInterval);
                typeInterval = setInterval(function () {
                  pos += 3;
                  els.bootIntroText.textContent = DATA.INTRO_TEXT.slice(0, pos);
                  if (pos >= DATA.INTRO_TEXT.length) finishTypingIntro();
                }, 24);
              }
              introTransitioning = false;
            }, 340);
          }
        }, idx * 380);
      });
    }

    if (fromVideo && els.bootVideoStage && !els.bootVideoStage.hidden && !State.get().reducedMotion) {
      els.bootVideoStage.classList.add('is-fading');
      setTimeout(revealDossier, 520);
    } else {
      revealDossier();
    }
  }

  function getPreferredIntroVideoSrc() {
    if (!els.introVideo) return '';
    const mobileSrc = els.introVideo.dataset.srcMobile || 'assets/intro-caso-2210-mobile.mp4';
    const desktopSrc = els.introVideo.dataset.srcDesktop || 'assets/intro-caso-2210.mp4';
    // Celular em pé (<= 767px) usa versão vertical; tablet e notebook/desktop usam widescreen
    const isMobilePortrait =
      window.matchMedia && window.matchMedia('(max-width: 767px) and (orientation: portrait)').matches;
    return isMobilePortrait ? mobileSrc : desktopSrc;
  }

  function ensureIntroVideoSource() {
    if (!els.introVideo) return;
    const targetSrc = getPreferredIntroVideoSrc();
    if (els.introVideo.getAttribute('src') !== targetSrc) {
      els.introVideo.setAttribute('src', targetSrc);
      try {
        els.introVideo.load();
      } catch (e) {}
    }
  }

  function runBootSequence() {
    introTransitioning = false;
    Audio.setMode('idle');
    els.bootScreen.hidden = false;
    els.shell.hidden = true;
    if (typeInterval) {
      clearInterval(typeInterval);
      typeInterval = null;
    }

    if (els.introVideo && els.bootVideoStage) {
      allowIntroPause = false;
      cutscenePlaying = false;
      ensureIntroVideoSource();
      els.bootCard.hidden = true;
      els.bootVideoStage.hidden = false;
      els.bootVideoStage.classList.remove('is-fading');
      els.introStartOverlay.hidden = true;
      try {
        els.introVideo.currentTime = 0;
        els.introVideo.muted = Audio.isMuted();
      } catch (e) {}
      // Tenta iniciar a cutscene imediatamente em tela cheia e sem controles
      const autoPromise = els.introVideo.play();
      if (autoPromise && typeof autoPromise.then === 'function') {
        autoPromise
          .then(function () {
            cutscenePlaying = true;
            els.introStartOverlay.hidden = true;
          })
          .catch(function () {
            // Navegador exigiu gesto do usuário para reproduzir com som: mostra apenas o gatilho limpo
            cutscenePlaying = false;
            els.introStartOverlay.hidden = false;
          });
      } else {
        els.introStartOverlay.hidden = false;
      }
    } else {
      showBriefingCard(false);
    }
  }

  function startIntroVideoPlayback() {
    if (!els.introVideo) {
      showBriefingCard(false);
      return;
    }
    ensureIntroVideoSource();
    Audio.unlock();
    allowIntroPause = false;
    els.introVideo.muted = Audio.isMuted();
    els.introStartOverlay.hidden = true;
    const playPromise = els.introVideo.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(function () {
          cutscenePlaying = true;
        })
        .catch(function () {
          els.introVideo.muted = true;
          els.introVideo.play().then(function () {
            cutscenePlaying = true;
          }).catch(function () {
            showBriefingCard(false);
          });
        });
    } else {
      cutscenePlaying = true;
    }
  }

  function enterAppShell() {
    stopIntroVideo();
    const s = State.get();
    s.bootComplete = true;
    s.introRead = true;
    State.save();
    els.bootScreen.hidden = true;
    els.shell.hidden = false;
    Audio.unlock();
    syncChrome();
    startRadioLoop();
    navigate(s.currentView || 'hub', s.activeChapter || null);
  }

  /* Controles de áudio / configurações */
  function toggleMute() {
    Audio.unlock();
    const next = !Audio.isMuted();
    Audio.setMuted(next);
    State.get().muted = next;
    State.save();
    syncChrome();
  }

  els.btnMute.addEventListener('click', toggleMute);
  els.btnBootAudio.addEventListener('click', toggleMute);
  els.bootSkipType.addEventListener('click', finishTypingIntro);

  /* Cutscene limpa: sem pausa, sem barra, sem pular */
  if (els.introStartOverlay) {
    els.introStartOverlay.addEventListener('click', startIntroVideoPlayback);
  }
  if (els.btnReplayIntroVideo) {
    els.btnReplayIntroVideo.addEventListener('click', function () {
      runBootSequence();
      startIntroVideoPlayback();
    });
  }
  if (els.introVideo) {
    els.introVideo.addEventListener('contextmenu', function (ev) {
      ev.preventDefault();
    });
    els.introVideo.addEventListener('pause', function () {
      // Impede pausar durante a cutscene (tecla de mídia, clique etc.)
      if (cutscenePlaying && !allowIntroPause && !els.introVideo.ended) {
        els.introVideo.play().catch(function () {});
      }
    });
    els.introVideo.addEventListener('ended', function () {
      allowIntroPause = true;
      cutscenePlaying = false;
      showBriefingCard(true);
    });
    els.introVideo.addEventListener('error', function () {
      allowIntroPause = true;
      cutscenePlaying = false;
      showBriefingCard(false);
    });
  }
  document.addEventListener('keydown', function (ev) {
    if (cutscenePlaying && (ev.key === ' ' || ev.key === 'k' || ev.key === 'K' || ev.key === 'Escape')) {
      ev.preventDefault();
    }
  });

  els.btnStartCase.addEventListener('click', function () {
    Audio.unlock();
    Audio.playStamp();
    enterAppShell();
  });

  els.btnSettings.addEventListener('click', function () {
    Audio.playKey();
    els.resetConfirmBox.hidden = true;
    syncChrome();
    if (typeof els.settingsDialog.showModal === 'function') els.settingsDialog.showModal();
  });

  els.settingToggleAudio.addEventListener('click', toggleMute);

  els.settingToggleMotion.addEventListener('click', function () {
    const s = State.get();
    s.reducedMotion = !s.reducedMotion;
    State.save();
    syncChrome();
    if (s.reducedMotion) stopParticles();
  });

  els.settingReplayBoot.addEventListener('click', function () {
    if (els.settingsDialog.open) els.settingsDialog.close();
    runBootSequence();
  });

  els.settingResetBtn.addEventListener('click', function () {
    els.resetConfirmBox.hidden = false;
  });

  els.resetConfirmNo.addEventListener('click', function () {
    els.resetConfirmBox.hidden = true;
  });

  els.resetConfirmYes.addEventListener('click', function () {
    State.reset();
    if (els.settingsDialog.open) els.settingsDialog.close();
    toast('Investigação reiniciada.');
    syncChrome();
    runBootSequence();
  });

  // Easter egg: tocar 5x no selo 2210 do topo
  let badgeTaps = 0;
  let badgeTimer = null;
  const brandBadge = document.querySelector('.brand-badge');
  if (brandBadge) {
    brandBadge.addEventListener('click', function (ev) {
      badgeTaps += 1;
      clearTimeout(badgeTimer);
      badgeTimer = setTimeout(function () { badgeTaps = 0; }, 2200);
      if (badgeTaps >= 5) {
        ev.preventDefault();
        ev.stopPropagation();
        badgeTaps = 0;
        const eg = DATA.EASTER_EGGS.badge;
        State.unlockEasterEgg('badge');
        Audio.playSuccess();
        showUnlockBanner(eg.code, eg.title);
        toast(eg.text);
      }
    });
  }

  wireDialogDismiss(els.evDialog);
  wireDialogDismiss(els.settingsDialog);

  /* API pública para capítulos */
  const api = {
    navigate: navigate,
    syncChrome: syncChrome,
    toast: toast,
    openEvidenceModal: openEvidenceModal,
    showUnlockBanner: showUnlockBanner,
    runFinalTransitionSequence: runFinalTransitionSequence
  };

  /* Bloqueio de zoom (pinça no iOS/Android e Ctrl+scroll no desktop) */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (evtName) {
    document.addEventListener(evtName, function (ev) {
      ev.preventDefault();
    }, { passive: false });
  });
  document.addEventListener('touchmove', function (ev) {
    if (ev.touches && ev.touches.length > 1) {
      ev.preventDefault();
    }
  }, { passive: false });
  document.addEventListener('wheel', function (ev) {
    if (ev.ctrlKey) {
      ev.preventDefault();
    }
  }, { passive: false });

  /* Pré-carregamento silencioso para troca de capítulos sem piscar imagem */
  function preloadAssets() {
    [
      'assets/dossie-stack.jpg',
      'assets/fachada-ponto-farma.jpg',
      'assets/cena-farmacia.jpg',
      'assets/ev-gravador.png',
      'assets/ev-bilhete.png',
      'assets/scanner-digital.jpg',
      'assets/frasco-evidencia.jpg'
    ].forEach(function (src) {
      const img = new Image();
      img.src = src;
    });
    if (DATA.CH4_WRONG_AUDIO_SRC) {
      Audio.preloadVoice(DATA.CH4_WRONG_AUDIO_SRC);
    }
  }

  /* Inicialização com restauração completa de localStorage */
  const saved = State.load();
  Audio.setMuted(Boolean(saved.muted));
  syncChrome();
  preloadAssets();

  if (saved.bootComplete) {
    els.bootScreen.hidden = true;
    els.shell.hidden = false;
    startRadioLoop();
    navigate(saved.currentView || 'hub', saved.activeChapter || null);
  } else {
    runBootSequence();
  }
})();
