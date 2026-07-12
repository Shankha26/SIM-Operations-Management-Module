import { navigationConfig } from './navigation.js';

export function initializeLayout() {
  const pageContentContainer = document.getElementById('page-content');
  if (!pageContentContainer) return;

  const originalContent = pageContentContainer.innerHTML;
  const currentPath = window.location.pathname;
  const activePageId = currentPath.substring(currentPath.lastIndexOf('/') + 1).replace('.html', '') || 'dashboard';

  // Build Layout Structure
  const root = document.createElement('div');
  root.className = 'min-h-screen flex bg-slate-950 text-slate-100 overflow-hidden';

  // Find active navigation item
  let activeTitle = "SIM Operations";
  navigationConfig.forEach(section => {
    section.items.forEach(item => {
      if (item.id === activePageId || (activePageId === 'index' && item.id === 'dashboard')) {
        activeTitle = item.label;
      }
    });
  });

  // Sidebar HTML construction
  const sidebarItemsHtml = navigationConfig.map(section => `
    <div class="px-3 mb-6">
      <div class="sidebar-group-title text-xs font-semibold uppercase tracking-wider text-slate-500 px-3 mb-2 flex items-center justify-between">
        <span>${section.group}</span>
        <i data-lucide="chevron-down" class="w-3.5 h-3.5 text-slate-500"></i>
      </div>
      <ul class="space-y-1">
        ${section.items.map(item => {
          const isActive = (item.id === activePageId) || (activePageId === 'index' && item.id === 'dashboard');
          return `
            <li>
              <a href="${item.url}" 
                 id="nav-link-${item.id}"
                 class="sidebar-link flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${isActive ? 'active text-white bg-indigo-500/10 border-l-2 border-indigo-500' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'}"
                 title="${item.label}">
                <i data-lucide="${item.icon}" class="w-4 h-4 flex-shrink-0 group-hover:scale-110 transition-transform ${isActive ? 'text-indigo-400' : 'text-slate-400'}"></i>
                <span class="sidebar-label transition-opacity duration-300">${item.label}</span>
              </a>
            </li>
          `;
        }).join('')}
      </ul>
    </div>
  `).join('');

  root.innerHTML = `
    <!-- Desktop Sidebar (Hidden on mobile) -->
    <aside id="sidebar-desktop" class="w-64 border-r border-slate-900 bg-slate-950 flex flex-col justify-between transition-all duration-300 ease-in-out z-30 shrink-0 hidden lg:flex">
      <div>
        <!-- Sidebar Brand Header -->
        <div class="h-16 px-6 border-b border-slate-900 flex items-center justify-between">
          <a href="dashboard.html" class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <i data-lucide="layers" class="w-4.5 h-4.5 text-white"></i>
            </div>
            <div class="sidebar-label flex flex-col">
              <span class="font-bold text-sm leading-tight text-white">SwiftDesk</span>
              <span class="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">Operations</span>
            </div>
          </a>
          <button id="sidebar-collapse-toggle" class="p-1.5 rounded-md hover:bg-slate-900 text-slate-400 hover:text-slate-200">
            <i data-lucide="chevrons-left" class="w-4 h-4"></i>
          </button>
        </div>
        
        <!-- Sidebar Navigation List -->
        <nav class="py-6 overflow-y-auto max-h-[calc(100vh-140px)]">
          ${sidebarItemsHtml}
        </nav>
      </div>

      <!-- Sidebar Footer (User Info) -->
      <div class="p-4 border-t border-slate-900 bg-slate-950/80">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 overflow-hidden">
            <div class="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400 flex-shrink-0">
              TN
            </div>
            <div class="sidebar-label overflow-hidden">
              <h4 class="text-xs font-semibold text-white truncate">test name</h4>
              <p class="text-[10px] text-slate-500 truncate">NOC Specialist</p>
            </div>
          </div>
          <button class="p-1.5 rounded hover:bg-slate-900 text-slate-500 hover:text-slate-300">
            <i data-lucide="log-out" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
    </aside>

    <!-- Mobile Drawer Sidebar -->
    <div id="sidebar-mobile" class="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 transition-opacity duration-200 opacity-0 pointer-events-none lg:hidden">
      <aside class="w-64 h-full bg-slate-950 border-r border-slate-900 flex flex-col justify-between transform -translate-x-full transition-transform duration-300 ease-in-out">
        <div>
          <div class="h-16 px-6 border-b border-slate-900 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <i data-lucide="layers" class="w-4 h-4 text-white"></i>
              </div>
              <div class="flex flex-col">
                <span class="font-bold text-sm leading-tight">SwiftDesk</span>
                <span class="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">Operations</span>
              </div>
            </div>
            <button id="sidebar-mobile-close" class="p-1.5 rounded-md hover:bg-slate-900 text-slate-400">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>
          <nav class="py-6 overflow-y-auto max-h-[calc(100vh-140px)]">
            ${sidebarItemsHtml}
          </nav>
        </div>
        <div class="p-4 border-t border-slate-900 bg-slate-950/80">
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400">
                TN
              </div>
              <div>
                <h4 class="text-xs font-semibold text-white">test name</h4>
                <p class="text-[10px] text-slate-500 font-medium">NOC Specialist</p>
              </div>
            </div>
            <button class="p-1.5 rounded hover:bg-slate-900 text-slate-500">
              <i data-lucide="log-out" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </aside>
    </div>

    <!-- Main Content Layout Section -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden relative">
      <!-- Top Navbar Header -->
      <header class="h-16 border-b border-slate-900 bg-slate-950/50 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 z-20 shrink-0">
        <!-- Left Side: Mobile burger, Breadcrumbs, Title -->
        <div class="flex items-center gap-3">
          <button id="sidebar-mobile-toggle" class="p-2 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-slate-200 lg:hidden">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>
          <div class="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Operations</span>
            <i data-lucide="chevron-right" class="w-3 h-3"></i>
            <span class="text-indigo-400 font-semibold">SIM Operations</span>
            <i data-lucide="chevron-right" class="w-3 h-3"></i>
            <span class="text-slate-300 font-semibold">${activeTitle}</span>
          </div>
          <h1 class="text-base font-bold text-white tracking-tight sm:hidden">${activeTitle}</h1>
        </div>

        <!-- Center: Search Input Bar (styled beautifully with drop filters) -->
        <div class="flex-1 max-w-md mx-6 hidden md:block relative group">
          <div class="relative">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-indigo-400 transition-colors"></i>
            <input type="text" 
                   id="top-search-input" 
                   placeholder="Search SIM, phone, client, machine, group..." 
                   class="w-full pl-9 pr-12 py-1.5 bg-slate-900/60 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/50 transition-all font-medium" />
            <button id="search-filter-toggle" class="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 hover:bg-slate-700 font-bold transition-all flex items-center gap-1">
              <span>All</span>
              <i data-lucide="filter" class="w-2.5 h-2.5"></i>
            </button>
          </div>
          
          <!-- Search dropdown filters container -->
          <div id="search-filter-dropdown" class="absolute left-0 top-full mt-2 w-full bg-slate-900 border border-slate-800 rounded-lg shadow-xl p-3 hidden animate-fade-in z-50">
            <p class="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Search Filters</p>
            <div class="grid grid-cols-2 gap-1.5">
              <button class="search-filter-btn flex items-center gap-2 p-1.5 rounded hover:bg-slate-800 text-xs text-slate-300 text-left" data-filter="sim">
                <i data-lucide="hash" class="w-3.5 h-3.5 text-indigo-400"></i> SIM Number
              </button>
              <button class="search-filter-btn flex items-center gap-2 p-1.5 rounded hover:bg-slate-800 text-xs text-slate-300 text-left" data-filter="phone">
                <i data-lucide="phone" class="w-3.5 h-3.5 text-indigo-400"></i> Phone Number
              </button>
              <button class="search-filter-btn flex items-center gap-2 p-1.5 rounded hover:bg-slate-800 text-xs text-slate-300 text-left" data-filter="client">
                <i data-lucide="briefcase" class="w-3.5 h-3.5 text-indigo-400"></i> Client
              </button>
              <button class="search-filter-btn flex items-center gap-2 p-1.5 rounded hover:bg-slate-800 text-xs text-slate-300 text-left" data-filter="slot">
                <i data-lucide="grid" class="w-3.5 h-3.5 text-indigo-400"></i> Slot
              </button>
              <button class="search-filter-btn flex items-center gap-2 p-1.5 rounded hover:bg-slate-800 text-xs text-slate-300 text-left" data-filter="machine">
                <i data-lucide="cpu" class="w-3.5 h-3.5 text-indigo-400"></i> Machine
              </button>
              <button class="search-filter-btn flex items-center gap-2 p-1.5 rounded hover:bg-slate-800 text-xs text-slate-300 text-left" data-filter="group">
                <i data-lucide="users" class="w-3.5 h-3.5 text-indigo-400"></i> Group
              </button>
              <button class="search-filter-btn flex items-center gap-2 p-1.5 rounded hover:bg-slate-800 text-xs text-slate-300 text-left" data-filter="operator">
                <i data-lucide="radio" class="w-3.5 h-3.5 text-indigo-400"></i> Operator
              </button>
            </div>
          </div>
        </div>

        <!-- Right Side Controls: Add, Import, Quick Actions, Alerts -->
        <div class="flex items-center gap-2.5">
          <!-- Main Actions (Hidden on mobile) -->
          <div class="hidden lg:flex items-center gap-2">
            <button id="header-btn-add-sim" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white flex items-center gap-2 shadow-lg shadow-indigo-600/10 active:scale-95 transition-all">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i>
              Add SIM
            </button>
            <button id="header-btn-import-sims" class="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-2 active:scale-95 transition-all">
              <i data-lucide="file-down" class="w-3.5 h-3.5"></i>
              Import
            </button>
          </div>

          <!-- Quick Actions Dropdown -->
          <div class="relative">
            <button id="header-quick-actions-toggle" class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-300 flex items-center gap-1.5 active:scale-95 transition-all">
              <span>Quick Actions</span>
              <i data-lucide="chevron-down" class="w-3.5 h-3.5 text-slate-400"></i>
            </button>
            <div id="header-quick-actions-dropdown" class="absolute right-0 top-full mt-2 w-48 bg-slate-900 border border-slate-800 rounded-lg shadow-xl p-1.5 hidden animate-fade-in z-50">
              <button class="quick-action-option flex items-center gap-2.5 w-full px-3 py-2 text-left text-xs rounded-md text-slate-300 hover:bg-slate-800 hover:text-white" data-action="allocate">
                <i data-lucide="git-merge" class="w-3.5 h-3.5 text-indigo-400"></i> Allocate SIM
              </button>
              <button class="quick-action-option flex items-center gap-2.5 w-full px-3 py-2 text-left text-xs rounded-md text-slate-300 hover:bg-slate-800 hover:text-white" data-action="rotate">
                <i data-lucide="refresh-cw" class="w-3.5 h-3.5 text-indigo-400"></i> Rotate SIM
              </button>
              <button class="quick-action-option flex items-center gap-2.5 w-full px-3 py-2 text-left text-xs rounded-md text-slate-300 hover:bg-slate-800 hover:text-white" data-action="replace">
                <i data-lucide="swap" class="w-3.5 h-3.5 text-indigo-400"></i> Replace SIM
              </button>
              <button class="quick-action-option flex items-center gap-2.5 w-full px-3 py-2 text-left text-xs rounded-md text-slate-300 hover:bg-slate-800 hover:text-white" data-action="activate">
                <i data-lucide="power" class="w-3.5 h-3.5 text-indigo-400"></i> Activate SIM
              </button>
              <button class="quick-action-option flex items-center gap-2.5 w-full px-3 py-2 text-left text-xs rounded-md text-slate-300 hover:bg-slate-800 hover:text-white" data-action="recharge">
                <i data-lucide="credit-card" class="w-3.5 h-3.5 text-indigo-400"></i> Recharge SIM
              </button>
              <hr class="border-slate-800 my-1">
              <button class="quick-action-option flex items-center gap-2.5 w-full px-3 py-2 text-left text-xs rounded-md text-slate-300 hover:bg-slate-800 hover:text-white" data-action="export">
                <i data-lucide="download" class="w-3.5 h-3.5 text-emerald-400"></i> Export Report
              </button>
            </div>
          </div>

          <!-- Alert Notifications (Realtime NOC feed trigger) -->
          <div class="relative">
            <button id="header-alerts-toggle" class="p-2 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-slate-200 relative active:scale-95 transition-all">
              <i data-lucide="bell" class="w-4.5 h-4.5"></i>
              <span id="alerts-indicator" class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse hidden"></span>
            </button>
            <div id="header-alerts-dropdown" class="absolute right-0 top-full mt-2 w-80 bg-slate-900 border border-slate-800 rounded-lg shadow-xl p-3 hidden animate-fade-in z-50">
              <div class="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                <span class="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <i data-lucide="shield-alert" class="w-4 h-4 text-rose-500"></i> Live NOC Notifications
                </span>
                <span id="alerts-count-badge" class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400">0 Alerts</span>
              </div>
              <div id="header-alerts-list" class="space-y-2 max-h-60 overflow-y-auto text-xs text-slate-400">
                <!-- Injected dynamically -->
              </div>
              <div class="border-t border-slate-800 pt-2 mt-2 text-center">
                <a href="alerts.html" class="text-[10px] text-indigo-400 font-semibold hover:underline">View All Alerts in Detail</a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- Scrollable Panel Body -->
      <main id="main-content-panel" class="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950">
        ${originalContent}
      </main>
    </div>
  `;

  // Swap out body
  document.body.innerHTML = '';
  document.body.appendChild(root);

  // Setup Event Listeners
  setupLayoutInteractions();

  // Create Lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function setupLayoutInteractions() {
  const desktopSidebar = document.getElementById('sidebar-desktop');
  const collapseToggle = document.getElementById('sidebar-collapse-toggle');
  
  // Collapse sidebar functionality
  if (collapseToggle && desktopSidebar) {
    collapseToggle.addEventListener('click', () => {
      desktopSidebar.classList.toggle('w-64');
      desktopSidebar.classList.toggle('w-20');
      
      const labels = desktopSidebar.querySelectorAll('.sidebar-label');
      labels.forEach(label => {
        label.classList.toggle('hidden');
      });

      // Change arrow icon direction
      const iconContainer = collapseToggle.querySelector('i');
      if (iconContainer) {
        const isCollapsed = desktopSidebar.classList.contains('w-20');
        iconContainer.setAttribute('data-lucide', isCollapsed ? 'chevrons-right' : 'chevrons-left');
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }

  // Mobile Toggles
  const mobileToggle = document.getElementById('sidebar-mobile-toggle');
  const mobileClose = document.getElementById('sidebar-mobile-close');
  const mobileSidebar = document.getElementById('sidebar-mobile');

  if (mobileToggle && mobileSidebar) {
    mobileToggle.addEventListener('click', () => {
      mobileSidebar.classList.remove('opacity-0', 'pointer-events-none');
      const aside = mobileSidebar.querySelector('aside');
      if (aside) aside.classList.remove('-translate-x-full');
    });
  }

  const closeMobileMenu = () => {
    if (mobileSidebar) {
      mobileSidebar.classList.add('opacity-0', 'pointer-events-none');
      const aside = mobileSidebar.querySelector('aside');
      if (aside) aside.classList.add('-translate-x-full');
    }
  };

  if (mobileClose) {
    mobileClose.addEventListener('click', closeMobileMenu);
  }
  if (mobileSidebar) {
    mobileSidebar.addEventListener('click', (e) => {
      if (e.target === mobileSidebar) {
        closeMobileMenu();
      }
    });
  }

  // Dropdowns (Global Click Outside Handler)
  const quickActionsToggle = document.getElementById('header-quick-actions-toggle');
  const quickActionsDropdown = document.getElementById('header-quick-actions-dropdown');
  const alertsToggle = document.getElementById('header-alerts-toggle');
  const alertsDropdown = document.getElementById('header-alerts-dropdown');
  const searchInput = document.getElementById('top-search-input');
  const searchDropdown = document.getElementById('search-filter-dropdown');
  const searchFilterToggle = document.getElementById('search-filter-toggle');

  // Toggle quick actions
  if (quickActionsToggle && quickActionsDropdown) {
    quickActionsToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      quickActionsDropdown.classList.toggle('hidden');
      if (alertsDropdown) alertsDropdown.classList.add('hidden');
      if (searchDropdown) searchDropdown.classList.add('hidden');
    });
  }

  // Toggle alerts feed
  if (alertsToggle && alertsDropdown) {
    alertsToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      alertsDropdown.classList.toggle('hidden');
      if (quickActionsDropdown) quickActionsDropdown.classList.add('hidden');
      if (searchDropdown) searchDropdown.classList.add('hidden');
    });
  }

  // Focus top search
  if (searchInput && searchDropdown) {
    searchInput.addEventListener('focus', () => {
      searchDropdown.classList.remove('hidden');
      if (quickActionsDropdown) quickActionsDropdown.classList.add('hidden');
      if (alertsDropdown) alertsDropdown.classList.add('hidden');
    });
  }

  if (searchFilterToggle && searchDropdown) {
    searchFilterToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      searchDropdown.classList.toggle('hidden');
      if (quickActionsDropdown) quickActionsDropdown.classList.add('hidden');
      if (alertsDropdown) alertsDropdown.classList.add('hidden');
    });
  }

  // Close dropdowns when clicking outside
  document.addEventListener('click', () => {
    if (quickActionsDropdown) quickActionsDropdown.classList.add('hidden');
    if (alertsDropdown) alertsDropdown.classList.add('hidden');
    if (searchDropdown) searchDropdown.classList.add('hidden');
  });

  // Handle dropdown actions
  const actionOptions = document.querySelectorAll('.quick-action-option');
  actionOptions.forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.preventDefault();
      const action = opt.getAttribute('data-action');
      window.dispatchEvent(new CustomEvent('quick-action-trigger', { detail: { action } }));
    });
  });

  // Handle header buttons
  const addSimBtn = document.getElementById('header-btn-add-sim');
  const importSimBtn = document.getElementById('header-btn-import-sims');

  if (addSimBtn) {
    addSimBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('quick-action-trigger', { detail: { action: 'add-sim' } }));
    });
  }
  if (importSimBtn) {
    importSimBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('quick-action-trigger', { detail: { action: 'import-sims' } }));
    });
  }

  // Handle search filter items
  const filterBtns = document.querySelectorAll('.search-filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const filter = btn.getAttribute('data-filter');
      const text = btn.innerText.trim();
      if (searchFilterToggle) {
        searchFilterToggle.innerHTML = `<span>${text}</span><i data-lucide="filter" class="w-2.5 h-2.5"></i>`;
        if (window.lucide) window.lucide.createIcons();
      }
      if (searchInput) {
        searchInput.focus();
      }
      searchDropdown.classList.add('hidden');
      
      // Dispatch filter selection event
      window.dispatchEvent(new CustomEvent('search-filter-change', { detail: { filter } }));
    });
  });
}
