/* ============================================================
   PROCUREX — UI Utilities
   Theme toggle, sidebar, toasts, modals, badges, helpers
   ============================================================ */

const UI = {

  /* ---- Theme ---- */
  initTheme() {
    const saved = localStorage.getItem('procurex-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    this._updateThemeIcon(saved);
  },

  toggleTheme() {
    const curr = document.documentElement.getAttribute('data-theme');
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('procurex-theme', next);
    this._updateThemeIcon(next);
  },

  _updateThemeIcon(theme) {
    const btn = document.getElementById('theme-btn');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  },

  /* ---- Sidebar ---- */
  initSidebar() {
    if (window.innerWidth > 900 && localStorage.getItem('procurex-sidebar') === 'collapsed') {
      document.getElementById('sidebar').classList.add('collapsed');
    }
    document.getElementById('sidebar-overlay')
      ?.addEventListener('click', () => this.closeMobileSidebar());
  },

  toggleSidebar() {
    const sb = document.getElementById('sidebar');
    if (window.innerWidth <= 900) {
      sb.classList.toggle('mobile-open');
      document.getElementById('sidebar-overlay').classList.toggle('show');
    } else {
      sb.classList.toggle('collapsed');
      localStorage.setItem('procurex-sidebar', sb.classList.contains('collapsed') ? 'collapsed' : '');
    }
  },

  closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('mobile-open');
    document.getElementById('sidebar-overlay').classList.remove('show');
  },

  /* ---- Toast ---- */
  toast(icon, text, duration = 3200) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="toast-icon">${icon}</span><span class="toast-text">${text}</span>`;
    container.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 400);
    }, duration);
  },

  /* ---- Modals ---- */
  openModal(id) {
    document.getElementById(id)?.classList.add('open');
    document.querySelectorAll(`#${id} input[type=date]`).forEach(i => {
      if (!i.value) i.value = new Date().toISOString().split('T')[0];
    });
  },

  closeModal(id) {
    document.getElementById(id)?.classList.remove('open');
  },

  initModals() {
    document.querySelectorAll('.modal-overlay').forEach(m => {
      m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
    });
  },

  /* ---- Badges ---- */
  statusBadge(s) {
    const classMap = {
      'Pending':    'badge-pending',   'Approved':    'badge-approved',
      'Rejected':   'badge-rejected',  'Draft':       'badge-draft',
      'Ordered':    'badge-ordered',   'Received':    'badge-received',
      'InProgress': 'badge-inprogress','Completed':   'badge-completed',
      'Process':    'badge-inprogress','Active':      'badge-approved',
      'Inactive':   'badge-draft',     'Lunas':       'badge-approved',
      'Belum Bayar':'badge-rejected',  'Sebagian':    'badge-partial',
      'Baik':       'badge-approved',  'Parsial':     'badge-pending',
      'Rusak':      'badge-rejected',  'OK':          'badge-approved',
      'Kurang':     'badge-pending',
    };
    const iconMap = {
      'Pending':'🟡','Approved':'🟢','Rejected':'🔴','Draft':'⚫',
      'Ordered':'🔵','Received':'✅','InProgress':'🔄','Completed':'✅',
      'Process':'⚙️','Active':'✅','Inactive':'⭕','Lunas':'✅',
      'Belum Bayar':'🔴','Sebagian':'🟡','Baik':'👍','Parsial':'⚠️',
      'Rusak':'❌','OK':'✅','Kurang':'⚠️',
    };
    return `<span class="badge ${classMap[s] || 'badge-draft'}">${iconMap[s] || ''} ${s}</span>`;
  },

  priorityBadge(p) {
    const map = { 'Urgent':'badge-rejected', 'Tinggi':'badge-pending', 'Normal':'badge-draft', 'High':'badge-rejected' };
    return `<span class="badge ${map[p] || 'badge-draft'}">${p}</span>`;
  },

  /* ---- Progress Bar ---- */
  progressBar(pct, color) {
    const c = color || (pct >= 100 ? 'var(--green)' : pct > 50 ? 'var(--accent)' : pct > 20 ? 'var(--gold)' : 'var(--red)');
    return `<div style="min-width:90px;">
      <div class="progress-bar"><div class="progress-fill" style="width:${Math.min(pct,100)}%;background:${c}"></div></div>
      <div class="text-sm text-muted" style="margin-top:3px;">${pct}%</div>
    </div>`;
  },

  /* ---- Table Filter ---- */
  filterTable(tableId, query) {
    document.querySelectorAll(`#${tableId} tr`).forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(query.toLowerCase()) ? '' : 'none';
    });
  },

  /* ---- Sub-Tabs ---- */
  setTabs(containerId, tabs, callbackFnName) {
    document.getElementById(containerId).innerHTML = tabs.map(t =>
      `<button class="sub-tab ${t.active ? 'active' : ''}" onclick="${callbackFnName}('${t.id}')">${t.icon} ${t.label}</button>`
    ).join('');
  },

  /* ---- Bar Chart ---- */
  renderBarChart(containerId, data, target) {
    const max = Math.max(...data, ...(target || []), 1);
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = data.map((v, i) => `
      <div class="chart-bar-group">
        <div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:3px;width:100%">
          ${target ? `<div class="chart-bar" style="background:var(--surface2);height:${(target[i]/max)*100}%;border:1px solid var(--border)" title="Target"></div>` : ''}
          <div class="chart-bar" style="background:rgba(37,99,235,0.7);height:${(v/max)*100}%" title="${fmtShort(v*100000)}"></div>
        </div>
      </div>`).join('');
  },
};
