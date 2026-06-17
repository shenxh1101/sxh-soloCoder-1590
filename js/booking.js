const BookingModule = {
    selectedTimeSlot: null,
    currentCoachId: null,
    currentDate: null,

    init() {
        this.bindEvents();
        this.renderCoachSelect();
        this.renderTimeSlots();
        this.renderBookingList();
        this.setDefaultDate();
    },

    bindEvents() {
        document.getElementById('bookingForm').addEventListener('submit', (e) => this.handleBookingSubmit(e));
        document.getElementById('bookingCoach').addEventListener('change', (e) => this.handleCoachChange(e));
        document.getElementById('bookingDate').addEventListener('change', (e) => this.handleDateChange(e));
        document.getElementById('bookingStatusFilter').addEventListener('change', () => this.renderBookingList());
    },

    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('bookingDate').value = today;
        this.currentDate = today;
    },

    renderCoachSelect() {
        const coaches = Storage.getAllCoaches();
        const select = document.getElementById('bookingCoach');
        select.innerHTML = '<option value="">请选择教练</option>' +
            coaches.map(c => `<option value="${c.id}">${c.name} (${c.carType})</option>`).join('');
    },

    renderTimeSlots() {
        const container = document.getElementById('timeSlots');
        container.innerHTML = Storage.TIME_SLOTS.map(slot => `
            <div class="time-slot" data-slot="${slot}">${slot}</div>
        `).join('');

        container.querySelectorAll('.time-slot').forEach(el => {
            el.addEventListener('click', () => this.handleTimeSlotClick(el));
        });

        this.updateTimeSlotStatus();
    },

    handleCoachChange(e) {
        this.currentCoachId = e.target.value;
        this.selectedTimeSlot = null;
        this.updateTimeSlotStatus();
        this.checkConflictWarning();
    },

    handleDateChange(e) {
        this.currentDate = e.target.value;
        this.selectedTimeSlot = null;
        this.updateTimeSlotStatus();
        this.checkConflictWarning();
    },

    handleTimeSlotClick(el) {
        if (el.classList.contains('booked') || el.classList.contains('rest-day')) {
            return;
        }

        document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));

        if (this.selectedTimeSlot === el.dataset.slot) {
            this.selectedTimeSlot = null;
        } else {
            el.classList.add('selected');
            this.selectedTimeSlot = el.dataset.slot;
        }

        this.checkConflictWarning();
    },

    updateTimeSlotStatus() {
        const slots = document.querySelectorAll('.time-slot');
        const coachId = this.currentCoachId;
        const date = this.currentDate;

        slots.forEach(slot => {
            const time = slot.dataset.slot;
            slot.classList.remove('booked', 'rest-day', 'selected');

            if (!coachId || !date) {
                return;
            }

            if (Storage.isRestDay(coachId, date)) {
                slot.classList.add('rest-day');
                return;
            }

            if (Storage.checkTimeConflict(coachId, date, time)) {
                slot.classList.add('booked');
            }
        });
    },

    checkConflictWarning() {
        const warning = document.getElementById('conflictWarning');
        const coachId = this.currentCoachId;
        const date = this.currentDate;
        const timeSlot = this.selectedTimeSlot;

        if (!coachId || !date || !timeSlot) {
            warning.style.display = 'none';
            return;
        }

        const isRestDay = Storage.isRestDay(coachId, date);
        const hasConflict = Storage.checkTimeConflict(coachId, date, timeSlot);

        if (isRestDay) {
            warning.style.display = 'block';
            warning.textContent = '⚠️ 该日期为教练休息日';
        } else if (hasConflict) {
            warning.style.display = 'block';
            warning.textContent = '⚠️ 该时间段教练已有安排';
        } else {
            warning.style.display = 'none';
        }
    },

    handleBookingSubmit(e) {
        e.preventDefault();

        const studentId = document.getElementById('bookingStudent').value;
        const coachId = document.getElementById('bookingCoach').value;
        const date = document.getElementById('bookingDate').value;
        const timeSlot = this.selectedTimeSlot;

        if (!studentId) {
            App.showToast('请选择学员', 'error');
            return;
        }

        if (!coachId) {
            App.showToast('请选择教练', 'error');
            return;
        }

        if (!date) {
            App.showToast('请选择日期', 'error');
            return;
        }

        if (!timeSlot) {
            App.showToast('请选择时间段', 'error');
            return;
        }

        if (Storage.isRestDay(coachId, date)) {
            App.showToast('该日期为教练休息日，无法预约', 'error');
            return;
        }

        if (Storage.checkTimeConflict(coachId, date, timeSlot)) {
            App.showToast('该时间段已被预约，请选择其他时间', 'error');
            return;
        }

        const student = Storage.getStudentById(studentId);
        if (student && student.usedHours >= student.totalHours) {
            App.showToast('学员课时已用完，请先续费', 'warning');
            return;
        }

        Storage.addBooking({
            studentId,
            coachId,
            date,
            timeSlot
        });

        App.showToast('预约成功', 'success');
        document.getElementById('bookingForm').reset();
        this.setDefaultDate();
        this.selectedTimeSlot = null;
        this.currentCoachId = null;
        this.renderTimeSlots();
        this.renderBookingList();
        StudentModule.renderStudentTable();
        StatisticsModule.refresh();
    },

    renderBookingList() {
        const container = document.getElementById('bookingList');
        const statusFilter = document.getElementById('bookingStatusFilter').value;
        let bookings = Storage.getAllBookings();

        if (statusFilter !== 'all') {
            bookings = bookings.filter(b => b.status === statusFilter);
        }

        bookings.sort((a, b) => {
            const dateA = new Date(a.date + ' ' + a.timeSlot.split('-')[0]);
            const dateB = new Date(b.date + ' ' + b.timeSlot.split('-')[0]);
            return dateB - dateA;
        });

        if (bookings.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📅</div>
                    <div class="empty-state-text">暂无约车记录</div>
                </div>
            `;
            return;
        }

        container.innerHTML = bookings.map(booking => {
            const student = Storage.getStudentById(booking.studentId);
            const coach = Storage.getCoachById(booking.coachId);
            const studentName = student ? student.name : '未知学员';
            const coachName = coach ? coach.name : '未知教练';
            const statusText = {
                pending: '待完成',
                completed: '已完成',
                cancelled: '已取消'
            }[booking.status];

            const rating = Storage.getRatingByBookingId(booking.id);

            let actions = '';
            if (booking.status === 'pending') {
                actions = `
                    <div class="booking-item-actions">
                        <button class="btn btn-sm btn-success" onclick="BookingModule.completeBooking('${booking.id}')">完成</button>
                        <button class="btn btn-sm btn-danger" onclick="BookingModule.cancelBooking('${booking.id}')">取消</button>
                    </div>
                `;
            } else if (booking.status === 'completed' && !rating) {
                actions = `
                    <div class="booking-item-actions">
                        <button class="btn btn-sm btn-primary" onclick="App.switchTab('rating')">去评分</button>
                    </div>
                `;
            }

            return `
                <div class="booking-item">
                    <div class="booking-item-header">
                        <span class="booking-item-title">${studentName} - ${coachName}</span>
                        <span class="status-badge status-${booking.status}">${statusText}</span>
                    </div>
                    <div class="booking-item-info">
                        <span>📅 ${booking.date}</span>
                        <span>⏰ ${booking.timeSlot}</span>
                    </div>
                    ${rating ? `<div class="rating-stars">${'★'.repeat(rating.stars)}${'☆'.repeat(5 - rating.stars)}</div>` : ''}
                    ${actions}
                </div>
            `;
        }).join('');
    },

    completeBooking(id) {
        if (!confirm('确认该练车已完成？')) return;

        Storage.updateBooking(id, { status: 'completed' });
        App.showToast('已标记为完成', 'success');
        this.renderBookingList();
        StudentModule.renderStudentTable();
        StatisticsModule.refresh();
        RatingModule.refreshBookingSelect();
    },

    cancelBooking(id) {
        if (!confirm('确定要取消该预约吗？')) return;

        Storage.updateBooking(id, { status: 'cancelled' });
        App.showToast('预约已取消', 'success');
        this.renderBookingList();
        this.updateTimeSlotStatus();
        StudentModule.renderStudentTable();
        StatisticsModule.refresh();
    },

    refreshStudentSelects() {
        this.renderBookingList();
    },

    refresh() {
        this.renderBookingList();
        this.updateTimeSlotStatus();
    }
};
