/* LösenOS 4.1.0 - Core Kernel & Modular UI Engine */
import { FirebaseBridge } from './firebase-bridge.js';

const STORAGE_KEY = 'LOSENOS_STATE_V4_1';

const DEFAULT_MODULES = [
  { id: 1, title: 'M01 · De la Información al Conocimiento', area: 'Comunicación', desc: 'Estrategias de estudio, lectura analítica y metacognición.' },
  { id: 2, title: 'M02 · El Lenguaje en la Relación del Hombre', area: 'Comunicación', desc: 'Análisis discursivo y comprensión de textos históricos.' },
  { id: 3, title: 'M03 · Representaciones Simbólicas y Algoritmos', area: 'Matemáticas', desc: 'Álgebra básica, ecuaciones lineales y modelado lógico.' },
  { id: 4, title: 'M04 · Ser Social y Sociedad', area: 'Ciencias Sociales', desc: 'Estructura social, ética ciudadana y agencia individual.' },
  { id: 5, title: 'M05 · Mi Mundo en Otra Lengua I', area: 'Comunicación', desc: 'Estructuras fundamentales de comprensión en inglés.' },
  { id: 6, title: 'M06 · Tecnología de Información y Comunicación', area: 'Comunicación', desc: 'Arquitectura digital, seguridad informática y redes.' },
  { id: 7, title: 'M07 · Textos y Visiones del Mundo', area: 'Humanidades', desc: 'Literatura, narrativa autobiográfica y contexto filosófico.' },
  { id: 8, title: 'M08 · Matemáticas y Representaciones del Sistema', area: 'Matemáticas', desc: 'Funciones, geometría analítica y proporciones.' },
  { id: 9, title: 'M09 · Universo Natural', area: 'Ciencias Experimentales', desc: 'Materia, energía, leyes de Newton y estructura atómica.' },
  { id: 10, title: 'M10 · Sociedad Mexicana Contemporánea', area: 'Ciencias Sociales', desc: 'Procesos históricos, económicos y políticos de México.' },
  { id: 11, title: 'M11 · Transformaciones en el Mundo Contemporáneo', area: 'Ciencias Sociales', desc: 'Geopolítica global, revoluciones tecnológicas y economía.' },
  { id: 12, title: 'M12 · Mi Mundo en Otra Lengua II', area: 'Comunicación', desc: 'Comunicación funcional intermedia y redacción.' },
  { id: 13, title: 'M13 · Argumentación y Lógica Formal', area: 'Humanidades', desc: 'Detección de falacias, silogismos y pensamiento crítico.' },
  { id: 14, title: 'M14 · Variación en Procesos Sociales', area: 'Matemáticas', desc: 'Estadística descriptiva, crecimiento poblacional y tasas.' },
  { id: 15, title: 'M15 · Cálculo en Fenómenos Naturales', area: 'Matemáticas', desc: 'Límites, derivadas aplicadas y tasas de cambio.' },
  { id: 16, title: 'M16 · Hacia un Desarrollo Sustentable', area: 'Ciencias Experimentales', desc: 'Ecología, termodinámica ambiental y recursos.' },
  { id: 17, title: 'M17 · Evolución y sus Repercusiones Sociales', area: 'Ciencias Experimentales', desc: 'Genética, neurobiología evolutiva y adaptación.' },
  { id: 18, title: 'M18 · Estadística en Fenómenos Naturales', area: 'Matemáticas', desc: 'Probabilidad, distribución normal y análisis de datos.' },
  { id: 19, title: 'M19 · Dinámica en la Naturaleza: El Movimiento', area: 'Ciencias Experimentales', desc: 'Cinemática, vectores, ondas y electromagnetismo.' },
  { id: 20, title: 'M20 · Optimización en Sistemas Naturales y Sociales', area: 'Matemáticas', desc: 'Modelos matemáticos para toma de decisiones.' },
  { id: 21, title: 'M21 · Impacto de la Ciencia y la Tecnología', area: 'Ciencias Experimentales', desc: 'Biotecnología, IA y ética científica.' },
  { id: 22, title: 'M22 · Informática y Neuropsicología Aplicada', area: 'Humanidades', desc: 'Regulación dopaminérgica, hábitos y sistemas cognitivos.' }
];

const KORA_ITEMS = [
  { id: 'neon', name: 'Capa Base Neón', icon: '💠', cost: 0, desc: 'Armadura cibernética estándar de arranque.' },
  { id: 'symbian', name: 'Exoesqueleto Symbian S60', icon: '📟', cost: 120, desc: 'Interfaz retro-táctica de baja latencia.' },
  { id: 'polivagal', name: 'Escudo Polivagal', icon: '🛡️', cost: 200, desc: 'Blindaje neural contra sobrecarga sensorial.' },
  { id: 'cosmos', name: 'Manto Estelar Cosmos', icon: '🌌', cost: 350, desc: 'Edición especial de sincronización profunda.' }
];

const LEXICAL_FIREWALL = ['idiota', 'estupido', 'matate', 'basura', 'odio', 'inutil'];

class LosenKernel {
  constructor() {
    this.state = this.loadState();
    this.navStack = ['inicio'];
    this.aboutTapCount = 0;
    this.aboutTapTimer = null;
  }

  loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          user: {
            uid: parsed.user?.uid || 'local-mao-1994',
            name: parsed.user?.name || 'Mao · Solo Player',
            role: parsed.user?.role || 'Academia Maroh Rēsen · Mérida',
            photoURL: parsed.user?.photoURL || '',
            authProvider: parsed.user?.authProvider || 'local'
          },
          xp: parsed.xp ?? 120,
          coins: parsed.coins ?? 250,
          completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
          kora: {
            stageIndex: parsed.kora?.stageIndex ?? 0,
            equippedOutfit: parsed.kora?.equippedOutfit || 'neon',
            ownedOutfits: parsed.kora?.ownedOutfits || ['neon'],
            personality: parsed.kora?.personality || 'Táctico'
          },
          posts: Array.isArray(parsed.posts) ? parsed.posts : [
            {
              id: 'seed-1',
              authorName: 'Rēsen Kernel',
              content: 'Telemetría v4.1.0 operativa. Regresiones de navegación atrás, persistencia de sesión y recorte de avatar parcheadas.',
              tag: 'Sistema'
            }
          ],
          bugReports: Array.isArray(parsed.bugReports) ? parsed.bugReports : [],
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [
            'Parche de navegación atrás Android TWA activo.',
            'Persistencia de sesión local verificada.'
          ],
          adminPin: parsed.adminPin || '1994',
          lowPower: Boolean(parsed.lowPower)
        };
      }
    } catch (e) {
      console.warn('[LösenOS] Recuperando estado por defecto:', e);
    }

    return {
      user: {
        uid: 'local-mao-1994',
        name: 'Mao · Solo Player',
        role: 'Academia Maroh Rēsen · Mérida',
        photoURL: '',
        authProvider: 'local'
      },
      xp: 120,
      coins: 250,
      completedModules: [],
      kora: {
        stageIndex: 0,
        equippedOutfit: 'neon',
        ownedOutfits: ['neon'],
        personality: 'Táctico'
      },
      posts: [
        {
          id: 'seed-1',
          authorName: 'Rēsen Kernel',
          content: 'Telemetría v4.1.0 operativa. Regresiones de navegación atrás, persistencia de sesión y recorte de avatar parcheadas.',
          tag: 'Sistema'
        }
      ],
      bugReports: [],
      notifications: [
        'Parche de navegación atrás Android TWA activo.',
        'Persistencia de sesión local verificada.'
      ],
      adminPin: '1994',
      lowPower: false
    };
  }

  saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      if (FirebaseBridge.isCloudReady && this.state.user.authProvider === 'google') {
        FirebaseBridge.saveUserState(this.state.user.uid, {
          name: this.state.user.name,
          photoURL: this.state.user.photoURL,
          xp: this.state.xp,
          coins: this.state.coins,
          completedModules: this.state.completedModules,
          kora: this.state.kora
        });
      }
    } catch (e) {
      this.toast('Advertencia: Límite de almacenamiento local alcanzado.');
    }
  }

  toast(msg) {
    const el = document.getElementById('toastBanner');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  /* PARCHE #1: Interceptor de Navegación Atrás (Android TWA & Browser History) */
  initNavigation() {
    window.history.replaceState({ view: 'inicio', modal: false }, '', '#inicio');

    window.addEventListener('popstate', (event) => {
      const modal = document.getElementById('universalModal');
      if (modal.classList.contains('open')) {
        modal.classList.remove('open');
        window.history.pushState({ view: this.currentView(), modal: false }, '', `#${this.currentView()}`);
        return;
      }

      if (this.navStack.length > 1) {
        this.navStack.pop();
        const prevView = this.navStack[this.navStack.length - 1];
        this.switchView(prevView, false);
      } else {
        // Evitar cierre accidental en raíz de Android TWA
        window.history.pushState({ view: 'inicio', modal: false }, '', '#inicio');
        this.toast('Estás en el nodo raíz de LösenOS.');
      }
    });

    document.getElementById('btnNavBack').addEventListener('click', () => {
      window.history.back();
    });

    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.target;
        this.switchView(target, true);
      });
    });
  }

  currentView() {
    return this.navStack[this.navStack.length - 1] || 'inicio';
  }

  switchView(viewName, pushHistory = true) {
    document.querySelectorAll('.view-section').forEach((sec) => sec.classList.remove('active'));
    const targetSec = document.getElementById(`view-${viewName}`);
    if (targetSec) targetSec.classList.add('active');

    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.target === viewName);
    });

    if (pushHistory && this.currentView() !== viewName) {
      this.navStack.push(viewName);
      window.history.pushState({ view: viewName, modal: false }, '', `#${viewName}`);
    }
  }

  openModal(title, htmlContent) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = htmlContent;
    document.getElementById('universalModal').classList.add('open');
    window.history.pushState({ view: this.currentView(), modal: true }, '', `#${this.currentView()}-modal`);
  }

  closeModal() {
    document.getElementById('universalModal').classList.remove('open');
  }

  /* PARCHE #4: Studio de Recorte y Compresión de Foto de Perfil */
  openAvatarStudio() {
    const html = `
      <p style="font-size:0.8rem;color:var(--text-secondary);">
        Selecciona una imagen, ajusta el encuadre y escala en tiempo real antes de guardar en el perfil.
      </p>
      <div class="input-group" style="margin-top:10px;">
        <input type="file" id="avatarFileInput" accept="image/*" />
      </div>
      <div class="cropper-stage">
        <canvas id="avatarCanvas" width="240" height="240"></canvas>
        <div style="width:100%;display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label style="font-size:0.72rem;color:var(--text-secondary);">Zoom</label>
            <input type="range" id="cropZoom" min="0.5" max="2.5" step="0.05" value="1" />
          </div>
          <div>
            <label style="font-size:0.72rem;color:var(--text-secondary);">Eje X</label>
            <input type="range" id="cropOffsetX" min="-100" max="100" step="2" value="0" />
          </div>
          <div style="grid-column:span 2;">
            <label style="font-size:0.72rem;color:var(--text-secondary);">Eje Y</label>
            <input type="range" id="cropOffsetY" min="-100" max="100" step="2" value="0" />
          </div>
        </div>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button id="btnRemoveAvatar" class="btn btn-danger btn-sm">Quitar Foto</button>
        <button id="btnSaveAvatar" class="btn btn-primary btn-sm">Aplicar y Guardar</button>
      </div>
    `;
    this.openModal('Ajuste de Foto de Perfil', html);

    const canvas = document.getElementById('avatarCanvas');
    const ctx = canvas.getContext('2d');
    const fileInput = document.getElementById('avatarFileInput');
    const zoomInput = document.getElementById('cropZoom');
    const offXInput = document.getElementById('cropOffsetX');
    const offYInput = document.getElementById('cropOffsetY');

    let loadedImg = new Image();
    const renderPreview = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (loadedImg.src && loadedImg.complete && loadedImg.naturalWidth > 0) {
        const zoom = parseFloat(zoomInput.value);
        const ox = parseFloat(offXInput.value);
        const oy = parseFloat(offYInput.value);
        const scale = Math.max(canvas.width / loadedImg.naturalWidth, canvas.height / loadedImg.naturalHeight) * zoom;
        const w = loadedImg.naturalWidth * scale;
        const h = loadedImg.naturalHeight * scale;
        const x = (canvas.width - w) / 2 + ox;
        const y = (canvas.height - h) / 2 + oy;
        ctx.drawImage(loadedImg, x, y, w, h);
      } else {
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 64px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText((this.state.user.name || 'M')[0].toUpperCase(), 120, 125);
      }
    };

    if (this.state.user.photoURL) {
      loadedImg.onload = renderPreview;
      loadedImg.src = this.state.user.photoURL;
    } else {
      renderPreview();
    }

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        loadedImg = new Image();
        loadedImg.onload = renderPreview;
        loadedImg.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    [zoomInput, offXInput, offYInput].forEach((ctrl) => ctrl.addEventListener('input', renderPreview));

    document.getElementById('btnSaveAvatar').addEventListener('click', () => {
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.84);
      this.state.user.photoURL = compressedDataUrl;
      this.saveState();
      this.renderAll();
      this.closeModal();
      this.toast('Foto de perfil recortada y guardada.');
    });

    document.getElementById('btnRemoveAvatar').addEventListener('click', () => {
      this.state.user.photoURL = '';
      this.saveState();
      this.renderAll();
      this.closeModal();
      this.toast('Foto de perfil restablecida.');
    });
  }

  openProfileEditor() {
    const html = `
      <div class="input-group">
        <label>Nombre / Alias Operativo</label>
        <input type="text" id="editUserName" value="${this.escapeHtml(this.state.user.name)}" />
      </div>
      <div class="input-group">
        <label>Subtítulo / Proyecto</label>
        <input type="text" id="editUserRole" value="${this.escapeHtml(this.state.user.role)}" />
      </div>
      <div style="display:flex;justify-content:space-between;gap:8px;margin-top:12px;">
        <button id="btnLaunchAvatarFromProfile" class="btn btn-sm">Recortar Foto</button>
        <button id="btnSaveProfileData" class="btn btn-primary btn-sm">Guardar Cambios</button>
      </div>
    `;
    this.openModal('Editar Perfil', html);

    document.getElementById('btnLaunchAvatarFromProfile').addEventListener('click', () => {
      this.openAvatarStudio();
    });

    document.getElementById('btnSaveProfileData').addEventListener('click', () => {
      const newName = document.getElementById('editUserName').value.trim();
      const newRole = document.getElementById('editUserRole').value.trim();
      if (newName) this.state.user.name = newName;
      if (newRole) this.state.user.role = newRole;
      this.saveState();
      this.renderAll();
      this.closeModal();
      this.toast('Perfil actualizado.');
    });
  }

  openModuleDetail(mod) {
    const isDone = this.state.completedModules.includes(mod.id);
    const html = `
      <div class="badge" style="margin-bottom:8px;">${mod.area}</div>
      <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:12px;">${mod.desc}</p>
      <div style="background:rgba(7,11,20,0.8);padding:12px;border-radius:14px;border:1px solid var(--border-subtle);margin-bottom:12px;">
        <div style="font-size:0.76rem;color:var(--accent-cyan);font-family:var(--font-mono);margin-bottom:6px;">
          MOTOR PEDAGÓGICO DE 5 FASES:
        </div>
        <ol style="padding-left:18px;font-size:0.8rem;color:var(--text-secondary);display:flex;flex-direction:column;gap:4px;">
          <li>Activación sináptica y mapa conceptual base.</li>
          <li>Lectura estructurada sin ruido visual.</li>
          <li>Práctica de fricción intencional (ejercicios clave).</li>
          <li>Autoevaluación de retención activa.</li>
          <li>Síntesis aplicada y recompensa de +50 XP / +40 L-Coins.</li>
        </ol>
      </div>
      <div class="input-group">
        <label>Retroalimentación del Módulo (opcional)</label>
        <input type="text" id="modFeedbackInput" placeholder="Anota dudas o mejoras para este módulo..." />
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button id="btnCompleteModule" class="btn btn-primary btn-sm">
          ${isDone ? '✓ Módulo Completado' : 'Marcar Completado (+50 XP)'}
        </button>
      </div>
    `;
    this.openModal(mod.title, html);

    document.getElementById('btnCompleteModule').addEventListener('click', () => {
      const fb = document.getElementById('modFeedbackInput').value.trim();
      if (fb) {
        this.state.bugReports.unshift(`[Feedback M${mod.id}]: ${fb}`);
      }
      if (!this.state.completedModules.includes(mod.id)) {
        this.state.completedModules.push(mod.id);
        this.state.xp += 50;
        this.state.coins += 40;
        this.toast(`Módulo ${mod.id} completado: +50 XP y +40 L-Coins.`);
      } else {
        this.toast('Retroalimentación guardada.');
      }
      this.saveState();
      this.renderAll();
      this.closeModal();
    });
  }

  openBugReportModal() {
    const html = `
      <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:10px;">
        El reporte se registra directamente en la cola de diagnóstico de <strong>ClickMaster</strong>.
      </p>
      <div class="input-group">
        <label>Descripción técnica del fallo</label>
        <textarea id="bugDescInput" rows="3" placeholder="Ej. Latencia en carga o sugerencia de interfaz..."></textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;">
        <button id="btnSendBug" class="btn btn-primary btn-sm">Enviar Telemetría</button>
      </div>
    `;
    this.openModal('Reportar Error a ClickMaster', html);

    document.getElementById('btnSendBug').addEventListener('click', () => {
      const txt = document.getElementById('bugDescInput').value.trim();
      if (!txt) return;
      const stamp = new Date().toLocaleTimeString();
      this.state.bugReports.unshift(`[${stamp}] ${txt}`);
      this.saveState();
      this.renderAll();
      this.closeModal();
      this.toast('Reporte enviado a ClickMaster.');
    });
  }

  handleAboutTap() {
    this.aboutTapCount += 1;
    clearTimeout(this.aboutTapTimer);
    this.aboutTapTimer = setTimeout(() => {
      this.aboutTapCount = 0;
    }, 2500);

    if (this.aboutTapCount >= 7) {
      this.aboutTapCount = 0;
      const html = `
        <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:10px;">
          Introduce el PIN de administrador ClickMaster (por defecto: 1994).
        </p>
        <div class="input-group">
          <input type="password" id="pinVerifyInput" placeholder="PIN de seguridad" />
        </div>
        <button id="btnVerifyPin" class="btn btn-primary btn-sm">Desbloquear Consola</button>
      `;
      this.openModal('Autenticación ClickMaster', html);

      document.getElementById('btnVerifyPin').addEventListener('click', () => {
        const entered = document.getElementById('pinVerifyInput').value.trim();
        if (entered === this.state.adminPin) {
          this.closeModal();
          document.getElementById('clickMasterSection').style.display = 'block';
          this.renderClickMasterLogs();
          this.toast('Consola ClickMaster desbloqueada.');
        } else {
          this.toast('PIN incorrecto.');
        }
      });
    }
  }

  renderClickMasterLogs() {
    const box = document.getElementById('clickMasterLogs');
    const logs = [
      `> KERNEL: LösenOS 4.1.0 | USER: ${this.state.user.name}`,
      `> AUTH_PROVIDER: ${this.state.user.authProvider.toUpperCase()}`,
      `> MODULES_COMPLETED: ${this.state.completedModules.length}/22`,
      `> REPORTS_QUEUE (${this.state.bugReports.length}):`,
      ...(this.state.bugReports.length ? this.state.bugReports : ['  Sin reportes pendientes.'])
    ];
    box.innerHTML = logs.map((l) => `<div>${this.escapeHtml(l)}</div>`).join('');
  }

  renderAll() {
    // Hero
    document.getElementById('heroUserName').textContent = this.state.user.name;
    document.getElementById('heroUserRole').textContent = this.state.user.role;
    document.getElementById('badgeXP').textContent = `XP: ${this.state.xp}`;
    document.getElementById('badgeCoins').textContent = `🪙 ${this.state.coins} L-Coins`;
    document.getElementById('koraCoinsDisplay').textContent = `🪙 ${this.state.coins} L-Coins`;
    document.getElementById('statModules').textContent = `${this.state.completedModules.length} / 22 Módulos`;

    const avatarFallback = document.getElementById('heroAvatarFallback');
    const avatarBtn = document.getElementById('heroAvatarBtn');
    if (this.state.user.photoURL) {
      avatarBtn.innerHTML = `<img src="${this.state.user.photoURL}" alt="Avatar" />`;
    } else {
      avatarBtn.innerHTML = `<span>${(this.state.user.name || 'M')[0].toUpperCase()}</span>`;
    }

    // Power mode
    document.body.classList.toggle('low-power', this.state.lowPower);
    document.getElementById('powerModeSub').textContent = this.state.lowPower
      ? 'Modo Ahorro Activo (Grid estático)'
      : 'Animación completa activa';

    // Módulos
    const filter = document.getElementById('filterArea').value;
    const grid = document.getElementById('modulesGrid');
    const filtered = DEFAULT_MODULES.filter((m) => filter === 'ALL' || m.area === filter);
    grid.innerHTML = filtered
      .map((m) => {
        const done = this.state.completedModules.includes(m.id);
        return `
          <div class="module-item ${done ? 'completed' : ''}" data-mod-id="${m.id}">
            <div class="module-num">${done ? '✓ COMPLETADO' : 'MÓDULO ' + String(m.id).padStart(2, '0')}</div>
            <div class="module-name">${m.title}</div>
            <div class="module-area">${m.area}</div>
          </div>
        `;
      })
      .join('');

    grid.querySelectorAll('.module-item').forEach((card) => {
      card.addEventListener('click', () => {
        const mod = DEFAULT_MODULES.find((x) => x.id === Number(card.dataset.modId));
        if (mod) this.openModuleDetail(mod);
      });
    });

    // Kōra
    const stages = [
      { name: 'Huevo Cibernético', emoji: '🥚' },
      { name: 'Núcleo Eclosionado', emoji: '🐣' },
      { name: 'Centinela Lösen', emoji: '🦊' },
      { name: 'Valkiria Neural', emoji: '⚔️' }
    ];
    const st = stages[Math.min(this.state.kora.stageIndex, stages.length - 1)];
    const outfitObj = KORA_ITEMS.find((i) => i.id === this.state.kora.equippedOutfit) || KORA_ITEMS[0];
    document.getElementById('koraVisualEmoji').textContent = st.emoji;
    document.getElementById('koraStageTitle').textContent = `Kōra · Fase: ${st.name}`;
    document.getElementById('statKora').textContent = st.name;
    document.getElementById('koraOutfitLabel').textContent = `Capa equipada: ${outfitObj.name} · IA: ${this.state.kora.personality}`;
    document.getElementById('aiPersonalitySelect').value = this.state.kora.personality;

    const shopGrid = document.getElementById('koraShopGrid');
    shopGrid.innerHTML = KORA_ITEMS.map((item) => {
      const owned = this.state.kora.ownedOutfits.includes(item.id);
      const equipped = this.state.kora.equippedOutfit === item.id;
      return `
        <div class="module-item ${equipped ? 'completed' : ''}">
          <div style="font-size:1.5rem;margin-bottom:4px;">${item.icon}</div>
          <div class="module-name">${item.name}</div>
          <div class="module-area" style="margin-bottom:8px;">${item.desc}</div>
          <button class="btn btn-sm ${equipped ? '' : 'btn-primary'}" data-item-id="${item.id}">
            ${equipped ? 'Equipada' : owned ? 'Equipar' : `Canjear (${item.cost} 🪙)`}
          </button>
        </div>
      `;
    }).join('');

    shopGrid.querySelectorAll('button[data-item-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = KORA_ITEMS.find((i) => i.id === btn.dataset.itemId);
        if (!item) return;
        if (this.state.kora.ownedOutfits.includes(item.id)) {
          this.state.kora.equippedOutfit = item.id;
          this.toast(`Capa equipada: ${item.name}`);
        } else if (this.state.coins >= item.cost) {
          this.state.coins -= item.cost;
          this.state.kora.ownedOutfits.push(item.id);
          this.state.kora.equippedOutfit = item.id;
          this.toast(`Adquirida y equipada: ${item.name}`);
        } else {
          this.toast('L-Coins insuficientes. Completa módulos para farmear.');
        }
        this.saveState();
        this.renderAll();
      });
    });

    // @Red Feed
    const feedEl = document.getElementById('redFeedList');
    feedEl.innerHTML = this.state.posts
      .map(
        (p) => `
        <div style="padding:12px;border-radius:14px;background:rgba(15,23,42,0.75);border:1px solid var(--border-subtle);">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
            <strong style="font-size:0.84rem;color:var(--accent-cyan);">${this.escapeHtml(p.authorName)}</strong>
            <span class="badge">${this.escapeHtml(p.tag || 'General')}</span>
          </div>
          <p style="font-size:0.84rem;color:var(--text-primary);">${this.escapeHtml(p.content)}</p>
        </div>
      `
      )
      .join('');

    // Notificaciones
    document.getElementById('notifCount').textContent = this.state.notifications.length;
  }

  bindEvents() {
    document.getElementById('btnCloseModal').addEventListener('click', () => this.closeModal());
    document.getElementById('heroAvatarBtn').addEventListener('click', () => this.openAvatarStudio());
    document.getElementById('btnOpenAvatarEditor').addEventListener('click', () => this.openAvatarStudio());
    document.getElementById('btnQuickProfile').addEventListener('click', () => this.openProfileEditor());
    document.getElementById('rowEditProfile').addEventListener('click', () => this.openProfileEditor());
    document.getElementById('btnOpenBugReport').addEventListener('click', () => this.openBugReportModal());
    document.getElementById('rowBugReport').addEventListener('click', () => this.openBugReportModal());
    document.getElementById('rowAboutTrigger').addEventListener('click', () => this.handleAboutTap());
    document.getElementById('filterArea').addEventListener('change', () => this.renderAll());

    document.getElementById('btnNotif').addEventListener('click', () => {
      const list = this.state.notifications
        .map((n) => `<li style="margin-bottom:6px;font-size:0.84rem;">• ${this.escapeHtml(n)}</li>`)
        .join('');
      this.openModal('Centro de Notificaciones', `<ul style="list-style:none;">${list}</ul>`);
    });

    document.getElementById('rowTogglePower').addEventListener('click', () => {
      this.state.lowPower = !this.state.lowPower;
      this.saveState();
      this.renderAll();
    });

    document.getElementById('rowOfflineCache').addEventListener('click', async () => {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.update();
      }
      this.toast('Caché Offline v4.1.0 verificada sin cerrar sesión.');
    });

    document.getElementById('rowSecurityAuth').addEventListener('click', () => {
      this.openModal(
        'Cuenta y Persistencia',
        `<p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:12px;">
          Estado de sesión: <strong>${this.state.user.authProvider.toUpperCase()}</strong>.<br/>
          Tu sesión utiliza <code>browserLocalPersistence</code> + respaldo en <code>localStorage</code>.
        </p>
        <button id="btnModalGoogle" class="btn btn-primary btn-sm">Vincular Google Sign-In</button>`
      );
      document.getElementById('btnModalGoogle').addEventListener('click', () => this.triggerGoogleLogin());
    });

    document.getElementById('btnGoogleSignIn').addEventListener('click', () => this.triggerGoogleLogin());

    document.getElementById('btnIncubateKora').addEventListener('click', () => {
      if (this.state.kora.stageIndex >= 3) {
        this.toast('Kōra ya alcanzó su fase máxima.');
        return;
      }
      if (this.state.coins < 100) {
        this.toast('Necesitas 100 L-Coins para evolucionar a Kōra.');
        return;
      }
      this.state.coins -= 100;
      this.state.kora.stageIndex += 1;
      this.saveState();
      this.renderAll();
      this.toast('¡Kōra ha evolucionado de fase!');
    });

    document.getElementById('aiPersonalitySelect').addEventListener('change', (e) => {
      this.state.kora.personality = e.target.value;
      this.saveState();
      this.renderAll();
      this.toast(`Modo IA cambiado a: ${e.target.value}`);
    });

    document.getElementById('btnPublishRed').addEventListener('click', async () => {
      const input = document.getElementById('redPostInput');
      const text = input.value.trim();
      if (!text) return;

      const lower = text.toLowerCase();
      if (LEXICAL_FIREWALL.some((bad) => lower.includes(bad))) {
        this.toast('Firewall Léxico: Mensaje bloqueado por ruido o agresividad.');
        return;
      }

      input.value = '';
      this.state.posts.unshift({
        id: 'post-' + Date.now(),
        authorName: this.state.user.name,
        content: text,
        tag: 'Comunidad'
      });
      this.saveState();
      this.renderAll();

      if (FirebaseBridge.isCloudReady) {
        await FirebaseBridge.publishPost(this.state.user, text, 'Comunidad');
      }
      this.toast('Publicado en @Red.');
    });

    document.getElementById('btnRunSandbox').addEventListener('click', () => {
      const code = document.getElementById('htmlSandboxInput').value;
      document.getElementById('htmlSandboxFrame').srcdoc = code;
      this.toast('Código compilado en Sandbox.');
    });

    // ClickMaster controls
    document.getElementById('btnCloseClickMaster').addEventListener('click', () => {
      document.getElementById('clickMasterSection').style.display = 'none';
    });

    document.getElementById('btnResetPin').addEventListener('click', () => {
      this.state.adminPin = '1994';
      this.saveState();
      this.toast('PIN restablecido a 1994.');
    });

    document.getElementById('btnGrantTestCoins').addEventListener('click', () => {
      this.state.coins += 500;
      this.saveState();
      this.renderAll();
      this.renderClickMasterLogs();
      this.toast('+500 L-Coins acreditados.');
    });

    document.getElementById('btnExportBackup').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `LosenOS_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  async triggerGoogleLogin() {
    try {
      const userProfile = await FirebaseBridge.loginWithGoogle();
      if (userProfile) {
        this.state.user = {
          uid: userProfile.uid,
          name: userProfile.name,
          role: this.state.user.role,
          photoURL: userProfile.photoURL || this.state.user.photoURL,
          authProvider: 'google'
        };
        this.saveState();
        this.renderAll();
        this.toast('Conectado con Google Auth.');
      }
    } catch (err) {
      if (err.message === 'CLOUD_NOT_CONFIGURED') {
        this.toast('Pega tu firebaseConfig en firebase-bridge.js para activar Google Sign-In en la nube.');
      } else {
        this.toast(`Error Auth: ${err.message}`);
      }
    }
  }

  escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async boot() {
    this.initNavigation();
    this.bindEvents();
    this.renderAll();

    // Reloj HUD
    const updateClock = () => {
      const now = new Date();
      document.getElementById('clockHud').textContent = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      });
    };
    updateClock();
    setInterval(updateClock, 15000);

    // Estado de red
    const updateNet = () => {
      const online = navigator.onLine;
      document.getElementById('networkLabel').textContent = online ? 'ONLINE · SYNC' : 'OFFLINE · CACHÉ';
      document.getElementById('networkDot').classList.toggle('dot-offline', !online);
    };
    updateNet();
    window.addEventListener('online', updateNet);
    window.addEventListener('offline', updateNet);

    // Registrar Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('SW:', e));
    }

    // Inicializar puente Firebase si tiene credenciales
    await FirebaseBridge.init(
      (cloudUser) => {
        if (cloudUser) {
          this.state.user = {
            ...this.state.user,
            uid: cloudUser.uid,
            name: cloudUser.name || this.state.user.name,
            photoURL: cloudUser.photoURL || this.state.user.photoURL,
            authProvider: 'google'
          };
          this.saveState();
          this.renderAll();
        }
      },
      (cloudPosts) => {
        if (cloudPosts && cloudPosts.length) {
          this.state.posts = cloudPosts;
          this.renderAll();
        }
      },
      (status) => {
        document.getElementById('statCloud').textContent = status.label;
        document.getElementById('authStatusDetail').textContent = status.detail;
      }
    );

    // Compilar sandbox inicial
    document.getElementById('htmlSandboxFrame').srcdoc = document.getElementById('htmlSandboxInput').value;

    // Cerrar portal dimensional
    setTimeout(() => {
      document.getElementById('portalOverlay').classList.add('hidden');
    }, 650);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const kernel = new LosenKernel();
  kernel.boot();
});
