const RatingModule = {
    currentRating: 0,

    init() {
        this.bindEvents();
        this.refreshBookingSelect();
        this.renderRatingList();
    },

    bindEvents() {
        document.getElementById('ratingForm').addEventListener('submit', (e) => this.handleSubmit(e));

        const stars = document.querySelectorAll('#starRating .star');
        stars.forEach(star => {
            star.addEventListener('click', () => this.handleStarClick(star));
            star.addEventListener('mouseenter', () => this.handleStarHover(star));
        });

        document.getElementById('starRating').addEventListener('mouseleave', () => this.handleStarLeave());
    },

    handleStarClick(starEl) {
        const value = parseInt(starEl.dataset.value);
        this.currentRating = value;
        document.getElementById('ratingStars').value = value;
        this.updateStars(value);
    },

    handleStarHover(starEl) {
        const value = parseInt(starEl.dataset.value);
        this.updateStars(value, true);
    },

    handleStarLeave() {
        this.updateStars(this.currentRating);
    },

    updateStars(value, isHover = false) {
        const stars = document.querySelectorAll('#starRating .star');
        stars.forEach((star, index) => {
            if (index < value) {
                star.classList.add('active');
                star.textContent = '★';
            } else {
                star.classList.remove('active');
                star.textContent = '☆';
            }
        });
    },

    refreshBookingSelect() {
        const select = document.getElementById('ratingBooking');
        const bookings = Storage.getAllBookings().filter(b => b.status === 'completed');

        const ratedBookingIds = Storage.getAllRatings().map(r => r.bookingId);
        const unratedBookings = bookings.filter(b => !ratedBookingIds.includes(b.id));

        unratedBookings.sort((a, b) => {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            return dateB - dateA;
        });

        select.innerHTML = '<option value="">请选择约车记录</option>' +
            unratedBookings.map(b => {
                const student = Storage.getStudentById(b.studentId);
                const coach = Storage.getCoachById(b.coachId);
                const studentName = student ? student.name : '未知';
                const coachName = coach ? coach.name : '未知';
                return `<option value="${b.id}">${studentName} - ${coachName} (${b.date} ${b.timeSlot})</option>`;
            }).join('');
    },

    handleSubmit(e) {
        e.preventDefault();

        const bookingId = document.getElementById('ratingBooking').value;
        const stars = this.currentRating;
        const comment = document.getElementById('ratingComment').value.trim();

        if (!bookingId) {
            App.showToast('请选择约车记录', 'error');
            return;
        }

        if (stars === 0) {
            App.showToast('请选择评分星级', 'error');
            return;
        }

        Storage.addRating({
            bookingId,
            stars,
            comment
        });

        App.showToast('评分提交成功', 'success');
        document.getElementById('ratingForm').reset();
        this.currentRating = 0;
        this.updateStars(0);
        this.refreshBookingSelect();
        this.renderRatingList();
        BookingModule.renderBookingList();
        StatisticsModule.refresh();
    },

    renderRatingList() {
        const container = document.getElementById('ratingList');
        let ratings = Storage.getAllRatings();

        ratings.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));

        if (ratings.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">⭐</div>
                    <div class="empty-state-text">暂无评分记录</div>
                </div>
            `;
            return;
        }

        container.innerHTML = ratings.map(rating => {
            const booking = Storage.getBookingById(rating.bookingId);
            const student = booking ? Storage.getStudentById(booking.studentId) : null;
            const coach = booking ? Storage.getCoachById(booking.coachId) : null;
            const studentName = student ? student.name : '未知学员';
            const coachName = coach ? coach.name : '未知教练';

            const date = new Date(rating.createTime);
            const dateStr = date.toLocaleDateString('zh-CN');

            return `
                <div class="rating-item">
                    <div class="rating-item-header">
                        <span class="rating-item-title">${studentName} - ${coachName}</span>
                        <span class="rating-stars">${'★'.repeat(rating.stars)}${'☆'.repeat(5 - rating.stars)}</span>
                    </div>
                    ${rating.comment ? `<div class="rating-item-comment">${rating.comment}</div>` : ''}
                    <div class="rating-item-date">${dateStr}</div>
                </div>
            `;
        }).join('');
    },

    refresh() {
        this.refreshBookingSelect();
        this.renderRatingList();
    }
};
