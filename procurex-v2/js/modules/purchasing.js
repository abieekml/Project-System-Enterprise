/* ============================================================
   PROCUREX — Purchasing Module
   Purchase Request, Purchase Order, RFQ, GRN, Supplier
   ============================================================ */

const Purchasing = {

  activeTab: 'pr',

  render(tab) {
    this.activeTab = tab || this.activeTab;

    UI.setTabs('purch-tabs', [
      { id:'pr',       icon:'📝', label:'Purchase Request',  active: this.activeTab==='pr' },
      { id:'po',       icon:'🛒', label:'Purchase Order',    active: this.activeTab==='po' },
      { id:'rfq',      icon:'📋', label:'RFQ',               active: this.activeTab==='rfq' },
      { id:'grn',      icon:'📦', label:'Goods Receiving',   active: this.activeTab==='grn' },
      { id:'supplier', icon:'🏭', label:'Supplier',          active: this.activeTab==='supplier' },
    ], 'Purchasing.render');

    const renders = {
      pr:       () => this._pr(),
      po:       () => this._po(),
      rfq:      () => this._rfq(),
      grn:      () => this._grn(),
      supplier: () => this._supplier(),
    };
    renders[this.activeTab]?.();
  },

  _pr() {
    document.getElementById('purch-content').innerHTML = `
      <div class="toolbar">
        <div class="search-box"><span>🔍</span><input placeholder="Cari PR..." oninput="UI.filterTable('pr-tbl',this.value)"></div>
        <select class="filter" onchange="UI.filterTable('pr-tbl',this.value)">
          <option value="">Semua Status</option><option>Pending</option><option>Approved</option><option>Rejected</option><option>Draft</option>
        </select>
        <button class="btn btn-primary ml-auto" onclick="UI.openModal('modal-pr')">＋ Buat PR Baru</button>
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">📝 Daftar Purchase Request</div>
          <span class="text-sm text-muted">${DB.pr.length} data</span>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>No. PR</th><th>Pemohon</th><th>Dept</th><th>Item</th><th>Total Est.</th><th>Prioritas</th><th>Status</th><th>Tanggal</th><th>Aksi</th></tr></thead>
          <tbody id="pr-tbl">${DB.pr.map(p => `
            <tr>
              <td><span class="po-number">${p.id}</span></td>
              <td>${p.pemohon}</td>
              <td><span class="tag">${p.dept}</span></td>
              <td>${p.item}</td>
              <td class="font-bold">${fmt(p.total)}</td>
              <td>${UI.priorityBadge(p.prioritas)}</td>
              <td>${UI.statusBadge(p.status)}</td>
              <td class="text-muted">${p.tgl}</td>
              <td><div class="flex gap-2">
                ${p.status === 'Pending' ? `<button class="btn btn-success btn-sm" onclick="Purchasing.approvePR('${p.id}')">✓ Setujui</button>` : ''}
                <button class="btn btn-ghost btn-sm" onclick="UI.toast('👁','Detail ${p.id}')">👁</button>
              </div></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _po() {
    document.getElementById('purch-content').innerHTML = `
      <div class="toolbar">
        <div class="search-box"><span>🔍</span><input placeholder="Cari PO..." oninput="UI.filterTable('po-tbl',this.value)"></div>
        <button class="btn btn-primary ml-auto" onclick="UI.openModal('modal-po')">＋ Buat PO Baru</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">🛒 Daftar Purchase Order</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>No. PO</th><th>Supplier</th><th>Ref. PR</th><th>Item</th><th>Total</th><th>Exp. Delivery</th><th>Status</th><th>Progress</th><th>Aksi</th></tr></thead>
          <tbody id="po-tbl">${DB.po.map(p => `
            <tr>
              <td><span class="po-number">${p.id}</span></td>
              <td>${p.supplier}</td><td class="text-muted">${p.refPR}</td>
              <td>${p.item}</td><td class="font-bold">${fmt(p.total)}</td>
              <td class="text-muted">${p.delivery}</td>
              <td>${UI.statusBadge(p.status)}</td>
              <td>${UI.progressBar(p.progress)}</td>
              <td><button class="btn btn-ghost btn-sm" onclick="UI.toast('👁','Detail ${p.id}')">👁 Detail</button></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _rfq() {
    document.getElementById('purch-content').innerHTML = `
      <div class="toolbar">
        <button class="btn btn-primary ml-auto" onclick="UI.toast('📋','Form RFQ dibuka')">＋ Buat RFQ Baru</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">📋 Request for Quotation</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>No. RFQ</th><th>Supplier</th><th>Item</th><th>Qty</th><th>Harga Penawaran</th><th>Deadline</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>${DB.rfq.map(r => `
            <tr>
              <td><span class="po-number">${r.id}</span></td>
              <td>${r.supplier}</td><td>${r.item}</td><td>${r.qty}</td>
              <td class="font-bold">${r.harga ? fmt(r.harga) : '-'}</td>
              <td class="text-muted">${r.deadline}</td>
              <td>${UI.statusBadge(r.status)}</td>
              <td><div class="flex gap-2">
                <button class="btn btn-ghost btn-sm">✏️ Edit</button>
                <button class="btn btn-success btn-sm" onclick="UI.toast('🛒','RFQ dikonversi ke PO!')">→ PO</button>
              </div></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _grn() {
    document.getElementById('purch-content').innerHTML = `
      <div class="toolbar">
        <button class="btn btn-primary ml-auto" onclick="UI.openModal('modal-grn')">＋ Input Penerimaan</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">📦 Goods Receiving Note</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>No. GRN</th><th>No. PO</th><th>Supplier</th><th>Item</th><th>Qty Pesan</th><th>Qty Terima</th><th>Kondisi</th><th>Tgl Terima</th><th>Aksi</th></tr></thead>
          <tbody>${DB.grn.map(g => `
            <tr>
              <td><span class="po-number">${g.id}</span></td>
              <td class="text-blue">${g.po}</td><td>${g.supplier}</td><td>${g.item}</td>
              <td class="text-center">${g.qtyOrder}</td>
              <td class="text-center font-bold text-green">${g.qtyReceived}</td>
              <td>${UI.statusBadge(g.kondisi)}</td>
              <td class="text-muted">${g.tgl}</td>
              <td><button class="btn btn-ghost btn-sm" onclick="UI.toast('🖨️','Mencetak GRN...')">🖨️ Cetak</button></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _supplier() {
    document.getElementById('purch-content').innerHTML = `
      <div class="toolbar">
        <div class="search-box"><span>🔍</span><input placeholder="Cari supplier..."></div>
        <button class="btn btn-primary ml-auto" onclick="UI.openModal('modal-supplier')">＋ Tambah Supplier</button>
      </div>
      <div class="card-grid">${DB.suppliers.map(s => `
        <div class="supplier-card">
          <div class="flex items-center gap-2" style="margin-bottom:10px;">
            <div class="avatar" style="border-radius:8px;">${s.nama.charAt(0)}</div>
            <div>
              <div class="font-bold" style="font-size:13px;">${s.nama}</div>
              <div class="text-muted text-xs">${s.kode}</div>
            </div>
            <div class="ml-auto">${UI.statusBadge(s.status)}</div>
          </div>
          <div class="text-sm text-muted mb-3">📦 ${s.kategori} &nbsp;|&nbsp; 👤 ${s.kontak}</div>
          <div class="text-sm text-muted mb-3">📞 ${s.telp}</div>
          <div class="flex items-center">
            <span class="stars">${'★'.repeat(Math.floor(s.rating))}${'☆'.repeat(5-Math.floor(s.rating))}</span>
            <span class="text-muted text-sm" style="margin-left:4px;">${s.rating}</span>
            <span class="text-muted text-sm ml-auto">${s.po} PO</span>
          </div>
        </div>`).join('')}
      </div>`;
  },

  /* ---- Actions ---- */
  approvePR(id) {
    const pr = DB.pr.find(p => p.id === id);
    if (!pr) return;
    pr.status = 'Approved';
    this.render(this.activeTab);
    const pending = DB.pr.filter(p => p.status === 'Pending').length;
    const badge = document.getElementById('pr-badge');
    if (badge) badge.textContent = pending;
    UI.toast('✅', `${id} berhasil disetujui!`);
  },

  savePR(type) {
    UI.closeModal('modal-pr');
    const id = `PR-2025-00${DB.pr.length + 1}`;
    DB.pr.unshift({ id, pemohon:'Abi Kamal', dept:'IT', item:'Item Baru', total:0, prioritas:'Normal', status: type === 'draft' ? 'Draft' : 'Pending', tgl: new Date().toLocaleDateString('id-ID') });
    UI.toast('📝', type === 'draft' ? `Draft ${id} disimpan` : `${id} berhasil disubmit!`);
    if (App.current === 'purchasing') this.render(this.activeTab);
  },

  savePO() {
    UI.closeModal('modal-po');
    const id = `PO-2025-00${DB.po.length + 1}`;
    DB.po.unshift({ id, supplier:'PT. Maju Bersama', refPR:'-', item:'Item Baru', total:0, delivery:'-', status:'Draft', progress:0 });
    UI.toast('🛒', `${id} berhasil dibuat!`);
    if (App.current === 'purchasing') this.render(this.activeTab);
  },

  saveSupplier() {
    UI.closeModal('modal-supplier');
    UI.toast('🏭', 'Supplier baru berhasil ditambahkan!');
    if (App.current === 'purchasing') this.render(this.activeTab);
  },

  /* ---- PR form helpers ---- */
  addPRItem() {
    const tbody = document.getElementById('pr-items');
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input class="form-input" placeholder="Nama item..." oninput="Purchasing.calcPRTotal()"></td>
      <td><input type="number" class="form-input" value="1" min="1" style="width:60px" oninput="Purchasing.calcPRTotal()"></td>
      <td><select class="form-input" style="width:80px"><option>Unit</option><option>Pcs</option><option>Box</option><option>Set</option></select></td>
      <td><input type="number" class="form-input" placeholder="0" oninput="Purchasing.calcPRTotal()"></td>
      <td class="item-total text-green font-bold">Rp 0</td>
      <td><button class="btn btn-danger btn-sm" onclick="this.closest('tr').remove();Purchasing.calcPRTotal()">✕</button></td>`;
    tbody.appendChild(tr);
  },

  calcPRTotal() {
    let grand = 0;
    document.querySelectorAll('#pr-items tr').forEach(tr => {
      const qty   = parseFloat(tr.cells[1]?.querySelector('input')?.value) || 0;
      const price = parseFloat(tr.cells[3]?.querySelector('input')?.value) || 0;
      const total = qty * price;
      grand += total;
      if (tr.cells[4]) tr.cells[4].textContent = 'Rp ' + total.toLocaleString('id-ID');
    });
    const gt = document.getElementById('pr-grand-total');
    if (gt) gt.textContent = 'Rp ' + grand.toLocaleString('id-ID');
  },

  /* ---- PO form helpers ---- */
  addPOItem() {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input class="form-input" placeholder="Nama item..."></td>
      <td><input type="number" class="form-input" value="1" style="width:60px"></td>
      <td><select class="form-input" style="width:80px"><option>Pcs</option><option>Unit</option><option>Box</option></select></td>
      <td><input type="number" class="form-input" placeholder="0" oninput="Purchasing.calcPOTotal()"></td>
      <td><input type="number" class="form-input" placeholder="0%" style="width:70px" oninput="Purchasing.calcPOTotal()"></td>
      <td class="text-green font-bold">Rp 0</td>
      <td><button class="btn btn-danger btn-sm" onclick="this.closest('tr').remove();Purchasing.calcPOTotal()">✕</button></td>`;
    document.getElementById('po-items').appendChild(tr);
  },

  calcPOTotal() {
    let sub = 0;
    document.querySelectorAll('#po-items tr').forEach(tr => {
      const qty   = parseFloat(tr.cells[1]?.querySelector('input')?.value) || 0;
      const price = parseFloat(tr.cells[3]?.querySelector('input')?.value) || 0;
      const disc  = parseFloat(tr.cells[4]?.querySelector('input')?.value) || 0;
      const total = qty * price * (1 - disc / 100);
      sub += total;
      if (tr.cells[5]) tr.cells[5].textContent = 'Rp ' + total.toLocaleString('id-ID');
    });
    const tax = sub * 0.11;
    document.getElementById('po-subtotal').textContent   = fmt(sub);
    document.getElementById('po-tax').textContent        = fmt(tax);
    document.getElementById('po-grand-total').textContent = fmt(sub + tax);
  },
};
