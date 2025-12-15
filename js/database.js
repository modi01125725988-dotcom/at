/**
 * ==============================================
 * Database.js - قاعدة البيانات المركزية
 * ==============================================
 * هذا الملف يحتوي على جميع وظائف قاعدة البيانات
 * يستخدم LocalStorage لتخزين البيانات بشكل دائم
 * ==============================================
 */

// ==================================
// إعدادات قاعدة البيانات الأساسية
// ==================================
const DB = {
    USERS: 'etlob_users',
    ORDERS: 'etlob_orders',
    STATS: 'etlob_stats',
    ADMIN: 'etlob_admin_settings',
    CURRENT_USER: 'etlob_current_user'
};

// ==================================
// بيانات الأدمن الثابتة - لا تتغير أبداً
// ==================================
const ADMIN_CREDENTIALS = {
    code: '202510040',
    password: 'poiulkjhm',
    email: 'admin@etlobyafandem.com'
};

// ==================================
// تهيئة قاعدة البيانات
// ==================================
function initializeDatabase() {
    // إنشاء قاعدة المستخدمين إذا لم تكن موجودة
    if (!localStorage.getItem(DB.USERS)) {
        localStorage.setItem(DB.USERS, JSON.stringify([]));
    }
    
    // إنشاء قاعدة الطلبات إذا لم تكن موجودة
    if (!localStorage.getItem(DB.ORDERS)) {
        localStorage.setItem(DB.ORDERS, JSON.stringify([]));
    }
    
    // إنشاء قاعدة الإحصائيات إذا لم تكن موجودة
    if (!localStorage.getItem(DB.STATS)) {
        const initialStats = {
            totalCustomers: 0,
            totalOrders: 0,
            completedOrders: 0,
            satisfactionRate: 98
        };
        localStorage.setItem(DB.STATS, JSON.stringify(initialStats));
    }
    
    // إنشاء إعدادات الأدمن إذا لم تكن موجودة
    if (!localStorage.getItem(DB.ADMIN)) {
        const adminSettings = {
            emailNotifications: true,
            autoRefresh: true
        };
        localStorage.setItem(DB.ADMIN, JSON.stringify(adminSettings));
    }
}

// ==================================
// وظائف إدارة المستخدمين
// ==================================

// الحصول على جميع المستخدمين
function getAllUsers() {
    const users = localStorage.getItem(DB.USERS);
    return users ? JSON.parse(users) : [];
}

// الحصول على مستخدم واحد بالإيميل
function getUserByEmail(email) {
    const users = getAllUsers();
    return users.find(user => user.email === email);
}

// تسجيل مستخدم جديد
function registerUser(userData) {
    const users = getAllUsers();
    
    // التحقق من عدم وجود المستخدم مسبقاً
    if (getUserByEmail(userData.email)) {
        return { success: false, message: 'Email already exists | البريد الإلكتروني موجود بالفعل' };
    }
    
    // إنشاء مستخدم جديد
    const newUser = {
        id: generateUniqueId(),
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        password: userData.password, // في التطبيق الحقيقي يجب تشفير كلمة المرور
        createdAt: new Date().toISOString(),
        totalOrders: 0
    };
    
    users.push(newUser);
    localStorage.setItem(DB.USERS, JSON.stringify(users));
    
    // تحديث إحصائيات العملاء
    updateStats('totalCustomers', 1);
    
    return { success: true, user: newUser };
}

// تسجيل دخول مستخدم
function loginUser(email, password) {
    const user = getUserByEmail(email);
    
    if (!user) {
        return { success: false, message: 'User not found | المستخدم غير موجود' };
    }
    
    if (user.password !== password) {
        return { success: false, message: 'Incorrect password | كلمة المرور غير صحيحة' };
    }
    
    // حفظ المستخدم الحالي
    localStorage.setItem(DB.CURRENT_USER, JSON.stringify(user));
    
    return { success: true, user: user };
}

// الحصول على المستخدم الحالي
function getCurrentUser() {
    const user = localStorage.getItem(DB.CURRENT_USER);
    return user ? JSON.parse(user) : null;
}

// تسجيل الخروج
function logoutUser() {
    localStorage.removeItem(DB.CURRENT_USER);
}

// حذف مستخدم (للأدمن فقط)
function deleteUser(userId) {
    let users = getAllUsers();
    users = users.filter(user => user.id !== userId);
    localStorage.setItem(DB.USERS, JSON.stringify(users));
    
    // حذف جميع طلبات هذا المستخدم
    let orders = getAllOrders();
    orders = orders.filter(order => order.userId !== userId);
    localStorage.setItem(DB.ORDERS, JSON.stringify(orders));
    
    return { success: true };
}

// ==================================
// وظائف إدارة الطلبات
// ==================================

// الحصول على جميع الطلبات
function getAllOrders() {
    const orders = localStorage.getItem(DB.ORDERS);
    return orders ? JSON.parse(orders) : [];
}

// الحصول على طلبات مستخدم معين
function getUserOrders(userId) {
    const orders = getAllOrders();
    return orders.filter(order => order.userId === userId);
}

// الحصول على طلب واحد بالمعرّف
function getOrderById(orderId) {
    const orders = getAllOrders();
    return orders.find(order => order.id === orderId);
}

// إنشاء طلب جديد
function createOrder(orderData) {
    const orders = getAllOrders();
    const user = getCurrentUser();
    
    if (!user) {
        return { success: false, message: 'User not logged in | المستخدم غير مسجل الدخول' };
    }
    
    // إنشاء طلب جديد
    const newOrder = {
        id: generateUniqueId(),
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        details: orderData.details,
        address: orderData.address,
        location: orderData.location || null,
        phone: orderData.phone,
        notes: orderData.notes || '',
        status: 'pending', // pending, in_progress, completed, cancelled
        adminNotes: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    orders.push(newOrder);
    localStorage.setItem(DB.ORDERS, JSON.stringify(orders));
    
    // تحديث عدد طلبات المستخدم
    updateUserOrderCount(user.id);
    
    // تحديث الإحصائيات العامة
    updateStats('totalOrders', 1);
    
    // إرسال إشعار للأدمن
    sendAdminNotification('new_order', newOrder);
    
    return { success: true, order: newOrder };
}

// تحديث حالة الطلب
function updateOrderStatus(orderId, status, adminNotes = '') {
    const orders = getAllOrders();
    const orderIndex = orders.findIndex(order => order.id === orderId);
    
    if (orderIndex === -1) {
        return { success: false, message: 'Order not found | الطلب غير موجود' };
    }
    
    const oldStatus = orders[orderIndex].status;
    orders[orderIndex].status = status;
    orders[orderIndex].adminNotes = adminNotes;
    orders[orderIndex].updatedAt = new Date().toISOString();
    
    localStorage.setItem(DB.ORDERS, JSON.stringify(orders));
    
    // تحديث الإحصائيات إذا تم تنفيذ الطلب
    if (status === 'completed' && oldStatus !== 'completed') {
        updateStats('completedOrders', 1);
    } else if (oldStatus === 'completed' && status !== 'completed') {
        updateStats('completedOrders', -1);
    }
    
    // إرسال إشعار للأدمن
    sendAdminNotification('order_updated', orders[orderIndex]);
    
    return { success: true, order: orders[orderIndex] };
}

// تعديل تفاصيل الطلب (للأدمن)
function updateOrder(orderId, updates) {
    const orders = getAllOrders();
    const orderIndex = orders.findIndex(order => order.id === orderId);
    
    if (orderIndex === -1) {
        return { success: false, message: 'Order not found | الطلب غير موجود' };
    }
    
    // تحديث الحقول المسموح بها
    if (updates.details) orders[orderIndex].details = updates.details;
    if (updates.status) orders[orderIndex].status = updates.status;
    if (updates.adminNotes !== undefined) orders[orderIndex].adminNotes = updates.adminNotes;
    
    orders[orderIndex].updatedAt = new Date().toISOString();
    
    localStorage.setItem(DB.ORDERS, JSON.stringify(orders));
    
    return { success: true, order: orders[orderIndex] };
}

// حذف طلب (للأدمن فقط)
function deleteOrder(orderId) {
    let orders = getAllOrders();
    const order = orders.find(o => o.id === orderId);
    
    if (!order) {
        return { success: false, message: 'Order not found | الطلب غير موجود' };
    }
    
    orders = orders.filter(order => order.id !== orderId);
    localStorage.setItem(DB.ORDERS, JSON.stringify(orders));
    
    // تحديث الإحصائيات
    if (order.status === 'completed') {
        updateStats('completedOrders', -1);
    }
    updateStats('totalOrders', -1);
    
    return { success: true };
}

// الحصول على طلبات اليوم
function getTodayOrders() {
    const orders = getAllOrders();
    const today = new Date().toDateString();
    
    return orders.filter(order => {
        const orderDate = new Date(order.createdAt).toDateString();
        return orderDate === today;
    });
}

// ==================================
// وظائف الإحصائيات
// ==================================

// الحصول على الإحصائيات
function getStats() {
    const stats = localStorage.getItem(DB.STATS);
    return stats ? JSON.parse(stats) : {
        totalCustomers: 0,
        totalOrders: 0,
        completedOrders: 0,
        satisfactionRate: 98
    };
}

// تحديث الإحصائيات
function updateStats(key, increment) {
    const stats = getStats();
    stats[key] = Math.max(0, (stats[key] || 0) + increment);
    localStorage.setItem(DB.STATS, JSON.stringify(stats));
    return stats;
}

// تحديث عدد طلبات المستخدم
function updateUserOrderCount(userId) {
    const users = getAllUsers();
    const userIndex = users.findIndex(user => user.id === userId);
    
    if (userIndex !== -1) {
        users[userIndex].totalOrders = (users[userIndex].totalOrders || 0) + 1;
        localStorage.setItem(DB.USERS, JSON.stringify(users));
    }
}

// ==================================
// وظائف مساعدة
// ==================================

// توليد معرّف فريد
function generateUniqueId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// إرسال إشعار للأدمن (محاكاة)
function sendAdminNotification(type, data) {
    const settings = getAdminSettings();
    
    if (!settings.emailNotifications) {
        return;
    }
    
    // في التطبيق الحقيقي، هنا يتم إرسال إيميل للأدمن
    console.log(`📧 Admin Notification [${type}]:`, data);
    
    // حفظ الإشعار في السجل
    const notifications = getNotifications();
    notifications.unshift({
        id: generateUniqueId(),
        type: type,
        data: data,
        timestamp: new Date().toISOString(),
        read: false
    });
    
    // الاحتفاظ بآخر 100 إشعار فقط
    if (notifications.length > 100) {
        notifications.pop();
    }
    
    localStorage.setItem('etlob_notifications', JSON.stringify(notifications));
}

// الحصول على الإشعارات
function getNotifications() {
    const notifications = localStorage.getItem('etlob_notifications');
    return notifications ? JSON.parse(notifications) : [];
}

// الحصول على إعدادات الأدمن
function getAdminSettings() {
    const settings = localStorage.getItem(DB.ADMIN);
    return settings ? JSON.parse(settings) : {
        emailNotifications: true,
        autoRefresh: true
    };
}

// تحديث إعدادات الأدمن
function updateAdminSettings(key, value) {
    const settings = getAdminSettings();
    settings[key] = value;
    localStorage.setItem(DB.ADMIN, JSON.stringify(settings));
    return settings;
}

// تصدير البيانات إلى JSON
function exportData() {
    return {
        users: getAllUsers(),
        orders: getAllOrders(),
        stats: getStats(),
        notifications: getNotifications(),
        exportDate: new Date().toISOString()
    };
}

// نسخ احتياطي للبيانات
function backupDatabase() {
    const data = exportData();
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `etlob-backup-${Date.now()}.json`;
    link.click();
    
    return { success: true, message: 'Backup created successfully | تم إنشاء النسخة الاحتياطية بنجاح' };
}

// مسح البيانات التجريبية
function clearTestData() {
    if (confirm('Are you sure you want to clear all test data? | هل أنت متأكد من حذف جميع البيانات التجريبية؟')) {
        localStorage.removeItem(DB.ORDERS);
        localStorage.setItem(DB.ORDERS, JSON.stringify([]));
        
        const stats = getStats();
        stats.totalOrders = 0;
        stats.completedOrders = 0;
        localStorage.setItem(DB.STATS, JSON.stringify(stats));
        
        return { success: true, message: 'Test data cleared | تم مسح البيانات التجريبية' };
    }
    return { success: false };
}

// ==================================
// تهيئة قاعدة البيانات عند تحميل الصفحة
// ==================================
initializeDatabase();

console.log('✅ Database initialized successfully | تم تهيئة قاعدة البيانات بنجاح');