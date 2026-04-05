// Existing data migration from schedules.json (Streamlit legacy)
const legacyData = [
    {
        "id": "20260322192321116046",
        "date": "2026-03-22",
        "title": "1",
        "description": "2123",
        "category": "Work",
        "created_at": "2026-03-22T19:23:21.116066"
    },
    {
        "id": "20260322192330818310",
        "date": "2026-03-22",
        "title": "123",
        "description": "43",
        "category": "Normal",
        "created_at": "2026-03-22T19:23:30.818326"
    },
    {
        "id": "20260322193150376833",
        "date": "2026-03-22",
        "title": "^^",
        "description": "*&QWe",
        "category": "Normal",
        "created_at": "2026-03-22T19:31:50.376859"
    },
    {
        "id": "20260322193203715141",
        "date": "2026-03-06",
        "title": "__...",
        "description": "__...",
        "category": "Normal",
        "created_at": "2026-03-22T19:32:03.715167"
    }
];

// State management
let schedules = JSON.parse(localStorage.getItem('schedules'));
if (!schedules || schedules.length === 0) {
    schedules = legacyData;
    localStorage.setItem('schedules', JSON.stringify(schedules));
}
let currentView = 'daily'; // daily, weekly, monthly
let selectedDate = new Date().toISOString().split('T')[0];

// DOM Elements
const scheduleList = document.getElementById('schedule-list');
const viewTitle = document.getElementById('view-title');
const datePicker = document.getElementById('date-picker');
const addBtn = document.getElementById('add-btn');
const modal = document.getElementById('modal-overlay');
const closeModal = document.getElementById('close-modal');
const scheduleForm = document.getElementById('schedule-form');
const navItems = document.querySelectorAll('.nav-item');

// Initialize
function init() {
    datePicker.value = selectedDate;
    renderSchedules();
    setupEventListeners();
}

// Event Listeners
function setupEventListeners() {
    // Nav View Switching
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            currentView = item.dataset.view;
            updateUI();
        });
    });

    // Date Picker Change
    datePicker.addEventListener('change', (e) => {
        selectedDate = e.target.value;
        updateUI();
    });

    // Modal Control
    addBtn.addEventListener('click', () => modal.classList.remove('hidden'));
    closeModal.addEventListener('click', () => modal.classList.add('hidden'));
    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });

    // Form Submission
    scheduleForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('title').value;
        const category = document.getElementById('cat-select').value;
        const description = document.getElementById('description').value;

        addSchedule(title, category, description);
        scheduleForm.reset();
        modal.classList.add('hidden');
    });
}

// Logic Functions
function addSchedule(title, category, description) {
    const newSchedule = {
        id: Date.now().toString(),
        date: selectedDate,
        title,
        category,
        description,
        createdAt: new Date().toISOString()
    };
    schedules.push(newSchedule);
    saveData();
    renderSchedules();
}

function deleteSchedule(id) {
    schedules = schedules.filter(s => s.id !== id);
    saveData();
    renderSchedules();
}

function saveData() {
    localStorage.setItem('schedules', JSON.stringify(schedules));
}

function updateUI() {
    const titles = {
        daily: `📍 Daily Schedule`,
        weekly: `🗓️ Weekly Overview`,
        monthly: `📅 Monthly View`
    };
    viewTitle.textContent = titles[currentView];
    renderSchedules();
}

function renderSchedules() {
    scheduleList.innerHTML = '';
    
    const filtered = filterSchedules();

    if (filtered.length === 0) {
        scheduleList.innerHTML = `
            <div class="empty-state">
                <i data-lucide="clipboard-list" size="48"></i>
                <p>이 날짜에 등록된 일정이 없습니다.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement('div');
        card.className = 'schedule-card';
        card.innerHTML = `
            <div class="card-header">
                <span class="category-tag ${item.category.toLowerCase()}">${item.category}</span>
                <span style="font-size: 0.75rem; color: #94a3b8;">${item.date}</span>
            </div>
            <h3 class="card-title">${item.title}</h3>
            <p class="card-desc">${item.description || '상세 내용 없음'}</p>
            <div class="actions">
                <button class="delete-btn" onclick="deleteSchedule('${item.id}')">
                    <i data-lucide="trash-2" size="14"></i>
                    <span>삭제</span>
                </button>
            </div>
        `;
        scheduleList.appendChild(card);
    });
    
    lucide.createIcons();
}

function filterSchedules() {
    const sel = new Date(selectedDate);
    
    return schedules.filter(s => {
        const itemDate = new Date(s.date);
        
        if (currentView === 'daily') {
            return s.date === selectedDate;
        } 
        
        if (currentView === 'weekly') {
            // Calculate start and end of week (Sunday to Saturday)
            const day = sel.getDay(); // 0 is Sunday
            const diff = sel.getDate() - day;
            const startOfWeek = new Date(sel.setDate(diff)).setHours(0,0,0,0);
            const endOfWeek = new Date(sel.setDate(diff + 6)).setHours(23,59,59,999);
            
            const itemTime = itemDate.getTime();
            return itemTime >= startOfWeek && itemTime <= endOfWeek;
        }
        
        if (currentView === 'monthly') {
            return itemDate.getMonth() === sel.getMonth() && 
                   itemDate.getFullYear() === sel.getFullYear();
        }
        
        return false;
    }).sort((a, b) => a.date.localeCompare(b.date));
}

// Start the app
init();
