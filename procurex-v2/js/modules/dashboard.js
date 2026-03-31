/* ============================================================
   PROCUREX — Dashboard Module
   ============================================================ */

const Dashboard = {

  render() {
    const pendingPR  = DB.pr.filter(p => p.status === 'Pending').length;
    const totalSpend = DB.po.reduce((s, p) => s + p.total, 0);
    const lowStock   = DB.items.filter(i => i.stok <= i.stokMin).length;

    // Stats
    document.getElementById('dash-stats').innerHTML = `
      <div class="stat-card fade-up">
        <div class="stat-icon blue">🛒</div>
        <div class="stat-val blue">${DB.po.length}</div>
        <div class="stat-label">Total Purchase Order</div>
        <div class="stat-change up">↑ 12.4% vs bulan lalu</div>
      </div>
      <div class="stat-card fade-up">
        <div class="stat-icon gold">⏳</div>
        <div class="stat-val gold">${pendingPR}</div>
        <div class="stat-label">Menunggu Approval</div>
        <div class="stat-change down">↓ 3 dari minggu lalu</div>
      </div>
      <div class="stat-card fade-up">
        <div class="stat-icon green">💳</div>
        <div class="stat-val green">${fmtShort(totalSpend)}</div>
        <div class="stat-label">Total Pengeluaran</div>
        <div class="stat-change up">↑ 8.1% vs bulan lalu</div>
      </div>
      <div class="stat-card fade-up">
        <div class="stat-icon red">⚠️</div>
        <div class="stat-val red">${lowStock}</div>
        <div class="stat-label">Stok Item Rendah</div>
        <div class="stat-change down">↓ 2 dari minggu lalu</div>
      </div>`;

    // Module Hub
    const modules = [
      { key:'production', icon:'🏭', name:'Production Module',        desc:'Work Order, Jadwal, BOM',               s1:{l:'Work Orders',v:DB.workOrders.length},            s2:{l:'In Progress',v:DB.workOrders.filter(w=>w.status==='InProgress').length} },
      { key:'purchasing', icon:'🛒', name:'Purchasing Module',        desc:'PR, PO, RFQ, Goods Receiving',          s1:{l:'Total PO',v:DB.po.length},                      s2:{l:'Pending PR',v:pendingPR} },
      { key:'inventory',  icon:'📦', name:'Inventory Management',     desc:'Stok, Pergerakan, Gudang',              s1:{l:'Total Item',v:DB.items.length},                 s2:{l:'Stok Rendah',v:lowStock} },
      { key:'sales',      icon:'📈', name:'Sales & Marketing Module', desc:'Sales Order, Customer, Pipeline',       s1:{l:'Sales Order',v:DB.salesOrders.length},          s2:{l:'Customer',v:DB.customers.length} },
      { key:'finance',    icon:'💰', name:'Finance Module',           desc:'Invoice, Budget, Cashflow',             s1:{l:'Invoice',v:DB.invoices.length},                 s2:{l:'Belum Bayar',v:DB.invoices.filter(i=>i.status!=='Lunas').length} },
      { key:'hr',         icon:'👥', name:'Human Resource Module',    desc:'Karyawan, Absensi, Payroll',            s1:{l:'Karyawan',v:DB.employees.length},               s2:{l:'Departemen',v:5} },
    ];

    document.getElementById('module-hub').innerHTML = modules.map(m => `
      <div class="module-card ${m.key}" onclick="App.navigate('${m.key}')">
        <div class="module-icon">${m.icon}</div>
        <div class="module-name">${m.name}</div>
        <div class="module-desc">${m.desc}</div>
        <div class="module-stats">
          <div class="mod-stat"><strong style="color:var(--accent2)">${m.s1.v}</strong>${m.s1.l}</div>
          <div class="mod-stat"><strong style="color:var(--accent2)">${m.s2.v}</strong>${m.s2.l}</div>
        </div>
      </div>`).join('');

    // Recent PO
    document.getElementById('dash-recent-po').innerHTML = DB.po.slice(0,4).map(p => `
      <tr>
        <td><span class="po-number">${p.id}</span></td>
        <td>${p.supplier}</td>
        <td class="font-bold">${fmt(p.total)}</td>
        <td>${UI.statusBadge(p.status)}</td>
        <td class="text-muted">${p.delivery}</td>
      </tr>`).join('');

    // Activity timeline
    document.getElementById('dash-activity').innerHTML = DB.activity.map(a => `
      <div class="timeline-item">
        <div class="timeline-line">
          <div class="timeline-dot" style="background:${a.bg};color:${a.color}">${a.icon}</div>
          <div class="timeline-connector"></div>
        </div>
        <div class="timeline-content">
          <div class="timeline-title">${a.title}</div>
          <div class="timeline-time">${a.time}</div>
        </div>
      </div>`).join('');

    // Spending chart
    const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu'];
    const target  = [400,400,400,400,400,400,400,400];
    UI.renderBarChart('spending-chart', DB.cashflow, target);
    document.getElementById('spending-chart-labels').innerHTML =
      months.map(m => `<span class="text-sm text-muted">${m}</span>`).join('');
  },
};
