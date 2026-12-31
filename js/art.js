/* ==========================================================================
   OPERAÇÃO PONTO FARMA — CASO 2210
   Módulo visual híbrido:
   - Fotografias cinematográficas otimizadas (fachada, interior, dossiês)
   - Objetos reais com fundo transparente (ev-gravador.png, ev-bilhete.png)
   - Ilustração metálica de alta precisão para a Manteiga de Cacau e ícones
   ========================================================================== */

window.OP2210 = window.OP2210 || {};

window.OP2210.Art = {
  /** Tubo de manteiga de cacau — símbolo recorrente do caso */
  cocoaButterSVG: function (opts) {
    const o = opts || {};
    const glow = o.glow ? 'is-glowing' : '';
    const size = o.size || 120;
    const label = o.romantic ? 'PARA SEMPRE' : 'CACAU 4,5g';
    const uid = o.romantic ? 'R' : glow ? 'G' : 'D';
    return `
      <svg class="art-cocoa ${glow}" viewBox="0 0 120 156" width="${size}" height="${Math.round(size * 1.3)}" role="img" aria-label="Manteiga de cacau">
        <defs>
          <linearGradient id="cbBody${uid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#51381c"/>
            <stop offset="18%" stop-color="#a87d39"/>
            <stop offset="34%" stop-color="#f0cb7e"/>
            <stop offset="56%" stop-color="#c99b4f"/>
            <stop offset="82%" stop-color="#7c5928"/>
            <stop offset="100%" stop-color="#3c2812"/>
          </linearGradient>
          <linearGradient id="cbCap${uid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#3b2f21"/>
            <stop offset="28%" stop-color="#d8c39b"/>
            <stop offset="46%" stop-color="#f7ecd4"/>
            <stop offset="72%" stop-color="#bfa373"/>
            <stop offset="100%" stop-color="#31261a"/>
          </linearGradient>
          <linearGradient id="cbLabel${uid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ddd1b8"/>
            <stop offset="30%" stop-color="#fbf5e8"/>
            <stop offset="70%" stop-color="#efe3c9"/>
            <stop offset="100%" stop-color="#cabaa0"/>
          </linearGradient>
          <radialGradient id="cbAura${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f6cf78" stop-opacity="${o.romantic ? '0.52' : '0.24'}"/>
            <stop offset="58%" stop-color="#d89b44" stop-opacity="${o.romantic ? '0.16' : '0.06'}"/>
            <stop offset="100%" stop-color="#f2cb79" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="78" r="58" fill="url(#cbAura${uid})"/>
        <!-- Sombra realista -->
        <ellipse cx="60" cy="140" rx="26" ry="7" fill="#000" opacity="0.52"/>
        <!-- Corpo superior e tampa chanfrada -->
        <rect x="43" y="16" width="34" height="39" rx="8" fill="url(#cbCap${uid})" stroke="#261c11" stroke-width="0.9"/>
        <ellipse cx="60" cy="19" rx="14" ry="2.2" fill="#fff" opacity="0.32"/>
        <rect x="42.5" y="49" width="35" height="4.5" rx="1" fill="#6f5126" opacity="0.9"/>
        <line x1="43" y1="49" x2="77" y2="49" stroke="#f5dfa8" stroke-width="0.7" opacity="0.55"/>
        <!-- Corpo principal cilíndrico -->
        <rect x="41" y="53" width="38" height="74" rx="4" fill="url(#cbBody${uid})" stroke="#2c1e0f" stroke-width="0.9"/>
        <!-- Etiqueta em papel texturizado -->
        <rect x="45.5" y="65" width="29" height="48" rx="1.8" fill="url(#cbLabel${uid})" stroke="#a68852" stroke-width="0.6"/>
        <rect x="47.5" y="68.5" width="25" height="2" fill="#8b652a"/>
        <text x="60" y="83" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="5.6" font-weight="600" letter-spacing="0.4" fill="#352310">MANTEIGA</text>
        <text x="60" y="91.5" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="5.4" font-weight="500" fill="#6b4a20">DE CACAU</text>
        <line x1="50" y1="96.5" x2="70" y2="96.5" stroke="#b98e47" stroke-width="0.9"/>
        <text x="60" y="105" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="4.4" font-weight="600" fill="#704f24">${label}</text>
        <!-- Base giratória serrilhada -->
        <rect x="41" y="124" width="38" height="12" rx="2.5" fill="#342617" stroke="#1e150b" stroke-width="0.8"/>
        <g stroke="#b98f49" stroke-width="0.9" opacity="0.55">
          <line x1="46" y1="125" x2="46" y2="135"/>
          <line x1="51" y1="125" x2="51" y2="135"/>
          <line x1="56" y1="125" x2="56" y2="135"/>
          <line x1="60" y1="125" x2="60" y2="135"/>
          <line x1="64" y1="125" x2="64" y2="135"/>
          <line x1="69" y1="125" x2="69" y2="135"/>
          <line x1="74" y1="125" x2="74" y2="135"/>
        </g>
        <!-- Brilho especular vertical -->
        <rect x="47" y="21" width="3.2" height="101" rx="1.6" fill="#fff" opacity="0.24"/>
      </svg>`;
  },

  /** Fachada real da farmácia (Capítulo 1 — FOTO-102) com contraste deslizável (0..100) */
  facadeSVG: function (levelOrEnhanced) {
    const level = typeof levelOrEnhanced === 'number'
      ? Math.max(0, Math.min(100, levelOrEnhanced))
      : levelOrEnhanced ? 100 : 0;
    const t = level / 100;
    const brightness = (0.24 + t * 0.82).toFixed(2);
    const contrast = (0.68 + t * 0.42).toFixed(2);
    const grayscale = (0.92 - t * 0.92).toFixed(2);
    const blur = (2.6 - t * 2.6).toFixed(2);
    const vigOpacity = (0.95 - t * 0.65).toFixed(2);
    const revealed = level >= 70;
    return `
      <div class="facade-photo-wrap ${revealed ? 'is-enhanced' : 'is-obscured'}">
        <img
          src="assets/fachada-ponto-farma.jpg"
          alt="Fotografia parcial da fachada do estabelecimento investigado"
          class="facade-photo-img"
          style="filter:brightness(${brightness}) contrast(${contrast}) grayscale(${grayscale}) blur(${blur}px);"
          loading="eager"
          decoding="async"
        />
        <div class="facade-vig" style="opacity:${vigOpacity};" aria-hidden="true"></div>
        <div class="facade-hud" aria-hidden="true">
          <span class="facade-hud-tl">REC · FOTO-102 · 17:58</span>
          <span class="facade-hud-br">CONTRASTE: ${level}% ${revealed ? '· LEGÍVEL' : '· ESCURO'}</span>
        </div>
        <div class="facade-corners" aria-hidden="true"></div>
      </div>`;
  },

  /** Cena fotográfica real do interior da Farmácia Ponto Farma (Capítulo 2) */
  pharmacySceneSVG: function (inspectedIds, foundCocoa) {
    function btnCls(id, extra) {
      const seen = inspectedIds.includes(id) ? 'is-inspected' : '';
      const col = id === 'cocoa_butter' && foundCocoa ? 'is-collected' : '';
      return `photo-hotspot ${seen} ${col} ${extra || ''}`.trim();
    }
    return `
      <div class="photo-scene-wrap" role="region" aria-label="Interior interativo da farmácia Ponto Farma">
        <img
          src="assets/cena-farmacia.jpg"
          alt="Interior da farmácia Ponto Farma ao entardecer com balcão principal, prateleiras, relógio às 17:58 e caixa"
          class="photo-scene-img"
          loading="eager"
          decoding="async"
        />
        <!-- Impressão realista discreta dentro do display acrílico esquerdo -->
        <div class="scene-promo-overlay" aria-hidden="true">
          <span class="promo-kicker">SEMANA</span>
          <strong>LABIAL</strong>
          <span class="promo-sub">Cuidado diário</span>
        </div>

        <!-- Hotspots calibrados sobre a fotografia real -->
        <button type="button" class="${btnCls('clock')}" data-item="clock" style="left:72%;top:6%;width:11.6%;height:22.8%;" aria-label="Relógio da parede (17:58)">
          <span class="hotspot-tag">Relógio</span>
        </button>

        <button type="button" class="${btnCls('vitamins')}" data-item="vitamins" style="left:11.5%;top:30%;width:22.5%;height:19%;" aria-label="Prateleira de vitaminas">
          <span class="hotspot-tag">Vitaminas</span>
        </button>

        <button type="button" class="${btnCls('sunscreen')}" data-item="sunscreen" style="left:19.8%;top:50%;width:14%;height:18%;" aria-label="Gôndola de protetor solar e dermocosméticos">
          <span class="hotspot-tag">Solar</span>
        </button>

        <button type="button" class="${btnCls('firstaid')}" data-item="firstaid" style="left:66.5%;top:30%;width:22.5%;height:33%;" aria-label="Prateleira de curativos e primeiros socorros">
          <span class="hotspot-tag">Curativos</span>
        </button>

        <button type="button" class="${btnCls('promo_poster')}" data-item="promo_poster" style="left:12.2%;top:55.2%;width:9.5%;height:21%;" aria-label="Cartaz de promoção no balcão">
          <span class="hotspot-tag">Cartaz</span>
        </button>

        <button type="button" class="${btnCls('cocoa_butter', 'is-counter-tray')}" data-item="cocoa_butter" style="left:30.8%;top:63.5%;width:14%;height:13.8%;" aria-label="Bandeja de cuidado labial no balcão">
          <span class="hotspot-tag">Expositor</span>
        </button>

        <button type="button" class="${btnCls('register')}" data-item="register" style="left:56.2%;top:53%;width:15.4%;height:23%;" aria-label="Caixa registradora">
          <span class="hotspot-tag">Caixa</span>
        </button>

        <button type="button" class="${btnCls('gel')}" data-item="gel" style="left:72.2%;top:61.5%;width:6%;height:15%;" aria-label="Álcool em gel">
          <span class="hotspot-tag">Álcool gel</span>
        </button>
      </div>`;
  },

  /** Mapa de rota aérea Brasil -> Estados Unidos (Capítulo 6) com avião animado */
  flightMapSVG: function (visitedNodes, activeNodeId) {
    function nodeCls(id) {
      return visitedNodes.includes(id) ? 'map-node is-visited' : 'map-node';
    }
    const planePos = {
      trip: { x: 426, y: 164, rot: -150 },
      farewell: { x: 348, y: 186, rot: -145 },
      distance: { x: 198, y: 104, rot: -115 },
      reunion: { x: 390, y: 226, rot: 25 }
    };
    const pp = planePos[activeNodeId] || planePos.trip;
    return `
      <svg class="flight-map" viewBox="0 0 560 280" width="100%" role="img" aria-label="Mapa da rota entre Brasil e Estados Unidos">
        <defs>
          <radialGradient id="mapGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stop-color="#d8a852" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#0b1019" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="560" height="280" rx="8" fill="#101219"/>
        <rect width="560" height="280" rx="8" fill="url(#mapGlow)"/>
        <g stroke="#2a2d36" stroke-width="0.7" opacity="0.65">
          <line x1="0" y1="70" x2="560" y2="70"/>
          <line x1="0" y1="140" x2="560" y2="140"/>
          <line x1="0" y1="210" x2="560" y2="210"/>
          <line x1="140" y1="0" x2="140" y2="280"/>
          <line x1="280" y1="0" x2="280" y2="280"/>
          <line x1="420" y1="0" x2="420" y2="280"/>
        </g>
        <path d="M90,54 L208,48 L224,78 L198,108 L150,114 L98,100 L82,76 Z" fill="#1d222c" stroke="#756647" stroke-width="1.2"/>
        <text x="148" y="76" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" letter-spacing="1.6" fill="#e5c47f">ESTADOS UNIDOS</text>

        <path d="M352,150 L438,148 L474,186 L434,240 L374,230 L344,196 Z" fill="#1d222c" stroke="#756647" stroke-width="1.2"/>
        <text x="418" y="198" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" letter-spacing="2" fill="#e5c47f">BRASIL</text>

        <path d="M352,182 Q278,52 198,96" fill="none" stroke="#e5be6a" stroke-width="2.2" stroke-dasharray="6 5"/>
        <path d="M196,112 Q266,226 376,224" fill="none" stroke="#f0cc84" stroke-width="1.6" stroke-dasharray="3 5" opacity="0.72"/>

        <text x="292" y="150" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#ecc982">5 MESES · DISTÂNCIA</text>

        <g class="${nodeCls('trip')}" data-node="trip" role="button" tabindex="0">
          <circle cx="426" cy="164" r="13" fill="#1a1712" stroke="#e5be6a" stroke-width="2"/>
          <text x="426" y="168" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#f3e5c7">1</text>
          <text x="426" y="143" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#e6dfd3">AVISO</text>
        </g>

        <g class="${nodeCls('farewell')}" data-node="farewell" role="button" tabindex="0">
          <circle cx="348" cy="186" r="13" fill="#1a1712" stroke="#e5be6a" stroke-width="2"/>
          <text x="348" y="190" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#f3e5c7">2</text>
          <text x="302" y="190" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#e6dfd3">EMBARQUE</text>
        </g>

        <g class="${nodeCls('distance')}" data-node="distance" role="button" tabindex="0">
          <circle cx="198" cy="104" r="13" fill="#1a1712" stroke="#e5be6a" stroke-width="2"/>
          <text x="198" y="108" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#f3e5c7">3</text>
          <text x="198" y="133" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#e6dfd3">INTERCÂMBIO</text>
        </g>

        <g class="${nodeCls('reunion')}" data-node="reunion" role="button" tabindex="0">
          <circle cx="390" cy="226" r="13" fill="#1a1712" stroke="#f0cc84" stroke-width="2"/>
          <text x="390" y="230" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#f3e5c7">4</text>
          <text x="442" y="230" text-anchor="start" font-family="IBM Plex Mono, monospace" font-size="9" fill="#f5deb0">REENCONTRO</text>
        </g>

        <!-- Marcador de avião que desliza suavemente entre os pontos -->
        <g class="map-plane" style="transform:translate(${pp.x}px, ${pp.y - 22}px) rotate(${pp.rot}deg);">
          <path d="M10 0 L-4 -5 L-1 -1 L-8 -3 L-8 3 L-1 1 L-4 5 Z" fill="#fde3a0" stroke="#2d1f0d" stroke-width="0.9"/>
        </g>
      </svg>`;
  },

  /** Ícone/objeto realista para cada uma das 6 evidências */
  evidenceIconSVG: function (evId, size) {
    const s = size || 72;
    if (evId === 'EV-001') return this.cocoaButterSVG({ size: s });
    if (evId === 'EV-002') {
      return `<img class="ev-real-prop" src="assets/ev-gravador.png" alt="Gravador de voz recuperado" style="width:${Math.round(s * 0.62)}px;height:auto;max-height:${s}px;" loading="lazy" />`;
    }
    if (evId === 'EV-003') {
      const targetDigit =
        window.OP2210 && window.OP2210.State
          ? window.OP2210.State.getCh4TargetDigit()
          : '1';
      return `
        <svg viewBox="0 0 80 80" width="${s}" height="${s}" aria-hidden="true">
          <rect x="20" y="8" width="40" height="64" rx="7" fill="#121c2c" stroke="#d4a853" stroke-width="2"/>
          <rect x="26" y="18" width="28" height="36" rx="2" fill="#09101a" stroke="#425470"/>
          <text x="40" y="34" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="8.5" fill="#e5be6a">72_8</text>
          <text x="40" y="47" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#f3e5c7">→ ${targetDigit}</text>
          <circle cx="40" cy="63" r="3" fill="#c59b4e"/>
        </svg>`;
    }
    if (evId === 'EV-004') {
      return `
        <svg viewBox="0 0 80 80" width="${s}" height="${s}" aria-hidden="true">
          <rect x="10" y="16" width="42" height="24" rx="5" fill="#1e2736" stroke="#d4a853" stroke-width="2"/>
          <line x1="18" y1="26" x2="42" y2="26" stroke="#f0dfbd" stroke-width="2" stroke-linecap="round"/>
          <line x1="18" y1="33" x2="34" y2="33" stroke="#d4a853" stroke-width="2" stroke-linecap="round"/>
          <rect x="28" y="42" width="42" height="22" rx="5" fill="#2b241a" stroke="#e5be6a" stroke-width="2"/>
          <line x1="36" y1="53" x2="60" y2="53" stroke="#f7e8ca" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
    }
    if (evId === 'EV-005') {
      return `<img class="ev-real-prop" src="assets/ev-bilhete.png" alt="Bilhete de embarque Brasil para EUA" style="width:${Math.round(s * 1.15)}px;max-width:100%;height:auto;" loading="lazy" />`;
    }
    return `
      <svg viewBox="0 0 80 80" width="${s}" height="${s}" aria-hidden="true">
        <circle cx="40" cy="40" r="28" fill="#261c14" stroke="#f0cc84" stroke-width="2"/>
        <circle cx="31" cy="40" r="10" fill="none" stroke="#e5be6a" stroke-width="2"/>
        <circle cx="49" cy="40" r="10" fill="none" stroke="#f7dfaa" stroke-width="2"/>
        <circle cx="40" cy="40" r="4" fill="#f7dfaa"/>
      </svg>`;
  }
};
