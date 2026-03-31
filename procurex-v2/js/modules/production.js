/* ============================================================
   PROCUREX — Production Module
   Work Order, Jadwal Produksi (Gantt), Bill of Material
   ============================================================ */

const Production = {

  activeTab: 'wo',

  render(tab) {
    this.activeTab = tab || this.activeTab;

    UI.setTabs('prod-tabs', [
      { id:'wo',       icon:'⚙️',  label:'Work Order',        active: this.activeTab==='wo' },
      { id:'schedule', icon:'📅',  label:'Jadwal Produksi',   active: this.activeTab==='schedule' },
      { id:'bom',      icon:'📋',  label:'Bill of Material',  active: this.activeTab==='bom' },
    ], 'Production.render');

    // Stats
    const total = DB.workOrders.length;
    const inp   = DB.workOrders.filter(w => w.status === 'InProgress').length;
    const done  = DB.workOrders.filter(w => w.status === 'Completed').length;
    document.getElementById('prod-stats').innerHTML = `
      <div class="stat-card"><div class="stat-icon purple">📋</div><div class="stat-val purple">${total}</div><div class="stat-label">Total Work Order</div></div>
      <div class="stat-card"><div class="stat-icon blue">🔄</div><div class="stat-val blue">${inp}</div><div class="stat-label">In Progress</div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div class="stat-val green">${done}</div><div class="stat-label">Selesai</div></div>
      <div class="stat-card"><div class="stat-icon gold">⏳</div><div class="stat-val gold">${total-inp-done}</div><div class="stat-label">Pending</div></div>`;

    const renders = { wo: () => this._wo(), schedule: () => this._schedule(), bom: () => this._bom() };
    renders[this.activeTab]?.();
  },

  _wo() {
    document.getElementById('prod-content').innerHTML = `
      <div class="toolbar">
        <div class="search-box"><span>🔍</span><input placeholder="Cari WO..." oninput="UI.filterTable('wo-tbl',this.value)"></div>
        <button class="btn btn-primary ml-auto" onclick="UI.openModal('modal-wo')">＋ Buat WO</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">⚙️ Daftar Work Order</div><span class="text-sm text-muted">${DB.workOrders.length} WO</span></div>
        <div class="table-wrap"><table>
          <thead><tr><th>No. WO</th><th>Produk</th><th>Qty</th><th>Dept</th><th>Mulai</th><th>Target</th><th>Prioritas</th><th>Status</th><th>Progress</th><th>Aksi</th></tr></thead>
          <tbody id="wo-tbl">${DB.workOrders.map(w => `
            <tr>
              <td><span class="po-number">${w.id}</span></td>
              <td class="font-bold">${w.product}</td>
              <td>${w.qty}</td>
              <td><span class="tag">${w.dept}</span></td>
              <td class="text-muted">Jan ${w.start}</td>
              <td class="text-muted">Jan ${w.end}</td>
              <td>${UI.priorityBadge(w.priority)}</td>
              <td>${UI.statusBadge(w.status)}</td>
              <td>${UI.progressBar(w.progress, 'var(--purple)')}</td>
              <td><div class="flex gap-2">
                <button class="btn btn-ghost btn-sm" onclick="Production.updateProgress('${w.id}')">📊</button>
                <button class="btn btn-ghost btn-sm">👁</button>
              </div></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _schedule() {
    const days = Array.from({length: 20}, (_, i) => i + 1);
    const colors = ['rgba(37,99,235,0.7)','rgba(168,85,247,0.7)','rgba(16,185,129,0.7)','rgba(245,158,11,0.7)'];
    document.getElementById('prod-content').innerHTML = `
      <div class="card">
        <div class="card-header"><div class="card-title">📅 Jadwal Produksi — Januari 2025</div></div>
        <div class="card-body" style="overflow-x:auto;"><div style="min-width:600px;">
          <div class="gantt-row" style="border-bottom:2px solid var(--border);">
            <div class="gantt-label" style="font-size:11px;color:var(--muted);font-weight:700;">PRODUK</div>
            <div class="gantt-bars">${days.map(d => `<div class="gantt-day" style="text-align:center;font-size:10px;color:var(--muted);padding:2px 0;">${d}</div>`).join('')}</div>
          </div>
          ${DB.workOrders.map((w, i) => {
            const s = parseInt(w.start) - 1;
            const e = parseInt(w.end) - 1;
            const left  = (s / 20) * 100;
            const width = ((e - s + 1) / 20) * 100;
            return `<div class="gantt-row">
              <div class="gantt-label">${w.product.substring(0,22)}<br><span style="font-size:10px;color:var(--muted)">${w.dept}</span></div>
              <div class="gantt-bars" style="position:relative;">
                ${days.map(() => `<div class="gantt-day"></div>`).join('')}
                <div class="gantt-block" style="left:${left}%;width:${width}%;background:${colors[i%4]}">${w.id}</div>
              </div>
            </div>`;
          }).join('')}
        </div></div>
      </div>`;
  },

  _bom() {
    document.getElementById('prod-content').innerHTML = `
      <div class="card">
        <div class="card-header">
          <div class="card-title">📋 Bill of Material — WO-2025-001: Meja Kerja Kayu Jati</div>
          <button class="btn btn-primary btn-sm ml-auto" onclick="UI.toast('📋','BOM baru dibuka')">＋ Tambah Material</button>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>Material</th><th>Qty Dibutuhkan</th><th>Satuan</th><th>Stok Tersedia</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>${DB.bom.map(b => `
            <tr>
              <td class="font-bold">${b.material}</td>
              <td>${b.qty}</td><td>${b.satuan}</td>
              <td class="${b.tersedia >= b.qty ? 'text-green' : 'text-red'} font-bold">${b.tersedia}</td>
              <td>${UI.statusBadge(b.status)}</td>
              <td>${b.status === 'Kurang'
                ? `<button class="btn btn-primary btn-sm" onclick="UI.toast('🛒','PR untuk ${b.material} dibuat!')">🛒 Buat PR</button>`
                : `<button class="btn btn-ghost btn-sm" onclick="UI.toast('📦','Stok diambil')">📦 Ambil</button>`
              }</td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  updateProgress(id) {
    const wo = DB.workOrders.find(w => w.id === id);
    if (!wo) return;
    const pct = prompt(`Update progress ${id} (saat ini ${wo.progress}%):`, wo.progress);
    if (pct !== null && !isNaN(pct)) {
      wo.progress = Math.min(100, Math.max(0, parseInt(pct)));
      wo.status   = wo.progress === 100 ? 'Completed' : wo.progress > 0 ? 'InProgress' : 'Pending';
      this.render(this.activeTab);
      UI.toast('📊', `Progress ${id} diperbarui ke ${wo.progress}%`);
    }
  },
};
