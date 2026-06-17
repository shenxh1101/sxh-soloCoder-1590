const StatisticsModule = {
    init() {
        this.refresh();
    },

    refresh() {
        this.renderOverview();
        this.renderStatsTable();
    },

    renderOverview() {
        const students = Storage.getAllStudents();
        const bookings = Storage.getAllBookings();
        const ratings = Storage.getAllRatings();

        const totalStudents = students.length;
        const totalBookings = bookings.filter(b => b.status !== 'cancelled').length;

        const completedBookings = bookings.filter(b => b.status === 'completed');
        const totalHours = completedBookings.length;

        let avgRating = 0;
        if (ratings.length > 0) {
            const totalStars = ratings.reduce((sum, r) => sum + r.stars, 0);
            avgRating = (totalStars / ratings.length).toFixed(1);
        }

        this.animateNumber('statTotalStudents', totalStudents);
        this.animateNumber('statTotalBookings', totalBookings);
        this.animateNumber('statTotalHours', totalHours);
        document.getElementById('statAvgRating').textContent = avgRating;
    },

    animateNumber(elementId, target) {
        const el = document.getElementById(elementId);
        const start = parseInt(el.textContent) || 0;
        const duration = 500;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (target - start) * easeProgress);
            el.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    },

    renderStatsTable() {
        const tbody = document.getElementById('statsTableBody');
        let students = Storage.getAllStudents();

        if (students.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">
                        <div class="empty-state">
                            <div class="empty-state-icon">📊</div>
                            <div class="empty-state-text">暂无学员数据</div>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = students.map(student => {
            const remainingHours = student.totalHours - student.usedHours;
            const progress = student.totalHours > 0 ? (student.usedHours / student.totalHours) * 100 : 0;
            const progressColor = progress >= 80 ? 'var(--success-color)' :
                                  progress >= 50 ? 'var(--accent-color)' : 'var(--primary-color)';

            return `
                <tr>
                    <td><strong>${student.name}</strong></td>
                    <td><span class="status-badge status-scheduled">${student.carType}</span></td>
                    <td>${student.totalHours} 小时</td>
                    <td>${student.usedHours} 小时</td>
                    <td><strong style="color: ${remainingHours < 10 ? '#e74c3c' : '#27ae60'}">${remainingHours} 小时</strong></td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div class="progress-bar" style="flex: 1; min-width: 100px;">
                                <div class="progress-bar-fill" style="width: ${progress}%; background: ${progressColor};"></div>
                            </div>
                            <span style="font-size: 12px; color: var(--text-secondary); min-width: 40px;">${progress.toFixed(0)}%</span>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }
};
