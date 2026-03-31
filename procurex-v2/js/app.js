/* ============================================================
   PROCUREX — App Controller
   Routing / navigation antar modul
   ============================================================ */

const App = {

  current: 'dashboard',

  modules: {
    dashboard:  { label: 'Dashboard',                icon: '📊' },
    production: { label: 'Production Module',        icon: '🏭' },
    purchasing: { label: 'Purchasing Module',        icon: '🛒' },
    inventory:  { label: 'Inventory Management',     icon: '📦' },
    sales:      { label: 'Sales & Marketing Module', icon: '📈' },
    finance:    { label: 'Finance Module',           icon: '💰' },
    hr:         { label: 'Human Resource Module',    icon: '👥' },
  },

  navigate(mod, el) {
    this.current = mod;

    // hide all sections, deactivate all nav items
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    document.getElementById('page-' + mod)?.classList.add('active');
    (el || document.getElementById('nav-' + mod))?.classList.add('active');

    const cfg = this.modules[mod];
    document.getElementById('page-title').textContent         = cfg.label;
    document.getElementById('breadcrumb-current').textContent = cfg.label;

    // render the chosen module
    const renderMap = {
      dashboard:  () => Dashboard.render(),
      production: () => Production.render('wo'),
      purchasing: () => Purchasing.render('pr'),
      inventory:  () => Inventory.render('stock'),
      sales:      () => Sales.render('orders'),
      finance:    () => Finance.render('invoice'),
      hr:         () => HR.render('employees'),
    };
    renderMap[mod]?.();

    if (window.innerWidth <= 900) UI.closeMobileSidebar();
  },

  init() {
    UI.initTheme();
    UI.initSidebar();
    UI.initModals();

    // Pre-fill PO modal PR reference dropdown
    const poRef = document.getElementById('po-pr-ref');
    if (poRef) {
      DB.pr.forEach(p => {
        const opt = document.createElement('option');
        opt.textContent = p.id;
        poRef.appendChild(opt);
      });
    }

    this.navigate('dashboard');

    setTimeout(() => UI.toast('👋', 'Selamat datang di ProcureX ERP!'), 800);

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) {
        document.getElementById('sidebar').classList.remove('mobile-open');
        document.getElementById('sidebar-overlay').classList.remove('show');
      }
    });
  },
};
