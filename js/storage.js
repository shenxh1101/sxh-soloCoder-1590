const Storage = {
    KEYS: {
        STUDENTS: 'driving_school_students',
        COACHES: 'driving_school_coaches',
        BOOKINGS: 'driving_school_bookings',
        RATINGS: 'driving_school_ratings',
        EXAMS: 'driving_school_exams',
        REST_DAYS: 'driving_school_rest_days',
        INITIALIZED: 'driving_school_initialized'
    },

    TIME_SLOTS: [
        '08:00-09:00',
        '09:00-10:00',
        '10:00-11:00',
        '11:00-12:00',
        '14:00-15:00',
        '15:00-16:00',
        '16:00-17:00',
        '17:00-18:00'
    ],

    get(key) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : null;
        } catch (e) {
            console.error('Storage get error:', e);
            return null;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            return false;
        }
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    },

    init() {
        if (this.get(this.KEYS.INITIALIZED)) {
            return;
        }

        const mockCoaches = [
            { id: 'coach-1', name: '张教练', carType: 'C1', avatar: '👨‍✈️' },
            { id: 'coach-2', name: '李教练', carType: 'C1', avatar: '👩‍✈️' },
            { id: 'coach-3', name: '王教练', carType: 'C2', avatar: '👨‍🏫' },
            { id: 'coach-4', name: '赵教练', carType: 'C1/C2', avatar: '👩‍🏫' },
            { id: 'coach-5', name: '刘教练', carType: 'C2', avatar: '👨‍💼' }
        ];
        this.set(this.KEYS.COACHES, mockCoaches);

        const today = new Date();
        const formatDate = (d) => {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        const mockStudents = [
            {
                id: 'stu-1',
                name: '张三',
                idCard: '110101199001011234',
                phone: '13800138001',
                carType: 'C1',
                enrollDate: formatDate(new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)),
                totalHours: 40,
                usedHours: 12
            },
            {
                id: 'stu-2',
                name: '李四',
                idCard: '110101199203055678',
                phone: '13800138002',
                carType: 'C2',
                enrollDate: formatDate(new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000)),
                totalHours: 40,
                usedHours: 8
            },
            {
                id: 'stu-3',
                name: '王五',
                idCard: '110101199512129012',
                phone: '13800138003',
                carType: 'C1',
                enrollDate: formatDate(new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000)),
                totalHours: 40,
                usedHours: 3
            }
        ];
        this.set(this.KEYS.STUDENTS, mockStudents);

        const mockBookings = [
            {
                id: 'bk-1',
                studentId: 'stu-1',
                coachId: 'coach-1',
                date: formatDate(new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000)),
                timeSlot: '08:00-09:00',
                status: 'completed',
                createTime: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'bk-2',
                studentId: 'stu-1',
                coachId: 'coach-1',
                date: formatDate(new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000)),
                timeSlot: '09:00-10:00',
                status: 'completed',
                createTime: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'bk-3',
                studentId: 'stu-2',
                coachId: 'coach-3',
                date: formatDate(new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000)),
                timeSlot: '14:00-15:00',
                status: 'pending',
                createTime: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'bk-4',
                studentId: 'stu-3',
                coachId: 'coach-2',
                date: formatDate(new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000)),
                timeSlot: '10:00-11:00',
                status: 'pending',
                createTime: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
        this.set(this.KEYS.BOOKINGS, mockBookings);

        const mockRatings = [
            {
                id: 'rt-1',
                bookingId: 'bk-1',
                stars: 5,
                comment: '学习态度认真，操作规范，进步很快。',
                createTime: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'rt-2',
                bookingId: 'bk-2',
                stars: 4,
                comment: '方向盘控制还需加强，整体表现不错。',
                createTime: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
        this.set(this.KEYS.RATINGS, mockRatings);

        const mockExams = [
            {
                id: 'ex-1',
                studentId: 'stu-1',
                subject: 'subject2',
                examDate: formatDate(new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)),
                status: 'scheduled',
                result: ''
            },
            {
                id: 'ex-2',
                studentId: 'stu-2',
                subject: 'subject2',
                examDate: formatDate(new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000)),
                status: 'passed',
                result: '90分，一次性通过'
            }
        ];
        this.set(this.KEYS.EXAMS, mockExams);

        const mockRestDays = [
            {
                id: 'rd-1',
                coachId: 'coach-1',
                date: formatDate(new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000))
            },
            {
                id: 'rd-2',
                coachId: 'coach-3',
                date: formatDate(new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000))
            }
        ];
        this.set(this.KEYS.REST_DAYS, mockRestDays);

        this.set(this.KEYS.INITIALIZED, true);
    },

    getAllStudents() {
        return this.get(this.KEYS.STUDENTS) || [];
    },

    getStudentById(id) {
        const students = this.getAllStudents();
        return students.find(s => s.id === id);
    },

    addStudent(student) {
        const students = this.getAllStudents();
        student.id = student.id || this.generateId();
        student.usedHours = student.usedHours || 0;
        student.totalHours = student.totalHours || 40;
        students.push(student);
        this.set(this.KEYS.STUDENTS, students);
        return student;
    },

    updateStudent(id, updates) {
        const students = this.getAllStudents();
        const index = students.findIndex(s => s.id === id);
        if (index !== -1) {
            students[index] = { ...students[index], ...updates };
            this.set(this.KEYS.STUDENTS, students);
            return students[index];
        }
        return null;
    },

    deleteStudent(id) {
        const students = this.getAllStudents();
        const filtered = students.filter(s => s.id !== id);
        this.set(this.KEYS.STUDENTS, filtered);
        return filtered.length < students.length;
    },

    updateStudentUsedHours(studentId) {
        const bookings = this.getBookingsByStudent(studentId);
        const activeBookings = bookings.filter(b => b.status === 'pending' || b.status === 'completed');
        const usedHours = activeBookings.length;
        this.updateStudent(studentId, { usedHours });
        return usedHours;
    },

    getAllCoaches() {
        return this.get(this.KEYS.COACHES) || [];
    },

    getCoachById(id) {
        const coaches = this.getAllCoaches();
        return coaches.find(c => c.id === id);
    },

    getAllBookings() {
        return this.get(this.KEYS.BOOKINGS) || [];
    },

    getBookingsByStudent(studentId) {
        const bookings = this.getAllBookings();
        return bookings.filter(b => b.studentId === studentId);
    },

    getBookingsByCoach(coachId) {
        const bookings = this.getAllBookings();
        return bookings.filter(b => b.coachId === coachId);
    },

    getBookingsByCoachAndDate(coachId, date) {
        const bookings = this.getBookingsByCoach(coachId);
        return bookings.filter(b => b.date === date && b.status !== 'cancelled');
    },

    getBookingById(id) {
        const bookings = this.getAllBookings();
        return bookings.find(b => b.id === id);
    },

    addBooking(booking) {
        const bookings = this.getAllBookings();
        booking.id = booking.id || this.generateId();
        booking.status = booking.status || 'pending';
        booking.createTime = booking.createTime || new Date().toISOString();
        bookings.push(booking);
        this.set(this.KEYS.BOOKINGS, bookings);
        this.updateStudentUsedHours(booking.studentId);
        return booking;
    },

    updateBooking(id, updates) {
        const bookings = this.getAllBookings();
        const index = bookings.findIndex(b => b.id === id);
        if (index !== -1) {
            bookings[index] = { ...bookings[index], ...updates };
            this.set(this.KEYS.BOOKINGS, bookings);
            if (updates.status) {
                this.updateStudentUsedHours(bookings[index].studentId);
            }
            return bookings[index];
        }
        return null;
    },

    deleteBooking(id) {
        const bookings = this.getAllBookings();
        const booking = bookings.find(b => b.id === id);
        const filtered = bookings.filter(b => b.id !== id);
        this.set(this.KEYS.BOOKINGS, filtered);
        if (booking) {
            this.updateStudentUsedHours(booking.studentId);
        }
        return filtered.length < bookings.length;
    },

    checkTimeConflict(coachId, date, timeSlot, excludeBookingId = null) {
        const bookings = this.getBookingsByCoachAndDate(coachId, date);
        const activeBookings = bookings.filter(b => b.id !== excludeBookingId);
        
        const [newStart, newEnd] = timeSlot.split('-');
        
        for (const booking of activeBookings) {
            const [existStart, existEnd] = booking.timeSlot.split('-');
            if (newStart < existEnd && newEnd > existStart) {
                return true;
            }
        }
        return false;
    },

    getAllRatings() {
        return this.get(this.KEYS.RATINGS) || [];
    },

    getRatingByBookingId(bookingId) {
        const ratings = this.getAllRatings();
        return ratings.find(r => r.bookingId === bookingId);
    },

    getRatingsByStudent(studentId) {
        const bookings = this.getBookingsByStudent(studentId);
        const bookingIds = bookings.map(b => b.id);
        const ratings = this.getAllRatings();
        return ratings.filter(r => bookingIds.includes(r.bookingId));
    },

    addRating(rating) {
        const ratings = this.getAllRatings();
        rating.id = rating.id || this.generateId();
        rating.createTime = rating.createTime || new Date().toISOString();
        ratings.push(rating);
        this.set(this.KEYS.RATINGS, ratings);
        return rating;
    },

    getAllExams() {
        return this.get(this.KEYS.EXAMS) || [];
    },

    getExamsByStudent(studentId) {
        const exams = this.getAllExams();
        return exams.filter(e => e.studentId === studentId);
    },

    addExam(exam) {
        const exams = this.getAllExams();
        exam.id = exam.id || this.generateId();
        exam.status = exam.status || 'scheduled';
        exams.push(exam);
        this.set(this.KEYS.EXAMS, exams);
        return exam;
    },

    updateExam(id, updates) {
        const exams = this.getAllExams();
        const index = exams.findIndex(e => e.id === id);
        if (index !== -1) {
            exams[index] = { ...exams[index], ...updates };
            this.set(this.KEYS.EXAMS, exams);
            return exams[index];
        }
        return null;
    },

    deleteExam(id) {
        const exams = this.getAllExams();
        const filtered = exams.filter(e => e.id !== id);
        this.set(this.KEYS.EXAMS, filtered);
        return filtered.length < exams.length;
    },

    getAllRestDays() {
        return this.get(this.KEYS.REST_DAYS) || [];
    },

    getRestDaysByCoach(coachId) {
        const restDays = this.getAllRestDays();
        return restDays.filter(r => r.coachId === coachId);
    },

    isRestDay(coachId, date) {
        const restDays = this.getRestDaysByCoach(coachId);
        return restDays.some(r => r.date === date);
    },

    addRestDay(restDay) {
        if (this.isRestDay(restDay.coachId, restDay.date)) {
            return null;
        }
        const restDays = this.getAllRestDays();
        restDay.id = restDay.id || this.generateId();
        restDays.push(restDay);
        this.set(this.KEYS.REST_DAYS, restDays);
        return restDay;
    },

    deleteRestDay(id) {
        const restDays = this.getAllRestDays();
        const filtered = restDays.filter(r => r.id !== id);
        this.set(this.KEYS.REST_DAYS, filtered);
        return filtered.length < restDays.length;
    },

    deleteRestDayByCoachAndDate(coachId, date) {
        const restDays = this.getAllRestDays();
        const filtered = restDays.filter(r => !(r.coachId === coachId && r.date === date));
        this.set(this.KEYS.REST_DAYS, filtered);
        return filtered.length < restDays.length;
    }
};
