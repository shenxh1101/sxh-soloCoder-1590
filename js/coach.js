const CoachModule = {
    currentCoachId: null,

    init() {
        this.bindEvents();
        this.renderCoaches();
    },

    bindEvents() {
        document.getElementById('btnAddRestDay').addEventListener('click', () => this.addRestDay());
        document.getElementById('btnCloseRestDay').addEventListener('click', () => this.closeRestDayManager());
    },

    renderCoaches() {
        const container = document.getElementById('coachesGrid');
        const coaches = Storage.getAllCoaches();

        container.innerHTML = coaches.map(coach => {
            const restDays = Storage.getRestDaysByCoach(coach.id);
            const bookings = Storage.getBookingsByCoach(coach.id);
            const pendingBookings = bookings.filter(b => b.status === 'pending').length;
            const completedBookings = bookings.filter(b => b.status === 'completed').length;

            return `
                <div class="coach-card" onclick="CoachModule.openRestDayManager('${coach.id}')">
                    <div class="coach-avatar">${coach.avatar}</div>
                    <div class="coach-name">${coach.name}</div>
                    <div class="coach-car-type">教授车型：${coach.carType}</div>
                    <div class="coach-stats">
                        <div class="coach-stat">
                            <div class="coach-stat-value">${pendingBookings}</div>
                            <div class="coach-stat-label">待完成</div>
                        </div>
                        <div class="coach-stat">
                            <div class="coach-stat-value">${completedBookings}</div>
                            <div class="coach-stat-label">已完成</div>
                        </div>
                        <div class="coach-stat">
                            <div class="coach-stat-value">${restDays.length}</div>
                            <div class="coach-stat-label">休息日</div>
                        </div>
                    </div>
                    <div class="coach-rest-days">点击设置休息日</div>
                    <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); CoachModule.openRestDayManager('${coach.id}')">
                        设置休息日
                    </button>
                </div>
            `;
        }).join('');
    },

    openRestDayManager(coachId) {
        this.currentCoachId = coachId;
        const coach = Storage.getCoachById(coachId);
        if (!coach) return;

        document.getElementById('restDayCoachName').textContent = `${coach.name} - 休息日设置`;
        document.getElementById('coachesGrid').style.display = 'none';
        document.getElementById('restDayManager').style.display = 'block';

        const today = new Date().toISOString().split('T')[0];
        document.getElementById('restDayDate').value = '';
        document.getElementById('restDayDate').min = today;

        this.renderRestDayList();
    },

    closeRestDayManager() {
        this.currentCoachId = null;
        document.getElementById('coachesGrid').style.display = '';
        document.getElementById('restDayManager').style.display = 'none';
        this.renderCoaches();
        BookingModule.updateTimeSlotStatus();
    },

    renderRestDayList() {
        const container = document.getElementById('restDayList');
        const restDays = Storage.getRestDaysByCoach(this.currentCoachId);

        restDays.sort((a, b) => new Date(a.date) - new Date(b.date));

        if (restDays.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="padding: 20px;">
                    <div class="empty-state-icon">📅</div>
                    <div class="empty-state-text">暂无休息日设置</div>
                </div>
            `;
            return;
        }

        container.innerHTML = restDays.map(day => {
            const date = new Date(day.date);
            const weekDay = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()];
            return `
                <span class="rest-day-tag">
                    ${day.date} (${weekDay})
                    <span class="remove-btn" onclick="CoachModule.removeRestDay('${day.id}')">&times;</span>
                </span>
            `;
        }).join('');
    },

    addRestDay() {
        const dateInput = document.getElementById('restDayDate');
        const date = dateInput.value;

        if (!date) {
            App.showToast('请选择日期', 'error');
            return;
        }

        const result = Storage.addRestDay({
            coachId: this.currentCoachId,
            date
        });

        if (result) {
            App.showToast('休息日添加成功', 'success');
            dateInput.value = '';
            this.renderRestDayList();
            this.renderCoaches();
            BookingModule.updateTimeSlotStatus();
        } else {
            App.showToast('该日期已设置为休息日', 'warning');
        }
    },

    removeRestDay(id) {
        if (!confirm('确定要移除该休息日吗？')) return;

        Storage.deleteRestDay(id);
        App.showToast('休息日已移除', 'success');
        this.renderRestDayList();
        this.renderCoaches();
        BookingModule.updateTimeSlotStatus();
    },

    refresh() {
        this.renderCoaches();
    }
};
