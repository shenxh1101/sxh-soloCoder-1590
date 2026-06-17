const App = {
    currentTab: 'students',
    toastTimer: null,

    init() {
        Storage.init();
        Storage.getAllStudents().forEach(s => Storage.updateStudentUsedHours(s.id));
        this.updateCurrentDate();
        this.initTabs();

        StudentModule.init();
        BookingModule.init();
        RatingModule.init();
        StatisticsModule.init();
        CoachModule.init();
        ExamModule.init();
        ExportModule.init();
    },

    updateCurrentDate() {
        const now = new Date();
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        };
        document.getElementById('currentDate').textContent = now.toLocaleDateString('zh-CN', options);
    },

    initTabs() {
        const tabs = document.querySelectorAll('.nav-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                this.switchTab(tabName);
            });
        });
    },

    switchTab(tabName) {
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `tab-${tabName}`);
        });

        this.currentTab = tabName;

        switch (tabName) {
            case 'students':
                StudentModule.refresh();
                break;
            case 'booking':
                BookingModule.refresh();
                break;
            case 'rating':
                RatingModule.refresh();
                break;
            case 'statistics':
                StatisticsModule.refresh();
                break;
            case 'coaches':
                CoachModule.refresh();
                break;
            case 'exams':
                ExamModule.refresh();
                break;
        }
    },

    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;

        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        if (this.toastTimer) {
            clearTimeout(this.toastTimer);
        }

        this.toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
