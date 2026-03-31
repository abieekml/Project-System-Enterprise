# ProcureX — Enterprise ERP System


---

## 📁 Struktur Folder

```
procurex/
├── index.html              ← Entry point — HTML shell, sidebar, topbar, modals
│
├── css/
│   ├── theme.css           ← CSS variables dark/light mode (:root & [data-theme])
│   ├── base.css            ← Reset, typography, animasi, utility classes
│   ├── layout.css          ← Sidebar, topbar, main, responsive breakpoints
│   └── components.css      ← Semua komponen UI (card, btn, table, badge, modal, dll)
│
├── js/
│   ├── data.js             ← Database in-memory (DB object) + helper fmt/fmtShort
│   ├── ui.js               ← UI object: theme, sidebar, toast, modal, badge, filter, chart
│   ├── app.js              ← App controller: navigate(), init(), routing
│   │
│   └── modules/
│       ├── dashboard.js    ← Dashboard: stats, module hub, recent PO, aktivitas, chart
│       ├── production.js   ← Production: Work Order, Jadwal Gantt, Bill of Material
│       ├── purchasing.js   ← Purchasing: PR, PO, RFQ, GRN, Supplier + form calc
│       ├── inventory.js    ← Inventory: Stok, Pergerakan, Gudang
│       ├── sales.js        ← Sales: Sales Order, Customer, Pipeline Kanban
│       ├── finance.js      ← Finance: Invoice, Budget Control, Cashflow chart
│       └── hr.js           ← HR: Karyawan, Absensi, Penggajian/Payroll
│
└── README.md               ← Dokumentasi ini
```

---

## 🗂️ 6 Modul ERP

| # | Modul | Sub-tab |
|---|-------|---------|
| 1 | 🏭 **Production** | Work Order · Jadwal Produksi (Gantt) · Bill of Material |
| 2 | 🛒 **Purchasing** | Purchase Request · Purchase Order · RFQ · GRN · Supplier |
| 3 | 📦 **Inventory** | Stok Barang · Pergerakan Stok · Manajemen Gudang |
| 4 | 📈 **Sales & Marketing** | Sales Order · Customer · Pipeline (Kanban) |
| 5 | 💰 **Finance** | Invoice & Pembayaran · Budget Control · Cashflow |
| 6 | 👥 **Human Resource** | Data Karyawan · Absensi · Penggajian/Payroll |

---

## 🎨 Fitur Teknis

- **Vanilla JS** — tanpa framework, tanpa build tool
- **CSS Custom Properties** untuk theming (dark default, light toggle)
- **Font**: Syne (heading) + DM Sans (body) via Google Fonts
- **Responsive** — sidebar drawer mobile (≤900px), collapsible desktop
- **Persistent** — tema & state sidebar tersimpan di `localStorage`
- **Modular** — setiap modul adalah object JS tersendiri di file terpisah

