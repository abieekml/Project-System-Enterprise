/* ============================================================
   PROCUREX — Data Store
   Semua data in-memory dan helper functions
   ============================================================ */

const DB = {

  /* ---------- PRODUCTION ---------- */
  workOrders: [
    { id:'WO-2025-001', product:'Meja Kerja Kayu Jati',    qty:50,  start:'05', end:'25', dept:'Assembly',    status:'InProgress', progress:65,  priority:'High' },
    { id:'WO-2025-002', product:'Kursi Ergonomis Type A',  qty:100, start:'10', end:'31', dept:'Fabrication', status:'Pending',    progress:0,   priority:'Normal' },
    { id:'WO-2025-003', product:'Lemari Arsip 3 Pintu',    qty:20,  start:'01', end:'20', dept:'Finishing',   status:'Completed',  progress:100, priority:'Normal' },
    { id:'WO-2025-004', product:'Rak Display Toko',        qty:30,  start:'12', end:'28', dept:'Assembly',    status:'InProgress', progress:40,  priority:'Urgent' },
  ],

  bom: [
    { material:'Kayu Jati Grade A',      qty:120, satuan:'m²',  tersedia:150, status:'OK' },
    { material:'Baut M8 Stainless',      qty:600, satuan:'pcs', tersedia:400, status:'Kurang' },
    { material:'Cat Duco Putih',         qty:24,  satuan:'ltr', tersedia:30,  status:'OK' },
    { material:'Engsel Pintu Kuningan',  qty:80,  satuan:'pcs', tersedia:120, status:'OK' },
  ],

  /* ---------- PURCHASING ---------- */
  pr: [
    { id:'PR-2025-001', pemohon:'Budi Hartono',  dept:'IT',         item:'Laptop Dell XPS 15',        total:28500000, prioritas:'Urgent', status:'Pending',  tgl:'12 Jan 2025' },
    { id:'PR-2025-002', pemohon:'Siti Rahayu',   dept:'Finance',    item:'Printer Canon + Tinta',     total:4200000,  prioritas:'Normal', status:'Approved', tgl:'10 Jan 2025' },
    { id:'PR-2025-003', pemohon:'Rudi Setiawan', dept:'Operations', item:'Kursi Ergonomis (10 unit)', total:15000000, prioritas:'Normal', status:'Draft',    tgl:'08 Jan 2025' },
    { id:'PR-2025-004', pemohon:'Dewi Susanti',  dept:'HR',         item:'Kertas A4 (50 Rim)',        total:3750000,  prioritas:'Tinggi', status:'Approved', tgl:'05 Jan 2025' },
    { id:'PR-2025-005', pemohon:'Agus Pratama',  dept:'Marketing',  item:'Proyektor Epson',           total:9800000,  prioritas:'Normal', status:'Rejected', tgl:'03 Jan 2025' },
    { id:'PR-2025-006', pemohon:'Maya Indah',    dept:'IT',         item:'Mouse & Keyboard Wireless', total:2400000,  prioritas:'Normal', status:'Pending',  tgl:'01 Jan 2025' },
  ],

  po: [
    { id:'PO-2025-001', supplier:'PT. Maju Bersama',  refPR:'PR-2025-002', item:'Printer Canon + Tinta',   total:4620000,  delivery:'20 Jan 2025', status:'Ordered',  progress:65 },
    { id:'PO-2025-002', supplier:'CV. Karya Mandiri', refPR:'PR-2025-004', item:'Kertas A4 (50 Rim)',       total:4162500,  delivery:'15 Jan 2025', status:'Received', progress:100 },
    { id:'PO-2025-003', supplier:'PT. Tech Solusi',   refPR:'PR-2025-001', item:'Laptop Dell XPS 15',       total:31635000, delivery:'28 Jan 2025', status:'Draft',    progress:10 },
    { id:'PO-2025-004', supplier:'PT. Furniture Indo',refPR:'-',           item:'Meja Kantor (5 unit)',     total:12500000, delivery:'25 Jan 2025', status:'Ordered',  progress:40 },
  ],

  rfq: [
    { id:'RFQ-2025-001', supplier:'PT. Maju Bersama',  item:'AC Split 1.5 PK', qty:10, harga:4200000, deadline:'18 Jan 2025', status:'Pending' },
    { id:'RFQ-2025-002', supplier:'CV. Karya Mandiri', item:'Meja Rapat',       qty:2,  harga:8500000, deadline:'20 Jan 2025', status:'Approved' },
    { id:'RFQ-2025-003', supplier:'PT. Tech Solusi',   item:'Server Rack',      qty:1,  harga:0,       deadline:'22 Jan 2025', status:'Pending' },
  ],

  grn: [
    { id:'GRN-2025-001', po:'PO-2025-002', supplier:'CV. Karya Mandiri', item:'Kertas A4',    qtyOrder:50, qtyReceived:50, kondisi:'Baik', tgl:'14 Jan 2025' },
    { id:'GRN-2025-002', po:'PO-2025-001', supplier:'PT. Maju Bersama',  item:'Printer Canon',qtyOrder:1,  qtyReceived:1,  kondisi:'Baik', tgl:'19 Jan 2025' },
  ],

  suppliers: [
    { kode:'SUP-001', nama:'PT. Maju Bersama',   kategori:'Elektronik',   kontak:'Bpk. Hendra', telp:'021-5551234', rating:4.5, po:12, status:'Active' },
    { kode:'SUP-002', nama:'CV. Karya Mandiri',  kategori:'Alat Tulis',   kontak:'Ibu Ratna',   telp:'021-5554321', rating:4.0, po:8,  status:'Active' },
    { kode:'SUP-003', nama:'PT. Tech Solusi',    kategori:'IT Equipment', kontak:'Bpk. Yusuf',  telp:'021-5559876', rating:4.8, po:25, status:'Active' },
    { kode:'SUP-004', nama:'PT. Furniture Indo', kategori:'Furnitur',     kontak:'Ibu Lina',    telp:'021-5552468', rating:3.9, po:5,  status:'Active' },
    { kode:'SUP-005', nama:'CV. Office World',   kategori:'Alat Tulis',   kontak:'Bpk. Dono',   telp:'021-5553690', rating:4.2, po:15, status:'Inactive' },
    { kode:'SUP-006', nama:'PT. Global Supply',  kategori:'Lainnya',      kontak:'Bpk. Ferry',  telp:'021-5557891', rating:4.1, po:7,  status:'Active' },
  ],

  /* ---------- INVENTORY ---------- */
  items: [
    { kode:'ITM-001', nama:'Laptop Dell XPS 15',   kategori:'Elektronik', satuan:'Unit', harga:28500000, stok:12, stokMin:5,  leadTime:'14 hari' },
    { kode:'ITM-002', nama:'Kertas HVS A4 80gr',   kategori:'Alat Tulis', satuan:'Rim',  harga:75000,    stok:38, stokMin:50, leadTime:'3 hari' },
    { kode:'ITM-003', nama:'Kursi Ergonomis',       kategori:'Furnitur',   satuan:'Unit', harga:1500000,  stok:24, stokMin:10, leadTime:'7 hari' },
    { kode:'ITM-004', nama:'Printer Canon G3770',   kategori:'Elektronik', satuan:'Unit', harga:3200000,  stok:6,  stokMin:3,  leadTime:'5 hari' },
    { kode:'ITM-005', nama:'Toner Cartridge',       kategori:'Alat Tulis', satuan:'Pcs',  harga:450000,   stok:8,  stokMin:20, leadTime:'3 hari' },
    { kode:'ITM-006', nama:'Proyektor Epson EB',    kategori:'Elektronik', satuan:'Unit', harga:9800000,  stok:3,  stokMin:2,  leadTime:'10 hari' },
    { kode:'ITM-007', nama:'Meja Kantor 150cm',     kategori:'Furnitur',   satuan:'Unit', harga:2200000,  stok:15, stokMin:5,  leadTime:'7 hari' },
  ],

  stockMovement: [
    { tgl:'19 Jan', item:'Printer Canon',    tipe:'Keluar', qty:1,  ref:'PO-2025-001',  saldo:6 },
    { tgl:'18 Jan', item:'Kertas A4',        tipe:'Masuk',  qty:50, ref:'GRN-2025-001', saldo:88 },
    { tgl:'15 Jan', item:'Laptop Dell',      tipe:'Keluar', qty:2,  ref:'SO-2025-001',  saldo:12 },
    { tgl:'12 Jan', item:'Kursi Ergonomis',  tipe:'Masuk',  qty:10, ref:'GRN-2025-003', saldo:24 },
    { tgl:'10 Jan', item:'Toner Cartridge',  tipe:'Keluar', qty:5,  ref:'SO-2025-002',  saldo:13 },
  ],

  /* ---------- SALES ---------- */
  salesOrders: [
    { id:'SO-2025-001', customer:'PT. Abadi Jaya',    item:'Laptop Dell XPS 15 (5 unit)',  total:142500000, tgl:'12 Jan 2025', delivery:'25 Jan 2025', status:'Process',   dp:50 },
    { id:'SO-2025-002', customer:'CV. Berkah Mandiri',item:'Kursi Ergonomis (20 unit)',     total:30000000,  tgl:'10 Jan 2025', delivery:'20 Jan 2025', status:'Completed', dp:100 },
    { id:'SO-2025-003', customer:'PT. Mitra Usaha',   item:'Proyektor Epson (3 unit)',      total:29400000,  tgl:'08 Jan 2025', delivery:'18 Jan 2025', status:'Pending',   dp:0 },
  ],

  customers: [
    { kode:'CUST-001', nama:'PT. Abadi Jaya',    kontak:'Bpk. Hendra', email:'hendra@abadi.co.id', kota:'Jakarta',  totalOrder:45, totalNilai:285000000, status:'Active' },
    { kode:'CUST-002', nama:'CV. Berkah Mandiri',kontak:'Ibu Sari',    email:'sari@berkah.id',     kota:'Bandung',  totalOrder:23, totalNilai:120000000, status:'Active' },
    { kode:'CUST-003', nama:'PT. Mitra Usaha',   kontak:'Bpk. Dedi',   email:'dedi@mitra.com',     kota:'Surabaya', totalOrder:12, totalNilai:67500000,  status:'Inactive' },
  ],

  pipeline: [
    { stage:'Prospek',    items:['PT. Nusantara','CV. Berkah','PT. Gemilang','PT. Sejahtera'], val:85000000, color:'var(--muted)' },
    { stage:'Negosiasi',  items:['PT. Abadi Jaya','CV. Mitra'],                               val:52000000, color:'var(--gold)' },
    { stage:'Proposal',   items:['PT. Teknindo'],                                             val:34000000, color:'var(--accent)' },
    { stage:'Closing',    items:['PT. Global'],                                               val:28000000, color:'var(--green)' },
  ],

  /* ---------- FINANCE ---------- */
  invoices: [
    { id:'INV-2025-001', supplier:'CV. Karya Mandiri', refPO:'PO-2025-002', jumlah:4162500,  jatuhTempo:'28 Jan 2025', status:'Lunas' },
    { id:'INV-2025-002', supplier:'PT. Maju Bersama',  refPO:'PO-2025-001', jumlah:4620000,  jatuhTempo:'15 Feb 2025', status:'Belum Bayar' },
    { id:'INV-2025-003', supplier:'PT. Tech Solusi',   refPO:'PO-2025-003', jumlah:31635000, jatuhTempo:'28 Feb 2025', status:'Sebagian' },
  ],

  budget: [
    { dept:'IT',         budget:15000000, terpakai:12400000 },
    { dept:'Operations', budget:20000000, terpakai:21000000 },
    { dept:'Finance',    budget:8000000,  terpakai:4200000 },
    { dept:'HR',         budget:5000000,  terpakai:3750000 },
    { dept:'Marketing',  budget:7000000,  terpakai:5800000 },
    { dept:'General',    budget:10000000, terpakai:8200000 },
  ],

  cashflow: [320, 280, 450, 380, 520, 480, 410, 390],

  /* ---------- HR ---------- */
  employees: [
    { id:'EMP-001', nama:'Budi Hartono',  jabatan:'IT Manager',          dept:'IT',         tgl:'01 Mar 2020', gaji:15000000, status:'Active' },
    { id:'EMP-002', nama:'Siti Rahayu',   jabatan:'Finance Analyst',     dept:'Finance',    tgl:'15 Jun 2019', gaji:12000000, status:'Active' },
    { id:'EMP-003', nama:'Rudi Setiawan', jabatan:'Operations Lead',     dept:'Operations', tgl:'01 Jan 2018', gaji:14000000, status:'Active' },
    { id:'EMP-004', nama:'Dewi Susanti',  jabatan:'HR Specialist',       dept:'HR',         tgl:'01 Apr 2021', gaji:10000000, status:'Active' },
    { id:'EMP-005', nama:'Agus Pratama',  jabatan:'Marketing Executive', dept:'Marketing',  tgl:'01 Jul 2022', gaji:11000000, status:'Active' },
    { id:'EMP-006', nama:'Maya Indah',    jabatan:'Junior Developer',    dept:'IT',         tgl:'01 Sep 2023', gaji:9000000,  status:'Active' },
  ],

  attendance: [
    { nama:'Budi Hartono',  hadir:21, izin:1, sakit:0, telat:1 },
    { nama:'Siti Rahayu',   hadir:22, izin:0, sakit:0, telat:0 },
    { nama:'Rudi Setiawan', hadir:19, izin:2, sakit:1, telat:2 },
    { nama:'Dewi Susanti',  hadir:22, izin:0, sakit:0, telat:0 },
    { nama:'Agus Pratama',  hadir:20, izin:1, sakit:1, telat:1 },
    { nama:'Maya Indah',    hadir:21, izin:0, sakit:1, telat:0 },
  ],

  /* ---------- DASHBOARD ---------- */
  activity: [
    { icon:'✅', bg:'rgba(16,185,129,0.15)', color:'var(--green)',   title:'PR-2025-004 disetujui Manager',            time:'2 jam lalu' },
    { icon:'🛒', bg:'rgba(37,99,235,0.15)',  color:'var(--accent2)', title:'PO-2025-004 dibuat oleh Ahmad S.',         time:'4 jam lalu' },
    { icon:'📦', bg:'rgba(245,158,11,0.15)', color:'var(--gold)',    title:'GRN-2025-002 diterima dengan baik',        time:'Kemarin, 14:30' },
    { icon:'❌', bg:'rgba(239,68,68,0.15)',  color:'var(--red)',     title:'PR-2025-005 ditolak — anggaran kurang',    time:'Kemarin, 09:15' },
    { icon:'📋', bg:'rgba(100,116,139,0.15)',color:'var(--muted)',   title:'RFQ-2025-003 dikirim ke PT. Tech Solusi',  time:'2 hari lalu' },
  ],
};

/* ---- Helper functions ---- */
const fmt      = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const fmtShort = n => {
  if (n >= 1000000000) return 'Rp ' + (n/1000000000).toFixed(1) + 'M';
  if (n >= 1000000)    return 'Rp ' + (n/1000000).toFixed(1) + 'jt';
  return fmt(n);
};
