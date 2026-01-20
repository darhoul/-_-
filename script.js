// متغيرات التطبيق
let userName = "";
let isDarkMode = false;
let notificationsEnabled = false;
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// تهيئة التطبيق عند التحميل
document.addEventListener('DOMContentLoaded', function() {
    loadUserData();
    loadTasks();
    setupEventListeners();
    
    // التحقق من حالة الإشعارات المحفوظة
    const savedNotificationsState = localStorage.getItem('notificationsEnabled');
    if (savedNotificationsState === 'true') {
        setNotificationsEnabled(true);
    }
    
    // التحقق من الوضع الليلي
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === 'true') {
        toggleDarkMode(true);
    }
});

// تحميل بيانات المستخدم من التخزين المحلي
function loadUserData() {
    const savedName = localStorage.getItem('userName');
    if (savedName) {
        userName = savedName;
        updateWelcomeMessage();
    }
}

// تحميل المهام من التخزين المحلي
function loadTasks() {
    const todoList = document.getElementById('todoList');
    todoList.innerHTML = '';
    
    if (tasks.length === 0) {
        todoList.innerHTML = '<p style="text-align: center; color: #666;">لا توجد مهام حالياً. أضف مهمة جديدة!</p>';
        return;
    }
    
    // فرز المهام حسب التاريخ
    tasks.sort((a, b) => new Date(a.datetime) - new Date(b.datetime));
    
    tasks.forEach((task, index) => {
        const taskElement = createTaskElement(task, index);
        todoList.appendChild(taskElement);
    });
}

// إنشاء عنصر مهمة
function createTaskElement(task, index) {
    const li = document.createElement('li');
    li.className = `todo-item ${task.completed ? 'completed' : ''}`;
    
    const taskText = document.createElement('div');
    taskText.className = 'todo-text';
    taskText.textContent = task.text;
    
    const taskTime = document.createElement('div');
    taskTime.className = 'todo-time';
    
    const taskDate = new Date(task.datetime);
    const now = new Date();
    
    // تحديد تنسيق الوقت المناسب
    if (taskDate.toDateString() === now.toDateString()) {
        taskTime.textContent = `اليوم ${taskDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    } else if (taskDate.getDate() === now.getDate() + 1) {
        taskTime.textContent = `غداً ${taskDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    } else {
        taskTime.textContent = taskDate.toLocaleDateString('ar-SA', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute:'2-digit'
        });
    }
    
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'todo-actions';
    
    const completeBtn = document.createElement('button');
    completeBtn.className = 'complete-btn';
    completeBtn.innerHTML = task.completed ? '<i class="fas fa-undo"></i>' : '<i class="fas fa-check"></i>';
    completeBtn.onclick = () => toggleTaskCompletion(index);
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.onclick = () => deleteTask(index);
    
    actionsDiv.appendChild(completeBtn);
    actionsDiv.appendChild(deleteBtn);
    
    li.appendChild(taskText);
    li.appendChild(taskTime);
    li.appendChild(actionsDiv);
    
    return li;
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
    // زر الترحيب
    document.getElementById('welcomeBtn').addEventListener('click', setUserName);
    document.getElementById('userNameInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') setUserName();
    });
    
    // زر الوضع الليلي
    document.getElementById('darkModeBtn').addEventListener('click', () => toggleDarkMode());
    
    // زر إضافة المهمة
    document.getElementById('addTodoBtn').addEventListener('click', addTask);
    document.getElementById('todoInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });
    
    // زر الإشعارات
    document.getElementById('enableNotifications').addEventListener('click', toggleNotifications);
    
    // تعيين التاريخ والوقت الحاليين كقيمة افتراضية
    const now = new Date();
    const formattedDateTime = now.toISOString().slice(0, 16);
    document.getElementById('todoDateTime').value = formattedDateTime;
    document.getElementById('todoDateTime').min = formattedDateTime;
}

// تعيين اسم المستخدم
function setUserName() {
    const nameInput = document.getElementById('userNameInput');
    const name = nameInput.value.trim();
    
    if (name) {
        userName = name;
        localStorage.setItem('userName', name);
        updateWelcomeMessage();
        nameInput.value = '';
        
        // إظهار رسالة ترحيبية
        showTemporaryMessage(`مرحباً ${userName}! 👋`, 'success');
    } else {
        showTemporaryMessage('الرجاء إدخال اسمك', 'error');
    }
}

// تحديث رسالة الترحيب
function updateWelcomeMessage() {
    const title = document.getElementById('title');
    const welcomeMessage = document.getElementById('welcomeMessage');
    
    if (userName) {
        title.textContent = `مرحباً ${userName}!`;
        welcomeMessage.textContent = `نتمنى لك يوماً منتجاً ومميزاً 🌟`;
    } else {
        title.textContent = 'مرحباً بك!';
        welcomeMessage.textContent = 'مرحباً بعودتك ✨';
    }
}

// تبديل الوضع الليلي
function toggleDarkMode(forceState) {
    if (forceState !== undefined) {
        isDarkMode = forceState;
    } else {
        isDarkMode = !isDarkMode;
    }
    
    document.body.classList.toggle('dark-mode', isDarkMode);
    localStorage.setItem('darkMode', isDarkMode);
    
    // تحديث نص الزر
    const darkModeBtn = document.getElementById('darkModeBtn');
    darkModeBtn.innerHTML = isDarkMode ? '☀️ الوضع النهاري' : '🌙 الوضع الليلي';
}

// إضافة مهمة جديدة
function addTask() {
    const taskInput = document.getElementById('todoInput');
    const datetimeInput = document.getElementById('todoDateTime');
    
    const taskText = taskInput.value.trim();
    const taskDateTime = datetimeInput.value;
    
    if (!taskText) {
        showTemporaryMessage('الرجاء إدخال نص المهمة', 'error');
        return;
    }
    
    if (!taskDateTime) {
        showTemporaryMessage('الرجاء اختيار وقت للمهمة', 'error');
        return;
    }
    
    const newTask = {
        text: taskText,
        datetime: taskDateTime,
        completed: false,
        id: Date.now()
    };
    
    tasks.push(newTask);
    saveTasks();
    loadTasks();
    
    // إعادة تعيين الحقول
    taskInput.value = '';
    const now = new Date();
    const formattedDateTime = now.toISOString().slice(0, 16);
    datetimeInput.value = formattedDateTime;
    
    // إظهار رسالة نجاح
    showTemporaryMessage('تم إضافة المهمة بنجاح!', 'success');
    
    // جدولة إشعار إذا كانت الإشعارات مفعلة
    if (notificationsEnabled) {
        scheduleNotification(newTask);
    }
}

// حفظ المهام في التخزين المحلي
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// تبديل حالة إكمال المهمة
function toggleTaskCompletion(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    loadTasks();
    
    const message = tasks[index].completed 
        ? 'تم إكمال المهمة! 🎉' 
        : 'تم إعادة فتح المهمة';
    showTemporaryMessage(message, 'success');
}

// حذف المهمة
function deleteTask(index) {
    if (confirm('هل أنت متأكد من حذف هذه المهمة؟')) {
        tasks.splice(index, 1);
        saveTasks();
        loadTasks();
        showTemporaryMessage('تم حذف المهمة', 'info');
    }
}

// تبديل حالة الإشعارات
function toggleNotifications() {
    const notificationBtn = document.getElementById('enableNotifications');
    
    // إذا كانت الإشعارات معطلة حالياً
    if (notificationBtn.classList.contains('disabled')) {
        return;
    }
    
    // تبديل حالة الإشعارات
    notificationsEnabled = !notificationsEnabled;
    
    // محاكاة عملية التحميل
    simulateNotificationLoading();
    
    // حفظ الحالة في التخزين المحلي
    localStorage.setItem('notificationsEnabled', notificationsEnabled);
}

// محاكاة عملية تحميل الإشعارات
function simulateNotificationLoading() {
    const notificationBtn = document.getElementById('enableNotifications');
    const progressContainer = document.getElementById('notificationProgress');
    const progressBar = document.getElementById('progressBar');
    
    // تعطيل الزر وإظهار حالة التحميل
    notificationBtn.classList.add('disabled');
    notificationBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>جاري المعالجة...</span>';
    
    // إظهار شريط التقدم
    progressContainer.style.display = 'block';
    progressBar.style.width = '0%';
    
    // محاكاة تقدم الشريط
    let progress = 0;
    const interval = setInterval(() => {
        progress += 5;
        progressBar.style.width = progress + '%';
        
        if (progress >= 100) {
            clearInterval(interval);
            completeNotificationLoading();
        }
    }, 40);
}

// إكمال تحميل الإشعارات
function completeNotificationLoading() {
    setNotificationsEnabled(notificationsEnabled);
    
    // إظهار رسالة التأكيد
    const confirmation = document.getElementById('confirmation');
    confirmation.style.display = 'block';
    
    // إخفاء رسالة التأكيد بعد 3 ثواني
    setTimeout(() => {
        confirmation.style.display = 'none';
    }, 3000);
    
    // إخفاء شريط التقدم
    setTimeout(() => {
        document.getElementById('notificationProgress').style.display = 'none';
    }, 500);
}

// تعيين حالة تفعيل/تعطيل الإشعارات
function setNotificationsEnabled(enabled) {
    notificationsEnabled = enabled;
    const notificationBtn = document.getElementById('enableNotifications');
    const statusElement = document.getElementById('notificationStatus');
    
    if (enabled) {
        // حالة التفعيل
        notificationBtn.classList.remove('disabled');
        notificationBtn.classList.add('active');
        notificationBtn.classList.add('pulse');
        notificationBtn.innerHTML = '<i class="fas fa-bell"></i><span>تعطيل إشعارات المهام</span>';
        
        statusElement.innerHTML = '<i class="fas fa-bell"></i> الإشعارات مفعلة';
        statusElement.classList.remove('disabled');
        statusElement.classList.add('active');
        
        // طلب إذن الإشعارات من المستخدم
        requestNotificationPermission();
        
        // جدولة إشعارات للمهام الحالية
        scheduleAllTasksNotifications();
    } else {
        // حالة التعطيل
        notificationBtn.classList.remove('disabled');
        notificationBtn.classList.remove('active');
        notificationBtn.classList.remove('pulse');
        notificationBtn.innerHTML = '<i class="fas fa-bell-slash"></i><span>تفعيل إشعارات المهام</span>';
        
        statusElement.innerHTML = '<i class="fas fa-bell-slash"></i> الإشعارات غير مفعلة';
        statusElement.classList.remove('active');
        statusElement.classList.add('disabled');
        
        // إلغاء جميع الإشعارات المجدولة
        cancelAllNotifications();
    }
}

// طلب إذن الإشعارات من المتصفح
function requestNotificationPermission() {
    // التحقق من دعم المتصفح للإشعارات
    if (!("Notification" in window)) {
        showTemporaryMessage("متصفحك لا يدعم الإشعارات!", "error");
        return;
    }
    
    // إذا كان الإذن ممنوحاً بالفعل
    if (Notification.permission === "granted") {
        return;
    }
    
    // إذا كان الإذن غير محدد، نطلب الإذن
    if (Notification.permission !== "denied") {
        Notification.requestPermission().then(permission => {
            if (permission !== "granted") {
                showTemporaryMessage("لم يتم منح إذن الإشعارات", "error");
                // إذا رفض المستخدم، نعطل الإشعارات
                notificationsEnabled = false;
                setNotificationsEnabled(false);
            }
        });
    } else {
        showTemporaryMessage("تم رفض إذن الإشعارات مسبقاً", "error");
        notificationsEnabled = false;
        setNotificationsEnabled(false);
    }
}

// جدولة إشعار لجميع المهام
function scheduleAllTasksNotifications() {
    // إلغاء أي إشعارات سابقة
    cancelAllNotifications();
    
    // جدولة إشعارات للمهام غير المكتملة
    tasks.forEach(task => {
        if (!task.completed) {
            scheduleNotification(task);
        }
    });
}

// جدولة إشعار لمهمة معينة
function scheduleNotification(task) {
    if (!notificationsEnabled) return;
    
    const taskTime = new Date(task.datetime);
    const now = new Date();
    
    // التحقق من أن وقت المهمة في المستقبل
    if (taskTime <= now) return;
    
    // حساب وقت الإشعار (10 دقائق قبل المهمة)
    const notificationTime = new Date(taskTime.getTime() - 10 * 60 * 1000);
    
    // إذا كان وقت الإشعار في الماضي، نتخطى
    if (notificationTime <= now) return;
    
    // حساب الوقت المتبقي حتى الإشعار
    const timeUntilNotification = notificationTime.getTime() - now.getTime();
    
    // جدولة الإشعار
    setTimeout(() => {
        if (notificationsEnabled && Notification.permission === "granted") {
            showTaskNotification(task);
        }
    }, timeUntilNotification);
    
    console.log(`تم جدولة إشعار للمهمة "${task.text}" بعد ${Math.round(timeUntilNotification/1000/60)} دقيقة`);
}

// عرض إشعار المهمة
function showTaskNotification(task) {
    const notification = new Notification("تذكير بالمهمة 📋", {
        body: `حان وقت المهمة: ${task.text}`,
        icon: "https://cdn-icons-png.flaticon.com/512/3067/3067256.png",
        tag: `task-${task.id}`
    });
    
    // عند النقر على الإشعار
    notification.onclick = function() {
        window.focus();
        notification.close();
    };
}

// إلغاء جميع الإشعارات المجدولة
function cancelAllNotifications() {
    // في تطبيق حقيقي، سنقوم بتخزين معرفات المؤقتات وإلغائها
    // هنا نكتفي بتسجيل رسالة
    console.log("تم إلغاء جميع الإشعارات المجدولة");
}

// عرض رسالة مؤقتة
function showTemporaryMessage(message, type = 'info') {
    // إنشاء عنصر الرسالة
    const messageElement = document.createElement('div');
    messageElement.className = `temp-message ${type}`;
    messageElement.textContent = message;
    
    // إضافة الأنماط
    messageElement.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        padding: 12px 24px;
        border-radius: 10px;
        font-weight: 600;
        z-index: 1000;
        animation: slideDown 0.3s ease;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    `;
    
    // تخصيص الألوان حسب النوع
    if (type === 'success') {
        messageElement.style.backgroundColor = '#48bb78';
        messageElement.style.color = 'white';
    } else if (type === 'error') {
        messageElement.style.backgroundColor = '#f56565';
        messageElement.style.color = 'white';
    } else {
        messageElement.style.backgroundColor = '#4361ee';
        messageElement.style.color = 'white';
    }
    
    // إضافة الرسالة إلى الصفحة
    document.body.appendChild(messageElement);
    
    // إزالة الرسالة بعد 3 ثواني
    setTimeout(() => {
        messageElement.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(messageElement);
        }, 300);
    }, 3000);
}

// إضافة أنيميشن للرسائل
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from { transform: translate(-50%, -100%); opacity: 0; }
        to { transform: translate(-50%, 0); opacity: 1; }
    }
    @keyframes slideUp {
        from { transform: translate(-50%, 0); opacity: 1; }
        to { transform: translate(-50%, -100%); opacity: 0; }
    }
`;
document.head.appendChild(style);