/* ============================================================
   PROCUREX — Sales & Marketing Module
   Sales Order, Customer, Pipeline (Kanban)
   ============================================================ */

const Sales = {

  activeTab: 'orders',

  render(tab) {
    this.activeTab = tab || this.activeTab;

    UI.setTabs('sales-tabs', [
      { id:'orders',    icon:'📈', label:'Sales Order', active: this.activeTab==='orders' },
      { id:'customers', icon:'👤', label:'Customer',    active: this.activeTab==='customers' },
      { id:'pipeline',  icon:'🔗', label:'Pipeline',    active: this.activeTab==='pipeline' },
    ], 'Sales.render');

    const totalVal = DB.salesOrders.reduce((s, o) => s + o.total, 0);
    document.getElementById('sales-stats').innerHTML = `
      <div class="stat-card"><div class="stat-icon gold">📈</div><div class="stat-val gold">${DB.salesOrders.length}</div><div class="stat-label">Total Sales Order</div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div class="stat-val green">${DB.salesOrders.filter(o=>o.status==='Completed').length}</div><div class="stat-label">Selesai</div></div>
      <div class="stat-card"><div class="stat-icon blue">💰</div><div class="stat-val blue">${fmtShort(totalVal)}</div><div class="stat-label">Total Nilai SO</div></div>
      <div class="stat-card"><div class="stat-icon purple">👤</div><div class="stat-val purple">${DB.customers.length}</div><div class="stat-label">Total Customer</div></div>`;

    const renders = { orders: () => this._orders(), customers: () => this._customers(), pipeline: () => this._pipeline() };
    renders[this.activeTab]?.();
  },

  _orders() {
    document.getElementById('sales-content').innerHTML = `
      <div class="toolbar">
        <div class="search-box"><span>🔍</span><input placeholder="Cari SO..." oninput="UI.filterTable('so-tbl',this.value)"></div>
        <button class="btn btn-primary ml-auto" onclick="UI.openModal('modal-so')">＋ Buat SO</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">📈 Sales Order</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>No. SO</th><th>Customer</th><th>Item</th><th>Total</th><th>Tgl Order</th><th>Delivery</th><th>DP</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody id="so-tbl">${DB.salesOrders.map(o => `
            <tr>
              <td><span class="po-number">${o.id}</span></td>
              <td class="font-bold">${o.customer}</td>
              <td>${o.item}</td>
              <td class="font-bold text-gold">${fmt(o.total)}</td>
              <td class="text-muted">${o.tgl}</td>
              <td class="text-muted">${o.delivery}</td>
              <td>
                <div class="progress-bar" style="width:60px;"><div class="progress-fill" style="width:${o.dp}%;background:var(--gold)"></div></div>
                <span class="text-xs text-muted">${o.dp}%</span>
              </td>
              <td>${UI.statusBadge(o.status)}</td>
              <td><div class="flex gap-2">
                <button class="btn btn-ghost btn-sm" onclick="UI.toast('👁','Detail ${o.id}')">👁</button>
                <button class="btn btn-success btn-sm" onclick="UI.toast('🧾','Invoice untuk ${o.id} dibuat!')">🧾</button>
              </div></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _customers() {
    document.getElementById('sales-content').innerHTML = `
      <div class="toolbar">
        <div class="search-box"><span>🔍</span><input placeholder="Cari customer..."></div>
        <button class="btn btn-primary ml-auto" onclick="UI.toast('👤','Form tambah customer dibuka')">＋ Tambah Customer</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">👤 Data Customer</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Kode</th><th>Nama</th><th>Kontak</th><th>Kota</th><th>Total Order</th><th>Total Nilai</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>${DB.customers.map(c => `
            <tr>
              <td><span class="po-number">${c.kode}</span></td>
              <td class="font-bold">${c.nama}</td>
              <td><div class="text-sm">${c.kontak}</div><div class="text-xs text-muted">${c.email}</div></td>
              <td>${c.kota}</td>
              <td class="text-center font-bold">${c.totalOrder}</td>
              <td class="font-bold">${fmtShort(c.totalNilai)}</td>
              <td>${UI.statusBadge(c.status)}</td>
              <td><button class="btn btn-ghost btn-sm" onclick="UI.toast('👁','Detail ${c.kode}')">👁 Detail</button></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _pipeline() {
    document.getElementById('sales-content').innerHTML = `
      <div class="kanban">${DB.pipeline.map(s => `
        <div class="kanban-col">
          <div class="kanban-col-title">
            <div style="width:8px;height:8px;border-radius:50%;background:${s.color};"></div>
            ${s.stage}
            <span class="badge badge-draft" style="margin-left:auto;">${s.items.length}</span>
          </div>
          <div class="text-sm font-bold mb-3" style="color:${s.color}">${fmtShort(s.val)}</div>
          ${s.items.map(c => `
            <div class="kanban-card">
              <div class="kanban-card-title">${c}</div>
              <div class="kanban-card-meta">Est: ${fmtShort(Math.round(s.val / s.items.length))}</div>
            </div>`).join('')}
        </div>`).join('')}
      </div>`;
  },
};
