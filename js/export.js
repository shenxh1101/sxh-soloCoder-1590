const ExportModule = {
    init() {
        this.bindEvents();
    },

    bindEvents() {
        document.getElementById('btnExportStudents').addEventListener('click', () => this.exportStudents());
        document.getElementById('btnExportHours').addEventListener('click', () => this.exportHours());
        document.getElementById('btnExportBookings').addEventListener('click', () => this.exportBookings());
        document.getElementById('btnExportExams').addEventListener('click', () => this.exportExams());
    },

    toCSV(data, headers) {
        const csvRows = [];
        
        csvRows.push(headers.join(','));

        data.forEach(row => {
            const values = row.map(cell => {
                if (typeof cell === 'string' && (cell.includes(',') || cell.includes('"') || cell.includes('\n'))) {
                    return '"' + cell.replace(/"/g, '""') + '"';
                }
                return cell;
            });
            csvRows.push(values.join(','));
        });

        return '\ufeff' + csvRows.join('\n');
    },

    downloadCSV(csvContent, filename) {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    exportStudents() {
        const students = Storage.getAllStudents();

        if (students.length === 0) {
            App.showToast('暂无学员数据可导出', 'warning');
            return;
        }

        const headers = ['序号', '姓名', '身份证号', '手机号', '报名车型', '报名日期', '总课时', '已用课时', '剩余课时'];
        const data = students.map((s, index) => [
            index + 1,
            s.name,
            s.idCard,
            s.phone,
            s.carType,
            s.enrollDate,
            s.totalHours,
            s.usedHours,
            s.totalHours - s.usedHours
        ]);

        const csv = this.toCSV(data, headers);
        const date = new Date().toISOString().split('T')[0];
        this.downloadCSV(csv, `学员信息表_${date}.csv`);
        App.showToast('学员信息表导出成功', 'success');
    },

    exportHours() {
        const students = Storage.getAllStudents();

        if (students.length === 0) {
            App.showToast('暂无学员数据可导出', 'warning');
            return;
        }

        const headers = ['序号', '姓名', '报名车型', '报名日期', '总课时', '已用课时', '剩余课时', '完成进度'];
        const data = students.map((s, index) => {
            const progress = s.totalHours > 0 ? ((s.usedHours / s.totalHours) * 100).toFixed(1) + '%' : '0%';
            return [
                index + 1,
                s.name,
                s.carType,
                s.enrollDate,
                s.totalHours,
                s.usedHours,
                s.totalHours - s.usedHours,
                progress
            ];
        });

        const csv = this.toCSV(data, headers);
        const date = new Date().toISOString().split('T')[0];
        this.downloadCSV(csv, `课时统计表_${date}.csv`);
        App.showToast('课时统计表导出成功', 'success');
    },

    exportBookings() {
        let bookings = Storage.getAllBookings();

        if (bookings.length === 0) {
            App.showToast('暂无约车记录可导出', 'warning');
            return;
        }

        bookings.sort((a, b) => new Date(b.date) - new Date(a.date));

        const headers = ['序号', '学员姓名', '教练姓名', '日期', '时间段', '状态', '创建时间'];
        const data = bookings.map((b, index) => {
            const student = Storage.getStudentById(b.studentId);
            const coach = Storage.getCoachById(b.coachId);
            const studentName = student ? student.name : '未知';
            const coachName = coach ? coach.name : '未知';
            const statusText = {
                pending: '待完成',
                completed: '已完成',
                cancelled: '已取消'
            }[b.status];
            const createTime = new Date(b.createTime).toLocaleString('zh-CN');
            return [
                index + 1,
                studentName,
                coachName,
                b.date,
                b.timeSlot,
                statusText,
                createTime
            ];
        });

        const csv = this.toCSV(data, headers);
        const date = new Date().toISOString().split('T')[0];
        this.downloadCSV(csv, `约车记录表_${date}.csv`);
        App.showToast('约车记录表导出成功', 'success');
    },

    exportExams() {
        let exams = Storage.getAllExams();

        if (exams.length === 0) {
            App.showToast('暂无考试记录可导出', 'warning');
            return;
        }

        exams.sort((a, b) => new Date(b.examDate) - new Date(a.examDate));

        const headers = ['序号', '学员姓名', '考试科目', '考试日期', '状态', '成绩备注'];
        const data = exams.map((e, index) => {
            const student = Storage.getStudentById(e.studentId);
            const studentName = student ? student.name : '未知';
            const subjectText = e.subject === 'subject2' ? '科目二' : '科目三';
            const statusText = {
                scheduled: '已预约',
                passed: '已通过',
                failed: '未通过'
            }[e.status];
            return [
                index + 1,
                studentName,
                subjectText,
                e.examDate,
                statusText,
                e.result || ''
            ];
        });

        const csv = this.toCSV(data, headers);
        const date = new Date().toISOString().split('T')[0];
        this.downloadCSV(csv, `考试成绩表_${date}.csv`);
        App.showToast('考试成绩表导出成功', 'success');
    }
};
