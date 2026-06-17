const ExamModule = {
    currentEditId: null,

    init() {
        this.bindEvents();
        this.renderExamTable();
        this.refreshStudentSelect();
    },

    bindEvents() {
        document.getElementById('btnAddExam').addEventListener('click', () => this.openAddModal());
        document.getElementById('closeExamModal').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelExamModal').addEventListener('click', () => this.closeModal());
        document.getElementById('examForm').addEventListener('submit', (e) => this.handleSubmit(e));
        document.getElementById('examSubjectFilter').addEventListener('change', () => this.renderExamTable());
        document.getElementById('examStatusFilter').addEventListener('change', () => this.renderExamTable());

        document.getElementById('examModal').addEventListener('click', (e) => {
            if (e.target.id === 'examModal') {
                this.closeModal();
            }
        });
    },

    openAddModal() {
        this.currentEditId = null;
        document.getElementById('examModalTitle').textContent = '新增考试预约';
        document.getElementById('examForm').reset();
        document.getElementById('examStatus').value = 'scheduled';

        const today = new Date();
        today.setDate(today.getDate() + 7);
        const nextWeek = today.toISOString().split('T')[0];
        document.getElementById('examDate').value = nextWeek;

        document.getElementById('examModal').classList.add('active');
    },

    openEditModal(id) {
        let exam = null;
        if (Storage.getExamById) {
            exam = Storage.getExamById(id);
        }
        if (!exam) {
            const exams = Storage.getAllExams();
            exam = exams.find(e => e.id === id);
        }
        if (!exam) return;

        this.currentEditId = id;
        document.getElementById('examModalTitle').textContent = '编辑考试信息';
        document.getElementById('examId').value = exam.id;
        document.getElementById('examStudent').value = exam.studentId;
        document.getElementById('examSubject').value = exam.subject;
        document.getElementById('examDate').value = exam.examDate;
        document.getElementById('examStatus').value = exam.status;
        document.getElementById('examResult').value = exam.result || '';
        document.getElementById('examModal').classList.add('active');
    },

    closeModal() {
        document.getElementById('examModal').classList.remove('active');
        this.currentEditId = null;
    },

    handleSubmit(e) {
        e.preventDefault();

        const studentId = document.getElementById('examStudent').value;
        const subject = document.getElementById('examSubject').value;
        const examDate = document.getElementById('examDate').value;
        const status = document.getElementById('examStatus').value;
        const result = document.getElementById('examResult').value.trim();

        if (!studentId) {
            App.showToast('请选择学员', 'error');
            return;
        }

        if (!examDate) {
            App.showToast('请选择考试日期', 'error');
            return;
        }

        const examData = {
            studentId,
            subject,
            examDate,
            status,
            result
        };

        if (this.currentEditId) {
            Storage.updateExam(this.currentEditId, examData);
            App.showToast('考试信息更新成功', 'success');
        } else {
            Storage.addExam(examData);
            App.showToast('考试预约成功', 'success');
        }

        this.closeModal();
        this.renderExamTable();
    },

    renderExamTable() {
        const tbody = document.getElementById('examTableBody');
        let exams = Storage.getAllExams();

        const subjectFilter = document.getElementById('examSubjectFilter').value;
        const statusFilter = document.getElementById('examStatusFilter').value;

        if (subjectFilter !== 'all') {
            exams = exams.filter(e => e.subject === subjectFilter);
        }
        if (statusFilter !== 'all') {
            exams = exams.filter(e => e.status === statusFilter);
        }

        exams.sort((a, b) => new Date(b.examDate) - new Date(a.examDate));

        if (exams.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6">
                        <div class="empty-state">
                            <div class="empty-state-icon">📝</div>
                            <div class="empty-state-text">暂无考试记录</div>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = exams.map(exam => {
            const student = Storage.getStudentById(exam.studentId);
            const studentName = student ? student.name : '未知学员';
            const subjectText = exam.subject === 'subject2' ? '科目二' : '科目三';
            const statusText = {
                scheduled: '已预约',
                passed: '已通过',
                failed: '未通过'
            }[exam.status];

            return `
                <tr>
                    <td><strong>${studentName}</strong></td>
                    <td>${subjectText}</td>
                    <td>${exam.examDate}</td>
                    <td><span class="status-badge status-${exam.status}">${statusText}</span></td>
                    <td>${exam.result || '-'}</td>
                    <td>
                        <div class="table-actions">
                            <button class="btn btn-sm btn-secondary" onclick="ExamModule.openEditModal('${exam.id}')">编辑</button>
                            <button class="btn btn-sm btn-danger" onclick="ExamModule.deleteExam('${exam.id}')">删除</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },

    refreshStudentSelect() {
        const students = Storage.getAllStudents();
        const select = document.getElementById('examStudent');
        select.innerHTML = '<option value="">请选择学员</option>' +
            students.map(s => `<option value="${s.id}">${s.name} (${s.carType})</option>`).join('');
    },

    deleteExam(id) {
        if (!confirm('确定要删除该考试记录吗？')) return;

        Storage.deleteExam(id);
        App.showToast('考试记录已删除', 'success');
        this.renderExamTable();
    },

    refresh() {
        this.renderExamTable();
        this.refreshStudentSelect();
    }
};
