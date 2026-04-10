const trainerController = {
    getColorClass(val) {
        if (val > 30) return 'text-green';
        if (val >= 15) return 'text-yellow';
        return 'text-red';
    },

    async loadDashboard(container) {
        document.getElementById('nav-title').textContent = 'Trainer Dashboard Data System';
        try {
            const data = await api.get('/trainer/dashboard');
            const metrics = data.metrics;
            const weakTrainings = data.weak_trainings;
            const trainings = data.trainings;
            
            // Score Color
            let scoreColor = metrics.trainer_score >= 70 ? 'text-green' : (metrics.trainer_score >= 40 ? 'text-yellow' : 'text-red');

            let html = `
                <!-- 1. Top Analytics Cards -->
                <div class="stats-grid">
                    <div class="card text-center">
                        <h4 class="text-gray">Total Trainings</h4>
                        <p style="font-size: 2rem; font-weight: bold;">${metrics.total_trainings}</p>
                    </div>
                    <div class="card text-center">
                        <h4 class="text-gray">Avg Improvement</h4>
                        <p style="font-size: 2rem; font-weight: bold;" class="${this.getColorClass(metrics.avg_improvement)}">${metrics.avg_improvement}%</p>
                    </div>
                    <div class="card text-center">
                        <h4 class="text-gray">Avg Participation</h4>
                        <p style="font-size: 2rem; font-weight: bold;">${metrics.avg_participation}%</p>
                    </div>
                    <div class="card text-center">
                        <h4 class="text-gray">Trainer Effectiveness</h4>
                        <p style="font-size: 2rem; font-weight: bold;" class="${scoreColor}">${metrics.trainer_score}</p>
                        <span class="badge badge-grey">${metrics.trainer_rating}</span>
                    </div>
                </div>

                <!-- 7. Weak Training Alert -->
                ${weakTrainings.length > 0 ? `
                <div class="card" style="border-left: 4px solid var(--danger); background-color: #fef2f2;">
                    <h4 style="color: var(--danger); margin-bottom: 0.5rem;">Trainings Needing Attention</h4>
                    <ul style="margin-left: 1.5rem; color: #7f1d1d;">
                        ${weakTrainings.map(wt => `<li><b>${wt.title}</b> (Improvement: ${wt.improvement}%)</li>`).join('')}
                    </ul>
                </div>` : ''}

                <!-- 4. Upgrade Chart -->
                <div class="card">
                    <div class="card-header">Trainer Analytics Comparison</div>
                    <div class="chart-container" id="trainer-multi-chart" style="height: 350px;">
                        <canvas id="multiCanvas"></canvas>
                    </div>
                </div>

                <!-- 2 & 3. Enhanced Training Table -->
                <div class="card table-responsive">
                    <div class="card-header">My Trainings Insights</div>
                    <table>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Enrollments</th>
                                <th>Attendance %</th>
                                <th>Improvement %</th>
                                <th>Participation %</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${trainings.map(t => {
                                let badgeColor = 'grey';
                                if (t.status === 'Highly Effective') badgeColor = 'green';
                                if (t.status === 'Moderately Effective') badgeColor = 'yellow';
                                if (t.status === 'Needs Improvement') badgeColor = 'red';
                                
                                return `
                                <tr>
                                    <td>${t.title}</td>
                                    <td>${t.enrollment_count}</td>
                                    <td>${t.attendance_percentage}%</td>
                                    <td class="${this.getColorClass(t.learning_improvement)}">${t.learning_improvement}%</td>
                                    <td>${t.participation_ratio}%</td>
                                    <td>
                                        <span class="badge badge-${badgeColor}">${t.status}</span><br>
                                        <small style="color:gray; font-size:0.75rem">${t.status_reason}</small>
                                    </td>
                                    <td>
                                        <a href="#/trainer/details/${t.id}" class="btn-primary" style="text-decoration:none; display:inline-block">Details</a>
                                    </td>
                                </tr>
                            `}).join('') || '<tr><td colspan="7">No trainings found.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            `;
            container.innerHTML = html;
            
            // Draw Multi-Metric Chart
            if (trainings.length > 0) {
                 const labels = trainings.map(t => t.title.substring(0, 15));
                 const datasets = [
                     { label: 'Improvement %', data: trainings.map(t => t.learning_improvement) },
                     { label: 'Participation %', data: trainings.map(t => t.participation_ratio) },
                     { label: 'Behaviour Score', data: trainings.map(t => t.behaviour_score) }
                 ];
                 setTimeout(() => {
                     drawMultiBarChart('multiCanvas', labels, datasets, 'Performance Matrix per Training');
                 }, 100);
            }
            
        } catch (e) {
            container.innerHTML = `<p class="text-red">Error: ${e.message}</p>`;
        }
    },

    loadCreate(container) {
        container.innerHTML = `
            <div class="card" style="max-width: 600px; margin: 0 auto;">
                <div class="card-header">New Training</div>
                <form id="create-training-form">
                    <div class="form-group"><label>Title</label><input type="text" id="ct-title" required></div>
                    <div class="form-group"><label>Description</label><textarea id="ct-desc" rows="3" required></textarea></div>
                    <div class="form-group"><label>Objectives</label><textarea id="ct-obj" rows="3" required></textarea></div>
                    <div class="form-group"><label>Schedule (YYYY-MM-DD HH:MM:SS)</label><input type="text" id="ct-schedule" required></div>
                    <button type="submit" class="btn-primary">Submit for Approval</button>
                </form>
            </div>`;
        document.getElementById('create-training-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await api.post('/trainer/create-training', {
                title: document.getElementById('ct-title').value,
                description: document.getElementById('ct-desc').value,
                objectives: document.getElementById('ct-obj').value,
                schedule: document.getElementById('ct-schedule').value
            });
            window.location.hash = '#/trainer/dashboard';
        });
    },

    async loadDetails(container, id) {
        document.getElementById('nav-title').textContent = 'Training Analytics Setup';
        try {
            const data = await api.get(`/trainer/analytics/${id}`);
            const t = data.training;
            const stats = data.stats;
            const learners = data.learners;
            
            let badgeColor = 'grey';
            if (stats.status === 'Highly Effective') badgeColor = 'green';
            if (stats.status === 'Moderately Effective') badgeColor = 'yellow';
            if (stats.status === 'Needs Improvement') badgeColor = 'red';
            
            let scoreColor = stats.trainer_score >= 70 ? 'text-green' : (stats.trainer_score >= 40 ? 'text-yellow' : 'text-red');

            let html = `
                <div style="margin-bottom:1rem;"><a href="#/trainer/dashboard" style="color:var(--secondary-color); text-decoration:none;">&larr; Back to Dashboard</a></div>
                <h2 class="mb-2">${t.title}</h2>
                
                <div class="card">
                    <p style="font-size:1.1rem; font-weight:bold; margin-bottom: 0.5rem">Status: <span class="badge badge-${badgeColor}">${stats.status}</span></p>
                    <p style="color:var(--secondary-color)">${stats.status_reason}</p>
                </div>

                <div class="stats-grid">
                    <div class="card">
                        <h4 class="text-gray">Feedback Insights</h4>
                        <p class="mt-1">Average Rating: <b>${stats.feedback_avg_rating} / 5</b></p>
                        <p class="mt-1">Most Useful: <b>${stats.most_useful_topic}</b></p>
                        <p class="mt-1 text-red">Complaint: <b>${stats.most_common_complaint}</b></p>
                    </div>
                    
                    <div class="card text-center">
                        <h4 class="text-gray">Trainer Score</h4>
                        <p class="mt-1 ${scoreColor}" style="font-size: 2rem; font-weight: bold;">${stats.trainer_score}</p>
                        <span class="badge badge-grey">${stats.trainer_rating}</span>
                    </div>

                    <div class="card">
                        <h4 class="text-gray">Behaviour & Impact</h4>
                        <p class="mt-1">Behaviour Score: <b>${stats.behaviour_score} / 5.0</b></p>
                        <p class="mt-1">Impact Score: <b>${stats.impact_score} / 5.0</b></p>
                    </div>
                </div>

                <!-- 5. Add Learner Insight Table -->
                <div class="card table-responsive">
                    <div class="card-header">Learner Insight (Employee Progress)</div>
                    <table>
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Pre Score</th>
                                <th>Post Score</th>
                                <th>Improvement</th>
                                <th>Flags</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${learners.map(l => {
                                const imp = l.improvement;
                                let flag = '-';
                                let impClass = '';
                                if (imp !== null) {
                                    if (imp < 15) {
                                        flag = `<span class="badge badge-red">Needs Help</span>`;
                                        impClass = 'text-red';
                                    } else if (imp > 30) {
                                        impClass = 'text-green';
                                    } else {
                                        impClass = 'text-yellow';
                                    }
                                }
                                return `
                                <tr>
                                    <td>${l.name}</td>
                                    <td>${l.pre_score !== null ? l.pre_score : '-'}</td>
                                    <td>${l.post_score !== null ? l.post_score : '-'}</td>
                                    <td class="${impClass}">${imp !== null ? '+'+imp.toFixed(1)+'%' : '-'}</td>
                                    <td>${flag}</td>
                                </tr>
                            `}).join('') || '<tr><td colspan="5">No learners enrolled yet.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            `;
            container.innerHTML = html;
        } catch (e) {
            container.innerHTML = `<p class="text-red">Error: ${e.message}</p>`;
        }
    }
};
