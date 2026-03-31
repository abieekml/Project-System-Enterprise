/* ============================================================
   PROCUREX — Finance Module
   Invoice & Pembayaran, Budget Control, Cashflow
   ============================================================ */

const Finance = {

  activeTab: 'invoice',

  render(tab) {
    this.activeTab = tab || this.activeTab;

    UI.setTabs('fin-tabs', [
      { id:'invoice',  icon:'🧾', label:'Invoice & Pembayaran', active: this.activeTab==='invoice' },
      { id:'budget',   icon:'💰', label:'Budget Control',       active: this.activeTab==='budget' },
      { id:'cashflow', icon:'📊', label:'Cashflow',             active: this.activeTab==='cashflow' },
    ], 'Finance.render');

    const total  = DB.invoices.reduce((s, i) => s + i.jumlah, 0);
    const unpaid = DB.invoices.filter(i => i.status !== 'Lunas').reduce((s, i) => s + i.jumlah, 0);
    document.getElementById('fin-stats').innerHTML = `
      <div class="stat-card"><div class="stat-icon blue">🧾</div><div class="stat-val blue">${DB.invoices.length}</div><div class="stat-label">Total Invoice</div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div class="stat-val green">${fmtShort(total - unpaid)}</div><div class="stat-label">Sudah Dibayar</div></div>
      <div class="stat-card"><div class="stat-icon red">⏳</div><div class="stat-val red">${fmtShort(unpaid)}</div><div class="stat-label">Belum Dibayar</div></div>
      <div class="stat-card"><div class="stat-icon gold">💼</div><div class="stat-val gold">Rp 50jt</div><div class="stat-label">Budget Tahunan</div></div>`;

    const renders = { invoice: () => this._invoice(), budget: () => this._budget(), cashflow: () => this._cashflow() };
    renders[this.activeTab]?.();
  },

  _invoice() {
    document.getElementById('fin-content').innerHTML = `
      <div class="toolbar">
        <div class="search-box"><span>🔍</span><input placeholder="Cari invoice..." oninput="UI.filterTable('inv-table',this.value)"></div>
        <button class="btn btn-primary ml-auto" onclick="UI.openModal('modal-invoice')">＋ Input Invoice</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">🧾 Invoice & Pembayaran</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>No. Invoice</th><th>Supplier</th><th>Ref. PO</th><th>Jumlah</th><th>Jatuh Tempo</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody id="inv-table">${DB.invoices.map(i => `
            <tr>
              <td><span class="po-number">${i.id}</span></td>
              <td>${i.supplier}</td>
              <td class="text-blue">${i.refPO}</td>
              <td class="font-bold">${fmt(i.jumlah)}</td>
              <td class="text-muted">${i.jatuhTempo}</td>
              <td>${UI.statusBadge(i.status)}</td>
              <td><div class="flex gap-2">
                ${i.status !== 'Lunas' ? `<button class="btn btn-success btn-sm" onclick="Finance.bayar('${i.id}')">💳 Bayar</button>` : ''}
                <button class="btn btn-ghost btn-sm" onclick="UI.toast('🖨️','Mencetak invoice...')">🖨️</button>
              </div></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _budget() {
    const totalBudget = DB.budget.reduce((s, b) => s + b.budget, 0);
    const totalUsed   = DB.budget.reduce((s, b) => s + b.terpakai, 0);
    const overCount   = DB.budget.filter(b => b.terpakai > b.budget).length;

    document.getElementById('fin-content').innerHTML = `
      <div class="grid-2" style="margin-bottom:16px;">
        <div class="card"><div class="card-body">
          <div class="flex items-center gap-2 mb-3">
            <span class="font-bold">Realisasi Budget Keseluruhan</span>
            <span class="font-bold ml-auto">${((totalUsed/totalBudget)*100).toFixed(1)}%</span>
          </div>
          <div class="progress-bar" style="height:10px;">
            <div class="progress-fill" style="width:${(totalUsed/totalBudget)*100}%;background:var(--accent)"></div>
          </div>
          <div class="flex" style="margin-top:8px;">
            <span class="text-muted text-sm">Terpakai: <strong class="text-red">${fmtShort(totalUsed)}</strong></span>
            <span class="text-muted text-sm ml-auto">Sisa: <strong class="text-green">${fmtShort(totalBudget-totalUsed)}</strong></span>
          </div>
        </div></div>
        <div class="card"><div class="card-body">
          <div class="text-muted text-sm mb-2">⚠️ Over Budget</div>
          <div class="stat-val red">${overCount}</div>
          <div class="text-muted text-sm">departemen melebihi anggaran</div>
        </div></div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">💰 Budget per Departemen</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Departemen</th><th>Budget</th><th>Terpakai</th><th>Sisa</th><th>%</th><th>Progress</th></tr></thead>
          <tbody>${DB.budget.map(b => {
            const pct   = Math.round((b.terpakai / b.budget) * 100);
            const over  = pct > 100;
            const color = over ? 'var(--red)' : pct > 80 ? 'var(--orange)' : 'var(--green)';
            return `<tr>
              <td class="font-bold">${b.dept}</td>
              <td>${fmtShort(b.budget)}</td>
              <td class="${over ? 'text-red' : ''} font-bold">${fmtShort(b.terpakai)}</td>
              <td class="${over ? 'text-red' : 'text-green'}">${fmtShort(b.budget - b.terpakai)}</td>
              <td class="${over ? 'text-red font-bold' : ''}">${pct}%</td>
              <td style="min-width:140px;">${UI.progressBar(pct, color)}${over ? '<div class="text-xs text-red" style="margin-top:2px;">⚠️ Over Budget!</div>' : ''}</td>
            </tr>`;
          }).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _cashflow() {
    const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu'];
    document.getElementById('fin-content').innerHTML = `
      <div class="card">
        <div class="card-header"><div class="card-title">📊 Cashflow Bulanan 2025</div></div>
        <div class="card-body">
          <div class="chart-bars" id="cf-chart"></div>
          <div style="display:flex;justify-content:space-between;margin-top:4px;">
            ${months.map(m => `<span class="text-sm text-muted">${m}</span>`).join('')}
          </div>
          <div class="divider"></div>
          <div class="flex items-center gap-2">
            <div style="width:10px;height:10px;border-radius:3px;background:var(--accent);"></div>
            <span class="text-sm text-muted">Pengeluaran Aktual</span>
            <div style="width:10px;height:10px;border-radius:3px;background:var(--surface2);border:1px solid var(--border);margin-left:12px;"></div>
            <span class="text-sm text-muted">Target</span>
          </div>
        </div>
      </div>`;
    setTimeout(() => UI.renderBarChart('cf-chart', DB.cashflow, new Array(8).fill(400)), 50);
  },

  bayar(id) {
    const inv = DB.invoices.find(i => i.id === id);
    if (!inv) return;
    inv.status = 'Lunas';
    this.render(this.activeTab);
    UI.toast('💳', `Pembayaran ${id} berhasil!`);
  },
};
