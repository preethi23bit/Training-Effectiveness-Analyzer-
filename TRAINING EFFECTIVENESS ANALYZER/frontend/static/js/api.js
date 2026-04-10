// API wrapper for fetch calls
const api = {
    async request(endpoint, method = 'GET', data = null) {
        const url = `/api${endpoint}`; // Based on our blueprint architecture, but we mounted at root. Let's fix this below 
        // Wait, app.py mapped blueprints natively (e.g. url_prefix='/admin').
        // So endpoints are actually /admin/dashboard, not /api/admin/dashboard.
        // Let's use the actual endpoint passed in.
        
        // Wait, app.py has:
        // app.register_blueprint(admin.bp) -> url_prefix='/admin'
        // So endpoint should just be the exact path.
        const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (data && (method === 'POST' || method === 'PUT')) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(path, options);
            const contentType = response.headers.get('content-type');
            
            let result = null;
            if (contentType && contentType.includes('application/json')) {
                result = await response.json();
            }

            if (!response.ok) {
                if (response.status === 401 && path !== '/login') {
                    // Unauthorized, force logout
                    auth.logoutLocal();
                }
                throw new Error(result?.error || result?.message || `Error ${response.status}`);
            }

            return result;
        } catch (error) {
            console.error('API Error:', error);
            showToast(error.message, 'error');
            throw error;
        }
    },

    get(endpoint) { return this.request(endpoint, 'GET'); },
    post(endpoint, data) { return this.request(endpoint, 'POST', data); },
    delete(endpoint) { return this.request(endpoint, 'DELETE'); }
};

// UI Helpers
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast toast-${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function showModal(contentHtml) {
    const overlay = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');
    content.innerHTML = contentHtml;
    overlay.classList.remove('hidden');
    // Slight delay to trigger CSS transition
    setTimeout(() => overlay.classList.add('show'), 10);
}

function closeModal() {
    const overlay = document.getElementById('modal-container');
    overlay.classList.remove('show');
    setTimeout(() => overlay.classList.add('hidden'), 300);
}
