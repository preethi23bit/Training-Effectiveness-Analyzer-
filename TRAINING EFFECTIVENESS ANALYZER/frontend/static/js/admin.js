const adminController = {
    async loadDashboard(container) {
        document.getElementById('nav-title').textContent = 'Admin Dashboard';
        try {
            const data = await api.get('/admin/dashboard');
            
            let notificationBar = '';
            if (data.pending_trainings && data.pending_trainings.length > 0) {
                notificationBar = `
                    <div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 1rem 1.5rem; margin-bottom: 1.5rem; border-radius: 8px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 2px 4px rgba(0,0,0,0.05); animation: fadeIn 0.4s ease-out;">
                        <span style="color: #b45309; font-weight: 600; font-size: 1.05rem;">🔔 Action Required: You have ${data.pending_trainings.length} training(s) pending course curriculum approval.</span>
                        <button class="btn-primary" style="background: #d97706; padding: 0.5rem 1rem;" onclick="document.getElementById('pending-section').scrollIntoView({behavior: 'smooth'})">Review Now</button>
                    </div>
                `;
            } else {
                notificationBar = `
                    <div style="background: #ecfdf5; border-left: 4px solid #10b981; padding: 1rem 1.5rem; margin-bottom: 1.5rem; border-radius: 8px; display: flex; align-items: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05); animation: fadeIn 0.4s ease-out;">
                        <span style="color: #047857; font-weight: 600; font-size: 1.05rem;">✅ All caught up! There are 0 new pending trainings waiting for your approval.</span>
                    </div>
                `;
            }
            
            let html = `
                ${notificationBar}
                <div class="stats-grid">
                    <div class="card text-center">
                        <h4 class="text-gray">Total Trainings</h4>
                        <p style="font-size: 2rem; font-weight: bold; color: var(--primary-color)">${data.metrics.total_trainings}</p>
                    </div>
                    <div class="card text-center">
                        <h4 class="text-gray">Avg Skill ROI (Impact)</h4>
                        <p style="font-size: 2rem; font-weight: bold;" class="${data.metrics.skill_roi > 3 ? 'text-green' : 'text-yellow'}">${data.metrics.skill_roi} / 5.0</p>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                    <div class="card" style="grid-column: span 2">
                        <div class="card-header">Trainer Rankings Leaderboard</div>
                        <div class="leaderboard">
                            ${data.trainer_ranking.map((r, i) => {
                                const initials = r.name.split(' ').map(n=>n[0]).join('').substring(0,2);
                                let rankColor = '#64748b';
                                let rankBadge = `#${i + 1}`;
                                if (i === 0) { rankColor = '#fbbf24'; rankBadge = '🥇 #1'; }
                                else if (i === 1) { rankColor = '#94a3b8'; rankBadge = '🥈 #2'; }
                                else if (i === 2) { rankColor = '#b45309'; rankBadge = '🥉 #3'; }
                                
                                return `
                                <div style="display: flex; align-items: center; justify-content: space-between; padding: 1rem; border-bottom: 1px solid var(--border-color);">
                                    <div style="display: flex; align-items: center; gap: 1rem;">
                                        <div style="font-weight: bold; width: 50px; color: ${rankColor}; font-size: 1.1rem;">${rankBadge}</div>
                                        <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--primary-color); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.9rem;">
                                            ${initials}
                                        </div>
                                        <div style="font-size: 1.1rem; font-weight: 600;">
                                            ${r.name}
                                        </div>
                                    </div>
                                    <div style="text-align: right">
                                        <div style="font-size: 1.25rem; font-weight: 800; color: var(--text-main);">${r.score.toFixed(1)}</div>
                                        <div style="font-size: 0.8rem; color: var(--secondary-color); text-transform: uppercase; font-weight: 600">Avg Score</div>
                                    </div>
                                </div>`;
                            }).join('') || '<p style="padding:1rem;color:gray">No trainers evaluated yet.</p>'}
                        </div>
                    </div>
                    
                    <div class="card" style="grid-column: span 2; display: flex; gap: 1rem; background: transparent; box-shadow: none; padding: 0;">
                        <div style="flex: 1; padding: 1.5rem; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: var(--border-radius);">
                            <h4 style="color: #047857; margin-bottom: 0.5rem;">Most Effective Training</h4>
                            <p style="font-size:1.1rem"><b>${data.metrics.best_training ? data.metrics.best_training.title : 'N/A'}</b></p>
                            <p style="color: #065f46; font-size: 0.9rem; font-weight: 600">Score: ${data.metrics.best_training ? data.metrics.best_training.score : '-'}</p>
                        </div>
                        <div style="flex: 1; padding: 1.5rem; background: #fef2f2; border: 1px solid #fecaca; border-radius: var(--border-radius);">
                            <h4 style="color: #b91c1c; margin-bottom: 0.5rem;">Needs Improvement</h4>
                            <p style="font-size:1.1rem"><b>${data.metrics.worst_training ? data.metrics.worst_training.title : 'N/A'}</b></p>
                            <p style="color: #991b1b; font-size: 0.9rem; font-weight: 600">Score: ${data.metrics.worst_training ? data.metrics.worst_training.score : '-'}</p>
                        </div>
                    </div>
                </div>

                <div class="card" id="pending-section">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1rem; border-bottom: 2px solid var(--bg-color); padding-bottom: 0.75rem;">
                        <span style="font-size: 1.15rem; font-weight: 700; color: var(--text-main);">Trainings Pending Approval</span>
                        <input type="text" id="search-pending" placeholder="Search title or trainer..." onkeyup="adminController.filterPendingTrainings()" style="padding: 0.5rem 1rem; border-radius: 6px; border: 1px solid var(--border-color); font-size: 0.9rem; width: 250px; outline: none;">
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Training Title</th>
                                <th>Trainer</th>
                                <th>Created At</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="pending-trainings-tbody">
                            ${data.pending_trainings.map(t => `
                                <tr>
                                    <td>${t.title}</td>
                                    <td>${t.trainer_name}</td>
                                    <td>${t.created_at}</td>
                                    <td>
                                        <button class="btn-primary" onclick="adminController.approveTraining(${t.id})">Approve</button>
                                        <button class="btn-danger" onclick="adminController.removeTraining(${t.id})">Reject</button>
                                    </td>
                                </tr>
                            `).join('') || '<tr><td colspan="4">No pending trainings.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            `;
            container.innerHTML = html;
            
            // Charts removed per request for UI leaderboard instead

        } catch (e) {
            container.innerHTML = `<p class="text-red">Failed to load dashboard: ${e.message}</p>`;
        }
    },

    async loadUsers(container) {
        document.getElementById('nav-title').textContent = 'Manage Users';
        try {
            const data = await api.get('/admin/dashboard'); 
            const users = data.users;
            
            let html = `
                <div class="card">
                    <div class="card-header">Add New User</div>
                    <form id="add-user-form" style="display: grid; grid-template-columns: 1fr 1fr 1fr 1fr auto; gap: 1rem; align-items: end;">
                        <div class="form-group" style="margin-bottom:0">
                            <label>Name</label>
                            <input type="text" id="au-name" required placeholder="John Doe">
                        </div>
                        <div class="form-group" style="margin-bottom:0">
                            <label>Email</label>
                            <input type="email" id="au-email" required placeholder="user@company.com">
                        </div>
                        <div class="form-group" style="margin-bottom:0">
                            <label>Password</label>
                            <input type="password" id="au-password" required placeholder="password123">
                        </div>
                        <div class="form-group" style="margin-bottom:0">
                            <label>Role</label>
                            <select id="au-role" required>
                                <option value="employee">Employee</option>
                                <option value="trainer">Trainer</option>
                            </select>
                        </div>
                        <button type="submit" class="btn-primary" style="height: 40px;">Add User</button>
                    </form>
                </div>

                <div class="card">
                    <div class="card-header">All Users</div>
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${users.map(u => `
                                <tr>
                                    <td>${u.name}</td>
                                    <td>${u.email}</td>
                                    <td><span class="badge badge-${u.role}">${u.role}</span></td>
                                    <td>
                                        <button class="btn-danger" onclick="adminController.removeUser(${u.id})">Remove</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
            container.innerHTML = html;
            
            document.getElementById('add-user-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                const btn = e.target.querySelector('button');
                btn.innerHTML = '<span class="loader" style="width:14px;height:14px;border-width:2px;margin:0"></span>';
                btn.disabled = true;
                
                try {
                    await api.post('/admin/add-user', {
                        name: document.getElementById('au-name').value,
                        email: document.getElementById('au-email').value,
                        password: document.getElementById('au-password').value,
                        role: document.getElementById('au-role').value
                    });
                    showToast('User Added', 'success');
                    app.route(window.location.hash);
                } catch(err) {
                    btn.innerHTML = 'Add User';
                    btn.disabled = false;
                }
            });
            
        } catch (e) {
            container.innerHTML = `<p class="text-red">Error: ${e.message}</p>`;
        }
    },

    async approveTraining(id) {
        if (confirm('Approve this training?')) {
            await api.post('/admin/approve-training', { training_id: id });
            showToast('Approved', 'success');
            app.route(window.location.hash);
        }
    },

    async removeTraining(id) {
        if (confirm('Remove this training?')) {
            await api.delete(`/admin/remove-training?training_id=${id}`);
            showToast('Removed', 'success');
            app.route(window.location.hash);
        }
    },

    async removeUser(id) {
        if (confirm('Remove this user strictly?')) {
            await api.delete(`/admin/remove-user?user_id=${id}`);
            showToast('User removed', 'success');
            app.route(window.location.hash);
        }
    },

    filterPendingTrainings() {
        const input = document.getElementById('search-pending').value.toLowerCase();
        const rows = document.querySelectorAll('#pending-trainings-tbody tr');
        let visibleCount = 0;
        
        rows.forEach(row => {
            // Exclude empty state row
            if (row.children.length > 1) {
                const text = row.textContent.toLowerCase();
                if (text.includes(input)) {
                    row.style.display = '';
                    visibleCount++;
                } else {
                    row.style.display = 'none';
                }
            }
        });

        // Show 'No results matching' if all features hidden
        const tbody = document.getElementById('pending-trainings-tbody');
        let noResultsRow = document.getElementById('no-search-results');
        if (visibleCount === 0 && input !== '' && rows.length > 0 && rows[0].children.length > 1) {
            if (!noResultsRow) {
                noResultsRow = document.createElement('tr');
                noResultsRow.id = 'no-search-results';
                noResultsRow.innerHTML = '<td colspan="4" class="text-center text-gray">No pending trainings match your search.</td>';
                tbody.appendChild(noResultsRow);
            }
            noResultsRow.style.display = '';
        } else if (noResultsRow) {
            noResultsRow.style.display = 'none';
        }
    }
};
