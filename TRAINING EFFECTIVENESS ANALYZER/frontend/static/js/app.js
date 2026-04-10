const app = {
    async init() {
        // Check session on load
        const loggedIn = await auth.checkSession();
        if (loggedIn) {
            this.initRoute();
        } else {
            this.showLogin();
        }
    },

    showLogin() {
        document.getElementById('login-container').classList.remove('hidden');
        document.getElementById('app-container').classList.add('hidden');
    },

    showApp() {
        document.getElementById('login-container').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
        
        // Update user info
        document.getElementById('user-name').textContent = auth.user.name;
        document.getElementById('user-role').textContent = auth.user.role;
        document.getElementById('user-role').className = `badge badge-${auth.user.role}`;
        
        this.renderSidebar();
    },

    renderSidebar() {
        const nav = document.getElementById('sidebar-nav');
        nav.innerHTML = '';
        
        // Very simple routing based on role
        if (auth.user.role === 'admin') {
            nav.innerHTML += `<a href="#/admin/dashboard" class="active">Admin Dashboard</a>`;
            nav.innerHTML += `<a href="#/admin/users">Manage Users</a>`;
        } else if (auth.user.role === 'trainer') {
            nav.innerHTML += `<a href="#/trainer/dashboard" class="active">Trainer Dashboard</a>`;
            nav.innerHTML += `<a href="#/trainer/create">Create Training</a>`;
        } else if (auth.user.role === 'employee') {
            nav.innerHTML += `<a href="#/employee/dashboard" class="active">My Learning</a>`;
            nav.innerHTML += `<a href="#/employee/completed">Completed Trainings</a>`;
        }
    },

    initRoute() {
        this.showApp();
        const hash = window.location.hash || '';
        
        // Default routes
        if (!hash || hash === '#/') {
            window.location.hash = `#/${auth.user.role}/dashboard`;
            return; // onhashchange will catch it
        }

        this.route(hash);
    },

    route(hash) {
        const content = document.getElementById('main-content');
        content.innerHTML = '<div class="loading-block"><span class="loader"></span> Loading data...</div>';
        document.getElementById('nav-title').textContent = 'Loading...';

        // Update active sidebar link
        document.querySelectorAll('#sidebar-nav a').forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === hash);
        });

        if (auth.user.role === 'admin' && hash.includes('/admin/dashboard')) {
            adminController.loadDashboard(content);
        } else if (auth.user.role === 'admin' && hash.includes('/admin/users')) {
             adminController.loadUsers(content);
        } else if (auth.user.role === 'trainer' && hash.includes('/trainer/dashboard')) {
            trainerController.loadDashboard(content);
        } else if (auth.user.role === 'trainer' && hash.includes('/trainer/create')) {
            trainerController.loadCreate(content);
        } else if (auth.user.role === 'trainer' && hash.includes('/trainer/details/')) {
            const id = hash.split('/').pop();
            trainerController.loadDetails(content, id);
        } else if (auth.user.role === 'employee' && hash.includes('/employee/dashboard')) {
            employeeController.loadDashboard(content);
        } else if (auth.user.role === 'employee' && hash.includes('/employee/completed')) {
            employeeController.loadCompleted(content);
        } else {
            content.innerHTML = '<p>Page not found or unauthorized.</p>';
        }
    }
};

window.addEventListener('hashchange', () => {
    if (auth.user) {
        app.route(window.location.hash);
    }
});

// Start SPA
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});

// --- Global UI Helpers ---
window.showToast = function(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return alert(message);
    toast.textContent = message;
    toast.className = `toast show toast-${type}`;
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
};

window.showModal = function(htmlContent) {
    const modalContainer = document.getElementById('modal-container');
    const modalContent = document.getElementById('modal-content');
    if (!modalContainer || !modalContent) return;
    modalContent.innerHTML = htmlContent;
    modalContainer.classList.remove('hidden');
    // Delay slightly to allow display:block to apply before opacity transition
    setTimeout(() => modalContainer.classList.add('show'), 10);
};

window.closeModal = function() {
    const modalContainer = document.getElementById('modal-container');
    if (!modalContainer) return;
    modalContainer.classList.remove('show');
    // Wait for transition to finish before hiding display
    setTimeout(() => modalContainer.classList.add('hidden'), 300);
};
