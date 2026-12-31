/* ==========================================================================
   OPERAÇÃO PONTO FARMA — CASO 2210
   Gerenciamento de estado e persistência automática em localStorage.
   Salva progresso de capítulos, evidências, documentos, conexões do quadro
   e estado interno de cada minigame resolvido.
   ========================================================================== */

window.OP2210 = window.OP2210 || {};

window.OP2210.State = (function () {
  const KEY = window.OP2210.DATA.STORAGE_KEY;

  function createDefault() {
    return {
      bootComplete: false,
      introRead: false,
      muted: false,
      reducedMotion: false,
      currentView: 'hub', // 'hub' | 'evidences' | 'files' | 'board' | 'chapter' | 'report' | 'finale'
      activeChapter: null,
      unlockedChapters: [1],
      completedChapters: [],
      evidences: [], // ['EV-001', ...]
      secondaryNotes: [], // ['NOTA-201', ...]
      unseenEvidences: 0,
      unseenFiles: 0,
      easterEggs: [],
      radioIndex: 0,

      // Estado persistido por capítulo / fase
      ch1: {
        inspectedDocs: [],
        photoEnhanced: false,
        contrastLevel: 0,
        falseLeadChecked: false,
        falseLeadDiscarded: false,
        selectedLocation: null,
        attempts: 0,
        hintLevel: 0,
        solved: false
      },
      ch2: {
        inspectedItems: [],
        cocoaZoomed: false,
        hintLevel: 0,
        solved: false
      },
      ch3: {
        audioAnswers: { s1: '', s2: '', s3: '', s4: '' },
        audioAttempts: 0,
        audioHintLevel: 0,
        audioSolved: false,
        timelineOrder: ['t3', 't1', 't5', 't2', 't4'],
        timelineAttempts: 0,
        timelineHintLevel: 0,
        timelineSolved: false,
        solved: false
      },
      ch4: {
        selectedDigit: '',
        targetDigit: '1',
        triedDigits: [],
        readLogs: [],
        attempts: 0,
        hintLevel: 0,
        solved: false
      },
      ch5: {
        readDocs: [],
        timelineOrder: ['c5_3', 'c5_1', 'c5_5', 'c5_2', 'c5_4'],
        attempts: 0,
        hintLevel: 0,
        solved: false
      },
      ch6: {
        visitedNodes: [],
        // phaseOrder 1..4 -> nodeId
        matches: { 1: '', 2: '', 3: '', 4: '' },
        periodMatches: { 1: '', 2: '', 3: '', 4: '' },
        attempts: 0,
        hintLevel: 0,
        solved: false
      },
      ch7: {
        edges: [], // array of 'a|b' sorted alphabetically
        bonusFound: false,
        hintLevel: 0,
        hintTargetKey: '',
        replayCompleted: false,
        replayIndex: 0,
        hintPair: null,
        solved: false
      },
      report: {
        declassified: false,
        unlocked: false,
        visited: false,
        boStatus: '' // '' | 'confessed' | 'bail_denied'
      },
      finale: {
        visited: false
      }
    };
  }

  let data = createDefault();

  function deepMerge(target, source) {
    if (!source || typeof source !== 'object') return target;
    const out = Object.assign({}, target);
    Object.keys(source).forEach(function (k) {
      const sv = source[k];
      const tv = target[k];
      if (sv && typeof sv === 'object' && !Array.isArray(sv) && tv && typeof tv === 'object' && !Array.isArray(tv)) {
        out[k] = deepMerge(tv, sv);
      } else {
        out[k] = sv;
      }
    });
    return out;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        data = deepMerge(createDefault(), parsed);
      }
    } catch (e) {
      data = createDefault();
    }
    return data;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      // Silencioso caso localStorage esteja indisponível
    }
  }

  function reset() {
    const keepMuted = data.muted;
    data = createDefault();
    data.muted = keepMuted;
    data.bootComplete = false;
    data.introRead = false;
    save();
    return data;
  }

  function get() {
    return data;
  }

  function addEvidence(evId) {
    if (!data.evidences.includes(evId)) {
      data.evidences.push(evId);
      data.unseenEvidences = (data.unseenEvidences || 0) + 1;
      save();
      return true;
    }
    return false;
  }

  function addSecondaryNote(noteId) {
    if (!data.secondaryNotes.includes(noteId)) {
      data.secondaryNotes.push(noteId);
      data.unseenFiles = (data.unseenFiles || 0) + 1;
      save();
      return true;
    }
    return false;
  }

  function markEvidencesSeen() {
    if (data.unseenEvidences) {
      data.unseenEvidences = 0;
      save();
    }
  }

  function markFilesSeen() {
    if (data.unseenFiles) {
      data.unseenFiles = 0;
      save();
    }
  }

  function unlockEasterEgg(id) {
    if (!Array.isArray(data.easterEggs)) data.easterEggs = [];
    if (!data.easterEggs.includes(id)) {
      data.easterEggs.push(id);
      save();
      return true;
    }
    return false;
  }

  function getCh4TargetDigit() {
    const t = data.ch4 && data.ch4.targetDigit;
    return t === '3' ? '3' : (window.OP2210.DATA.CH4_SOLUTION_DIGIT || '1');
  }

  function getCh4FullPhone() {
    return (
      window.OP2210.DATA.CH4_MASKED_DISPLAY +
      getCh4TargetDigit() +
      window.OP2210.DATA.CH4_SUFFIX_DIGIT
    );
  }

  function getRankLabel() {
    if (data.report.declassified) return 'Cúmplice Oficial';
    const done = data.completedChapters.length;
    if (done >= 7) return 'Chefe de Inteligência';
    if (done >= 5) return 'Especialista 2210';
    if (done >= 3) return 'Agente de Campo';
    if (done >= 1) return 'Investigadora';
    return 'Convocada';
  }

  function completeChapter(chapterId) {
    if (!data.completedChapters.includes(chapterId)) {
      data.completedChapters.push(chapterId);
      data.completedChapters.sort(function (a, b) { return a - b; });
    }
    const next = chapterId + 1;
    if (next <= 7 && !data.unlockedChapters.includes(next)) {
      data.unlockedChapters.push(next);
      data.unlockedChapters.sort(function (a, b) { return a - b; });
      const map = window.OP2210.DATA.DOC_UNLOCK_MAP;
      if (map[next] && map[next].length) {
        data.unseenFiles = (data.unseenFiles || 0) + 1;
      }
    }
    save();
  }

  function isChapterUnlocked(chapterId) {
    return data.unlockedChapters.includes(chapterId);
  }

  function isChapterCompleted(chapterId) {
    return data.completedChapters.includes(chapterId);
  }

  function getProgressPercent() {
    // 7 chapters + report unlock + finale = 9 milestones, capped at 100
    let done = data.completedChapters.length;
    if (data.report.declassified) done += 1;
    if (data.finale.visited) done += 1;
    return Math.min(100, Math.round((done / 9) * 100));
  }

  function getWarmthLevel() {
    if (data.currentView === 'finale') return 1;
    if (data.currentView === 'report') return data.report.declassified ? 0.94 : 0.86;
    if (data.currentView === 'chapter' && data.activeChapter === 7) return 0.78;
    if (data.currentView === 'chapter' && data.activeChapter === 6) return 0.58;
    if (data.currentView === 'chapter' && data.activeChapter === 5) return 0.34;
    // No Hub / outros painéis, mantém uma leve memória dourada proporcional ao progresso após o Cap 4
    if (data.finale.visited) return 0.58;
    if (data.report.unlocked || data.completedChapters.includes(7)) return 0.52;
    if (data.completedChapters.includes(6) || data.unlockedChapters.includes(7)) return 0.48;
    if (data.completedChapters.includes(5) || data.unlockedChapters.includes(6)) return 0.34;
    if (data.unlockedChapters.includes(5)) return 0.22;
    return 0;
  }

  function edgeKey(a, b) {
    return [a, b].sort().join('|');
  }

  function getUnlockedDocuments() {
    const map = window.OP2210.DATA.DOC_UNLOCK_MAP;
    const docs = [];
    // Include docs for any unlocked chapter up to 6
    data.unlockedChapters.forEach(function (ch) {
      if (map[ch]) {
        map[ch].forEach(function (d) {
          // Only show secondary notes from ch2 when inspected (or chapter completed)
          if (ch === 2 && !data.secondaryNotes.includes(d.code) && !data.completedChapters.includes(2)) {
            return;
          }
          docs.push(d);
        });
      }
    });
    return docs;
  }

  return {
    load: load,
    save: save,
    reset: reset,
    get: get,
    addEvidence: addEvidence,
    addSecondaryNote: addSecondaryNote,
    markEvidencesSeen: markEvidencesSeen,
    markFilesSeen: markFilesSeen,
    unlockEasterEgg: unlockEasterEgg,
    getCh4TargetDigit: getCh4TargetDigit,
    getCh4FullPhone: getCh4FullPhone,
    getRankLabel: getRankLabel,
    completeChapter: completeChapter,
    isChapterUnlocked: isChapterUnlocked,
    isChapterCompleted: isChapterCompleted,
    getProgressPercent: getProgressPercent,
    getWarmthLevel: getWarmthLevel,
    edgeKey: edgeKey,
    getUnlockedDocuments: getUnlockedDocuments
  };
})();
