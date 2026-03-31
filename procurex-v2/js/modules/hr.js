/* ============================================================
   PROCUREX — Human Resource Module
   Data Karyawan, Absensi, Penggajian (Payroll)
   ============================================================ */

const HR = {

  activeTab: 'employees',

  render(tab) {
    this.activeTab = tab || this.activeTab;

    UI.setTabs('hr-tabs', [
      { id:'employees', icon:'👥', label:'Karyawan',  active: this.activeTab==='employees' },
      { id:'attendance',icon:'📅', label:'Absensi',   active: this.activeTab==='attendance' },
      { id:'payroll',   icon:'💵', label:'Penggajian', active: this.activeTab==='payroll' },
    ], 'HR.render');

    const totalGaji = DB.employees.reduce((s, e) => s + e.gaji, 0);
    document.getElementById('hr-stats').innerHTML = `
      <div class="stat-card"><div class="stat-icon pink">👥</div><div class="stat-val pink">${DB.employees.length}</div><div class="stat-label">Total Karyawan</div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div class="stat-val green">${DB.employees.filter(e=>e.status==='Active').length}</div><div class="stat-label">Karyawan Aktif</div></div>
      <div class="stat-card"><div class="stat-icon blue">🏢</div><div class="stat-val blue">${[...new Set(DB.employees.map(e=>e.dept))].length}</div><div class="stat-label">Departemen</div></div>
      <div class="stat-card"><div class="stat-icon gold">💵</div><div class="stat-val gold">${fmtShort(totalGaji)}</div><div class="stat-label">Total Gaji/Bulan</div></div>`;

    const renders = { employees: () => this._employees(), attendance: () => this._attendance(), payroll: () => this._payroll() };
    renders[this.activeTab]?.();
  },

  _employees() {
    document.getElementById('hr-content').innerHTML = `
      <div class="toolbar">
        <div class="search-box"><span>🔍</span><input placeholder="Cari karyawan..." oninput="UI.filterTable('emp-tbl',this.value)"></div>
        <select class="filter" onchange="UI.filterTable('emp-tbl',this.value)">
          <option value="">Semua Dept</option>
          <option>IT</option><option>Finance</option><option>Operations</option><option>HR</option><option>Marketing</option>
        </select>
        <button class="btn btn-primary ml-auto" onclick="UI.openModal('modal-emp')">＋ Tambah Karyawan</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">👥 Data Karyawan</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>ID</th><th>Nama</th><th>Jabatan</th><th>Departemen</th><th>Tgl Bergabung</th><th>Gaji</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody id="emp-tbl">${DB.employees.map(e => `
            <tr>
              <td><span class="po-number">${e.id}</span></td>
              <td>
                <div class="flex items-center gap-2">
                  <div class="avatar" style="width:28px;height:28px;font-size:11px;border-radius:7px;">${e.nama.charAt(0)}</div>
                  <span class="font-bold">${e.nama}</span>
                </div>
              </td>
              <td>${e.jabatan}</td>
              <td><span class="tag">${e.dept}</span></td>
              <td class="text-muted">${e.tgl}</td>
              <td class="font-bold">${fmtShort(e.gaji)}</td>
              <td>${UI.statusBadge(e.status)}</td>
              <td><div class="flex gap-2">
                <button class="btn btn-ghost btn-sm" onclick="UI.toast('👁','Detail ${e.id}')">👁</button>
                <button class="btn btn-ghost btn-sm" onclick="UI.toast('✏️','Edit karyawan dibuka')">✏️</button>
              </div></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _attendance() {
    document.getElementById('hr-content').innerHTML = `
      <div class="toolbar">
        <select class="filter"><option>Januari 2025</option><option>Desember 2024</option></select>
        <button class="btn btn-primary ml-auto" onclick="UI.toast('📂','Import absensi dibuka')">📂 Import Absensi</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">📅 Rekap Absensi — Januari 2025</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Karyawan</th><th>Hadir</th><th>Izin</th><th>Sakit</th><th>Telat</th><th>% Kehadiran</th><th>Aksi</th></tr></thead>
          <tbody>${DB.attendance.map(a => {
            const pct = Math.round((a.hadir / 22) * 100);
            return `<tr>
              <td class="font-bold">${a.nama}</td>
              <td class="text-green font-bold">${a.hadir}</td>
              <td class="text-gold">${a.izin}</td>
              <td class="text-red">${a.sakit}</td>
              <td class="${a.telat > 0 ? 'text-orange' : ''}">${a.telat}</td>
              <td>${UI.progressBar(pct, 'var(--green)')}</td>
              <td><button class="btn btn-ghost btn-sm" onclick="UI.toast('📋','Detail absensi dibuka')">📋 Detail</button></td>
            </tr>`;
          }).join('')}
          </tbody>
        </table></div>
      </div>`;
  },

  _payroll() {
    document.getElementById('hr-content').innerHTML = `
      <div class="toolbar">
        <select class="filter"><option>Januari 2025</option><option>Desember 2024</option></select>
        <button class="btn btn-primary ml-auto" onclick="UI.toast('⚙️','Proses penggajian dimulai...')">⚙️ Proses Penggajian</button>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">💵 Slip Gaji — Januari 2025</div></div>
        <div class="table-wrap"><table>
          <thead><tr><th>Karyawan</th><th>Dept</th><th>Gaji Pokok</th><th>Tunjangan (15%)</th><th>Potongan (5%)</th><th>Gaji Bersih</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>${DB.employees.map(e => {
            const tunj   = Math.round(e.gaji * 0.15);
            const pot    = Math.round(e.gaji * 0.05);
            const bersih = e.gaji + tunj - pot;
            return `<tr>
              <td class="font-bold">${e.nama}</td>
              <td><span class="tag">${e.dept}</span></td>
              <td>${fmt(e.gaji)}</td>
              <td class="text-green">+${fmt(tunj)}</td>
              <td class="text-red">-${fmt(pot)}</td>
              <td class="font-bold" style="font-family:'Syne',sans-serif;color:var(--gold)">${fmt(bersih)}</td>
              <td>${UI.statusBadge('Approved')}</td>
              <td><button class="btn btn-ghost btn-sm" onclick="UI.toast('🖨️','Slip gaji ${e.nama} dicetak!')">🖨️ Slip</button></td>
            </tr>`;
          }).join('')}
          </tbody>
        </table></div>
      </div>`;
  },
};
