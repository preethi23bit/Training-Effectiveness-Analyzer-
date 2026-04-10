const employeeController = {
    async loadDashboard(container) {
        document.getElementById('nav-title').textContent = 'My Learning';
        try {
            const data = await api.get('/employee/trainings');
            
            // Categorize Trainings
            const undergoing = [];
            const completed = [];
            
            data.my_trainings.forEach(t => {
                let progress = 20; // Enrolled
                if (t.attended) progress = 40;
                if (t.pre_score !== null) progress = 60;
                if (t.post_score !== null) progress = 80;
                if (t.feedback_id !== null) progress = 100;
                
                t._progress = progress;
                if (progress === 100) completed.push(t);
                else undergoing.push(t);
            });

            // Available
            let html = `
                <div class="card">
                    <div class="card-header" style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Available Trainings</span>
                        <input type="text" id="search-trainings" placeholder="Search courses..." style="width: 250px; padding: 0.4rem 0.8rem; border: 1px solid var(--border-color); border-radius: 6px; font-weight: normal; font-size: 0.9rem;" oninput="employeeController.filterTrainings()">
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Trainer</th>
                                <th>Schedule</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="available-trainings-tbody">
                            ${data.available.map(t => `
                                <tr>
                                    <td>${t.title}</td>
                                    <td>${t.trainer_name}</td>
                                    <td>${t.schedule}</td>
                                    <td><button class="btn-primary" onclick="employeeController.enroll(${t.id})">Enroll</button></td>
                                </tr>
                            `).join('') || '<tr><td colspan="4">No available trainings.</td></tr>'}
                        </tbody>
                    </table>
                </div>
                
                <div class="card">
                    <div class="card-header">Undergoing Training</div>
                    <table>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Progress %</th>
                                <th>Attendance</th>
                                <th>Pre-Assess</th>
                                <th>Post-Assess</th>
                                <th>Feedback</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${undergoing.map(t => {
                                const progBar = `<div style="width: 100%; background: #e2e8f0; border-radius: 4px; overflow: hidden; height: 18px">
                                    <div style="width: ${t._progress}%; background: var(--primary-color); height: 100%; font-size: 0.7rem; color: white; display: flex; align-items: center; justify-content: center;">${t._progress}%</div>
                                </div>`;
                                return `
                                <tr>
                                    <td>${t.title}</td>
                                    <td style="min-width: 120px">${progBar}</td>
                                    <td>
                                        ${t.attended ? '<span class="text-green">Attended</span>' : 
                                        `<button class="btn-secondary" onclick="employeeController.markAttendance(${t.id})">Mark Present</button>`}
                                    </td>
                                    <td>
                                        ${t.pre_score !== null ? `${t.pre_score}` : 
                                        `<button class="btn-secondary" onclick="employeeController.showAssessmentModal('pre', ${t.id})">Take Test</button>`}
                                    </td>
                                    <td>
                                        ${t.pre_score === null ? '-' : 
                                         (t.post_score !== null ? `${t.post_score} <br> <small class="text-green">+${(t.post_score - t.pre_score).toFixed(1)}%</small>` : 
                                        `<button class="btn-secondary" onclick="employeeController.showAssessmentModal('post', ${t.id})">Take Test</button>`)}
                                    </td>
                                    <td>
                                        ${t.post_score === null ? '-' : 
                                         (t.feedback_id !== null ? '<span class="text-green">Submitted</span>' : 
                                        `<button class="btn-primary" onclick="employeeController.showFeedbackModal(${t.id})">Give Feedback</button>`)}
                                    </td>
                                </tr>
                            `}).join('') || '<tr><td colspan="6">No undergoing trainings.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            `;
            container.innerHTML = html;
        } catch (e) {
            container.innerHTML = `<p class="text-red">Error: ${e.message}</p>`;
        }
    },

    async loadCompleted(container) {
        document.getElementById('nav-title').textContent = 'Completed Trainings';
        try {
            const data = await api.get('/employee/trainings');
            const completed = [];
            
            data.my_trainings.forEach(t => {
                let progress = 20; 
                if (t.attended) progress = 40;
                if (t.pre_score !== null) progress = 60;
                if (t.post_score !== null) progress = 80;
                if (t.feedback_id !== null) progress = 100;
                if (progress === 100) completed.push(t);
            });

            let html = `
                <div class="card">
                    <div class="card-header">Training Completed</div>
                    <table>
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Final Score</th>
                                <th>Improvement</th>
                                <th>Follow-up</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${completed.map(t => `
                                <tr>
                                    <td>${t.title} <span class="text-green" style="font-size: 1.2rem; vertical-align: middle">✓</span></td>
                                    <td>${t.post_score}</td>
                                    <td class="text-green">+${(t.post_score - t.pre_score).toFixed(1)}%</td>
                                    <td>
                                        ${t.followup_id !== null ? '<span class="text-green">Evaluated</span>' : 
                                        `<button class="btn-primary" onclick="employeeController.showFollowupModal(${t.id})">Evaluate Impact</button>`}
                                    </td>
                                </tr>
                            `).join('') || '<tr><td colspan="4">No completed trainings yet.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            `;
            container.innerHTML = html;
        } catch (e) {
            container.innerHTML = `<p class="text-red">Error: ${e.message}</p>`;
        }
    },

    filterTrainings() {
        const query = document.getElementById('search-trainings').value.toLowerCase();
        const rows = document.querySelectorAll('#available-trainings-tbody tr');
        rows.forEach(row => {
            const text = row.innerText.toLowerCase();
            row.style.display = text.includes(query) ? '' : 'none';
        });
    },

    async enroll(id) {
        const btn = event.target;
        const oldText = btn.innerText;
        btn.innerHTML = '<span class="loader" style="width:14px;height:14px;border-width:2px;margin:0"></span>';
        btn.disabled = true;
        try {
            await api.post('/employee/enroll', { training_id: id });
            showToast('Enrolled successfully', 'success');
            app.route(window.location.hash);
        } catch(e) {
            btn.innerHTML = oldText;
            btn.disabled = false;
        }
    },

    async markAttendance(id) {
        const btn = event.target;
        const oldText = btn.innerText;
        btn.innerHTML = '<span class="loader" style="width:14px;height:14px;border-width:2px;margin:0"></span>';
        btn.disabled = true;
        try {
            await api.post('/employee/attend', { training_id: id });
            showToast('Attendance Marked', 'success');
            app.route(window.location.hash);
        } catch(e) {
            btn.innerHTML = oldText;
            btn.disabled = false;
        }
    },

    showAssessmentModal(type, id) {
        const title = type === 'pre' ? 'Pre-Assessment' : 'Post-Assessment';
        const html = `
            <div class="card-header">${title}</div>
            <form onsubmit="event.preventDefault(); employeeController.submitAssessment('${type}', ${id})">
                <div class="form-group">
                    <label>Enter Score (0-100) - Simulated DB</label>
                    <input type="number" id="assess-score" min="0" max="100" required>
                </div>
                <button type="submit" class="btn-primary">Submit Score</button>
                <button type="button" class="btn-secondary" onclick="closeModal()" style="margin-left:1rem">Cancel</button>
            </form>
        `;
        showModal(html);
    },

    async submitAssessment(type, id) {
        const score = document.getElementById('assess-score').value;
        await api.post(`/employee/${type}-assessment`, { training_id: id, score: score });
        closeModal();
        showToast('Score Submitted', 'success');
        app.route(window.location.hash);
    },

    showFeedbackModal(id) {
        const html = `
            <div class="card-header">Training Feedback</div>
            <form onsubmit="event.preventDefault(); employeeController.submitFeedback(${id})">
                <div class="form-group">
                    <label>Content Clarity (1-5)</label>
                    <input type="number" id="f-c1" min="1" max="5" required>
                </div>
                <div class="form-group">
                    <label>Trainer Explanation (1-5)</label>
                    <input type="number" id="f-c2" min="1" max="5" required>
                </div>
                <div class="form-group">
                    <label>Practical Usefulness (1-5)</label>
                    <input type="number" id="f-c3" min="1" max="5" required>
                </div>
                <div class="form-group">
                    <label>Confidence Improvement (1-5)</label>
                    <input type="number" id="f-c4" min="1" max="5" required>
                </div>
                <div class="form-group">
                    <label>Difficulty Level (1-5)</label>
                    <input type="number" id="f-c5" min="1" max="5" required>
                </div>
                <div class="form-group">
                    <label>Additional Comments</label>
                    <textarea id="f-comment" rows="2"></textarea>
                </div>
                <button type="submit" class="btn-primary">Submit Feedback</button>
                <button type="button" class="btn-secondary" onclick="closeModal()" style="margin-left:1rem">Cancel</button>
            </form>
        `;
        showModal(html);
    },

    async submitFeedback(id) {
        const payload = {
            training_id: id,
            content_clarity: document.getElementById('f-c1').value,
            trainer_explanation: document.getElementById('f-c2').value,
            practical_usefulness: document.getElementById('f-c3').value,
            confidence_improvement: document.getElementById('f-c4').value,
            difficulty_level: document.getElementById('f-c5').value,
            comment: document.getElementById('f-comment').value
        };
        await api.post('/employee/feedback', payload);
        closeModal();
        showToast('Feedback Submitted', 'success');
        app.route(window.location.hash);
    },

    showFollowupModal(id) {
        const html = `
            <div class="card-header">Follow-up Evaluation (Behaviour & Impact)</div>
            <p style="color:gray; margin-bottom:1rem; font-size:0.9rem">Normally sent 2-4 weeks after training.</p>
            <form onsubmit="event.preventDefault(); employeeController.submitFollowup(${id})">
                <div class="form-group">
                    <label>Skill Usage Frequency (1-5)</label>
                    <input type="number" id="fu-c1" min="1" max="5" required>
                </div>
                <div class="form-group">
                    <label>Productivity Change (1-5)</label>
                    <input type="number" id="fu-c2" min="1" max="5" required>
                </div>
                <div class="form-group">
                    <label>Confidence After Training (1-5)</label>
                    <input type="number" id="fu-c3" min="1" max="5" required>
                </div>
                <button type="submit" class="btn-primary">Submit Follow-up</button>
                <button type="button" class="btn-secondary" onclick="closeModal()" style="margin-left:1rem">Cancel</button>
            </form>
        `;
        showModal(html);
    },

    async submitFollowup(id) {
        const payload = {
            training_id: id,
            skill_usage_frequency: document.getElementById('fu-c1').value,
            productivity_change: document.getElementById('fu-c2').value,
            confidence_after_training: document.getElementById('fu-c3').value
        };
        await api.post('/employee/followup', payload);
        closeModal();
        showToast('Follow-up Evaluated', 'success');
        app.route(window.location.hash);
    }
};
