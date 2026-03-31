/* ============================================================
   PROCUREX — Inventory Management Module
   Stok Barang, Pergerakan Stok, Gudang
   ============================================================ */

const Inventory = {

  activeTab: 'stock',

  render(tab) {
    this.activeTab = tab || this.activeTab;

    UI.setTabs('inv-tabs', [
      { id:'stock',     icon:'📦', label:'Stok Barang',      active: this.activeTab==='stock' },
      { id:'movement',  icon:'🔄', label:'Pergerakan Stok',  active: this.activeTab==='movement' },
      { id:'warehouse', icon:'🏗️', label:'Gudang',           active: this.activeTab==='warehouse' },
    ], 'Inventory.render');

    const lowStock = DB.items.filter(i => i.stok <= i.stokMin);
    const totalVal = DB.items.reduce((s, i) => s + i.harga * i.stok, 0);

    document.getElementById('inv-stats').innerHTML = `
      <div class="stat-card"><div class="stat-icon green">📦</div><div class="stat-val green">${DB.items.length}</div><div class="stat-label">Total Item</div></div>
      <div class="stat-card"><div class="stat-icon gold">⚠️</div><div class="stat-val gold">${lowStock.length}</div><div class="stat-label">Stok Rendah</div><div class="stat-change down">Perlu reorder</div></div>
      <div class="stat-card"><div class="stat-icon blue">💰</div><div class="stat-val blue">${fmtShort(totalVal)}</div><div class="stat-label">Nilai Inventori</div></div>
      <div class="stat-card"><div class="stat-icon purple">🏗️</div><div class="stat-val purple">4</div><div class="stat-label">Lokasi Gudang</div></div>`;

    const renders = { stock: () => this._stock(), movement: () => this._movement(), warehouse: () => this._warehouse() };
    renders[this.activeTab]?.();
  },

  _stock() {
    document.getElementById('inv-content').innerHTML = `
      <div class="toolbar">
        <div class="search-box"><span>🔍</span><input placeholder="Cari item..." oninput="UI.filterTable('inv-tbl',this.value)"></div>
        <select class="filter"><option>Semua Kategori</option><option>Elektronik</option><option>Alat Tulis</option><option>Furnitur</option></select>
        <button class="btn btn-primary ml-auto" onclick="UI.openModal('modal-item')">＋ Tambah Item</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">📦 Katalog & Stok Barang</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Kode</th><th>Nama Item</th><th>Kategori</th><th>Stok</th><th>Min Stok</th><th>Harga Satuan</th><th>Lead Time</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody id="inv-tbl">${DB.items.map(i => `
            <tr>
              <td><span class="po-number">${i.kode}</span></td>
              <td class="font-bold">${i.nama}</td>
              <td><span class="tag">${i.kategori}</span></td>
              <td class="${i.stok <= i.stokMin ? 'text-red' : 'text-green'} font-bold">${i.stok} ${i.satuan}</td>
              <td class="text-muted">${i.stokMin}</td>
              <td>${fmt(i.harga)}</td>
              <td class="text-muted">${i.leadTime}</td>
              <td>${i.stok <= i.stokMin ? UI.statusBadge('Pending') : UI.statusBadge('Approved')}</td>
              <td><div class="flex gap-2">
                <button class="btn btn-ghost btn-sm" onclick="UI.toast('🔧','Stok adjustment dibuka')">🔧</button>
                ${i.stok <= i.stokMin ? `<button class="btn btn-primary btn-sm" onclick="UI.toast('🛒','PR untuk ${i.nama} dibuat!')">🛒 PR</button>` : ''}
              </div></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _movement() {
    document.getElementById('inv-content').innerHTML = `
      <div class="toolbar">
        <button class="btn btn-primary ml-auto" onclick="UI.toast('📦','Form mutasi stok dibuka')">＋ Input Mutasi</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">🔄 Pergerakan Stok</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Tanggal</th><th>Item</th><th>Tipe</th><th>Qty</th><th>Referensi</th><th>Saldo</th></tr></thead>
          <tbody>${DB.stockMovement.map(m => `
            <tr>
              <td class="text-muted">${m.tgl}</td>
              <td class="font-bold">${m.item}</td>
              <td><span class="badge ${m.tipe==='Masuk' ? 'badge-approved' : 'badge-ordered'}">${m.tipe==='Masuk' ? '↓ Masuk' : '↑ Keluar'}</span></td>
              <td class="${m.tipe==='Masuk' ? 'text-green' : 'text-red'} font-bold">${m.tipe==='Masuk' ? '+' : '-'}${m.qty}</td>
              <td class="text-blue">${m.ref}</td>
              <td class="font-bold">${m.saldo}</td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _warehouse() {
    const locs = [
      { name:'Gudang A', desc:'Elektronik & IT Equipment', items:3, cap:80 },
      { name:'Gudang B', desc:'Alat Tulis & Kertas',       items:2, cap:60 },
      { name:'Gudang C', desc:'Furnitur & Perabot',        items:2, cap:45 },
      { name:'Gudang D', desc:'Bahan Baku Produksi',       items:1, cap:90 },
    ];
    document.getElementById('inv-content').innerHTML = `
      <div class="grid-2">${locs.map(l => `
        <div class="card">
          <div class="card-header">
            <div class="card-title">🏗️ ${l.name}</div>
            <span class="text-sm text-muted">${l.items} tipe item</span>
          </div>
          <div class="card-body">
            <div class="text-muted text-sm mb-3">${l.desc}</div>
            <div class="flex items-center gap-2 mb-3">
              <span class="text-sm">Kapasitas Terpakai</span>
              <span class="font-bold ml-auto ${l.cap > 80 ? 'text-red' : l.cap > 60 ? 'text-gold' : 'text-green'}">${l.cap}%</span>
            </div>
            <div class="progress-bar" style="height:8px;">
              <div class="progress-fill" style="width:${l.cap}%;background:${l.cap>80?'var(--red)':l.cap>60?'var(--gold)':'var(--green)'}"></div>
            </div>
            <div style="margin-top:12px;" class="flex gap-2">
              <button class="btn btn-ghost btn-sm" onclick="UI.toast('📋','Detail ${l.name} dibuka')">📋 Detail</button>
              <button class="btn btn-ghost btn-sm" onclick="UI.toast('📍','Peta lokasi ${l.name}')">📍 Lokasi</button>
            </div>
          </div>
        </div>`).join('')}
      </div>`;
  },
};
