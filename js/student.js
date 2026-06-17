const StudentModule = {
    currentEditId: null,

    init() {
        this.bindEvents();
        this.renderStudentTable();
        this.renderStudentSelects();
    },

    bindEvents() {
        document.getElementById('btnAddStudent').addEventListener('click', () => this.openAddModal());
        
        document.getElementById('closeStudentModal').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelStudentModal').addEventListener('click', () => this.closeModal());

        document.getElementById('studentForm').addEventListener('submit', (e) => this.handleSubmit(e));

        document.getElementById('studentSearch').addEventListener('input', (e) => this.handleSearch(e));

        document.getElementById('studentModal').addEventListener('click', (e) => {
            if (e.target.id === 'studentModal') {
                this.closeModal();
            }
        });
    },

    openAddModal() {
        this.currentEditId = null;
        document.getElementById('studentModalTitle').textContent = '新增学员';
        document.getElementById('studentForm').reset();
        document.getElementById('studentTotalHours').value = 40;
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('studentEnrollDate').value = today;
        document.getElementById('studentModal').classList.add('active');
    },

    openEditModal(id) {
        const student = Storage.getStudentById(id);
        if (!student) return;

        this.currentEditId = id;
        document.getElementById('studentModalTitle').textContent = '编辑学员';
        document.getElementById('studentId').value = student.id;
        document.getElementById('studentName').value = student.name;
        document.getElementById('studentIdCard').value = student.idCard;
        document.getElementById('studentPhone').value = student.phone;
        document.getElementById('studentCarType').value = student.carType;
        document.getElementById('studentEnrollDate').value = student.enrollDate;
        document.getElementById('studentTotalHours').value = student.totalHours;
        document.getElementById('studentModal').classList.add('active');
    },

    closeModal() {
        document.getElementById('studentModal').classList.remove('active');
        this.currentEditId = null;
    },

    validateForm() {
        const name = document.getElementById('studentName').value.trim();
        const idCard = document.getElementById('studentIdCard').value.trim();
        const phone = document.getElementById('studentPhone').value.trim();

        if (!name) {
            App.showToast('请输入姓名', 'error');
            return false;
        }

        if (!/^\d{17}[\dXx]$/.test(idCard)) {
            App.showToast('请输入有效的18位身份证号', 'error');
            return false;
        }

        if (!/^1[3-9]\d{9}$/.test(phone)) {
            App.showToast('请输入有效的11位手机号', 'error');
            return false;
        }

        return true;
    },

    handleSubmit(e) {
        e.preventDefault();

        if (!this.validateForm()) {
            return;
        }

        const totalHours = parseInt(document.getElementById('studentTotalHours').value) || 40;

        if (this.currentEditId) {
            const currentStudent = Storage.getStudentById(this.currentEditId);
            if (currentStudent && totalHours < currentStudent.usedHours) {
                App.showToast(`总课时不能小于已用课时（${currentStudent.usedHours}小时）`, 'error');
                return;
            }
        }

        const studentData = {
            name: document.getElementById('studentName').value.trim(),
            idCard: document.getElementById('studentIdCard').value.trim(),
            phone: document.getElementById('studentPhone').value.trim(),
            carType: document.getElementById('studentCarType').value,
            enrollDate: document.getElementById('studentEnrollDate').value,
            totalHours: totalHours
        };

        if (this.currentEditId) {
            Storage.updateStudent(this.currentEditId, studentData);
            App.showToast('学员信息更新成功', 'success');
        } else {
            Storage.addStudent(studentData);
            App.showToast('学员报名成功', 'success');
        }

        this.closeModal();
        this.renderStudentTable();
        this.renderStudentSelects();
        StatisticsModule.refresh();
        BookingModule.refreshStudentSelects();
        RatingModule.refreshBookingSelect();
        ExamModule.refreshStudentSelect();
    },

    handleSearch(e) {
        const keyword = e.target.value.toLowerCase();
        this.renderStudentTable(keyword);
    },

    renderStudentTable(keyword = '') {
        const tbody = document.getElementById('studentTableBody');
        let students = Storage.getAllStudents();

        if (keyword) {
            students = students.filter(s =>
            s.name.toLowerCase().includes(keyword) ||
            s.idCard.includes(keyword) ||
            s.phone.includes(keyword)
            );
        }

        if (students.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8">
                        <div class="empty-state">
                            <div class="empty-state-icon">📭</div>
                            <div class="empty-state-text">暂无学员数据</div>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = students.map(student => {
            const remainingHours = student.totalHours - student.usedHours;
            return `
                <tr>
                    <td><strong>${student.name}</strong></td>
                    <td>${student.idCard}</td>
                    <td>${student.phone}</td>
                    <td><span class="status-badge status-scheduled">${student.carType}</span></td>
                    <td>${student.enrollDate}</td>
                    <td>${student.usedHours} 小时</td>
                    <td><strong style="color: ${remainingHours < 10 ? '#e74c3c' : '#27ae60'}">${remainingHours} 小时</strong></td>
                    <td>
                        <div class="table-actions">
                            <button class="btn btn-sm btn-secondary" onclick="StudentModule.openEditModal('${student.id}')">编辑</button>
                            <button class="btn btn-sm btn-danger" onclick="StudentModule.deleteStudent('${student.id}')">删除</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },

    renderStudentSelects() {
        const students = Storage.getAllStudents();
        const options = students.map(s => `<option value="${s.id}">${s.name} (${s.carType})</option>`).join('');

        const bookingSelect = document.getElementById('bookingStudent');
        if (bookingSelect) {
            bookingSelect.innerHTML = '<option value="">请选择学员</option>' + options;
        }

        const examSelect = document.getElementById('examStudent');
        if (examSelect) {
            examSelect.innerHTML = '<option value="">请选择学员</option>' + options;
        }
    },

    deleteStudent(id) {
        if (!confirm('确定要删除该学员吗？删除后相关数据也会保留，但学员信息将无法恢复。')) {
            return;
        }

        Storage.deleteStudent(id);
        App.showToast('学员已删除', 'success');
        this.renderStudentTable();
        this.renderStudentSelects();
        StatisticsModule.refresh();
        BookingModule.refreshStudentSelects();
        RatingModule.refreshBookingSelect();
        ExamModule.refreshStudentSelect();
    },

    refresh() {
        this.renderStudentTable();
        this.renderStudentSelects();
    }
};
