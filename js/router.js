// ============================================
// CLIENT-SIDE ROUTER (SPA Hash Routing)
// Handles page updates and animated transitions
// ============================================

export class Router {
  constructor(routes = {}, defaultRoute = 'dashboard') {
    this.routes = routes;
    this.defaultRoute = defaultRoute;
    this.currentRoute = null;
    this.contentArea = document.getElementById('app-content');

    window.addEventListener('hashchange', () => this.handleRouting());
    
    // Initial load
    this.handleRouting();
  }

  handleRouting() {
    let hash = window.location.hash.substring(1) || this.defaultRoute;
    
    // Split query params if any (e.g. #tasks?id=123)
    const [path, queryString] = hash.split('?');
    const params = new URLSearchParams(queryString);

    // If route doesn't exist, redirect to default
    if (!this.routes[path]) {
      window.location.hash = '#' + this.defaultRoute;
      return;
    }

    this.navigate(path, params);
  }

  async navigate(route, params) {
    if (this.currentRoute === route && !params.toString()) {
      return; // Same page, do nothing unless params changed
    }

    const renderFunc = this.routes[route];
    if (!renderFunc) return;

    // Trigger pageExit transition
    if (this.contentArea.firstElementChild) {
      const pageEl = this.contentArea.firstElementChild;
      pageEl.classList.remove('page-enter');
      pageEl.classList.add('page-exit');
      
      // Wait for exit animation to complete (250ms)
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    this.currentRoute = route;
    this.contentArea.innerHTML = '';

    // Render the new page view
    const viewContainer = document.createElement('div');
    viewContainer.className = 'page page-enter';
    viewContainer.id = `page-${route}`;
    
    this.contentArea.appendChild(viewContainer);
    
    // Run the page's render function
    renderFunc(viewContainer, params);

    // Toggle layout visibility (hide sidebar/header on auth page)
    const sidebar = document.getElementById('sidebar');
    const header = document.querySelector('.app__header');
    if (route === 'auth') {
      if (sidebar) sidebar.style.display = 'none';
      if (header) header.style.display = 'none';
    } else {
      if (sidebar) sidebar.style.display = '';
      if (header) header.style.display = '';
    }

    // Highlight active sidebar navigation item
    this.updateActiveNav(route);
    
    // Dispatch page loaded event
    window.dispatchEvent(new CustomEvent('page-changed', { detail: { route, params } }));
  }

  updateActiveNav(route) {
    const navItems = document.querySelectorAll('.sidebar-nav-link');
    navItems.forEach(item => {
      const href = item.getAttribute('href');
      if (href === `#${route}`) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }
}

export default Router;
