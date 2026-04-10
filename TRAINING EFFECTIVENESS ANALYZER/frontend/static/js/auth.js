// Auth state and logic
const auth = {
    user: null,

    async checkSession() {
        try {
            const data = await api.get('/session'); // from auth.py blueprint mounted at root
            if (data.user) {
                this.user = data.user;
                return true;
            }
        } catch (e) {
            // Ignored, not logged in
        }
        return false;
    },

    async login(email, password) {
        const data = await api.post('/login', { email, password });
        this.user = data.user;
        showToast('Login successful', 'success');
        app.initRoute(); // Re-initialize UI
    },

    async logout() {
        await api.get('/logout');
        this.logoutLocal();
    },

    logoutLocal() {
        this.user = null;
        app.showLogin();
    }
};

// Hook up login form
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    const btn = e.target.querySelector('button');
    btn.textContent = 'Signing In...';
    btn.disabled = true;
    
    try {
        await auth.login(email, password);
    } finally {
        btn.textContent = 'Sign In';
        btn.disabled = false;
    }
});

document.getElementById('logout-btn').addEventListener('click', () => {
    auth.logout();
});
