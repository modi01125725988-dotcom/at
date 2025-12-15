/**
 * ==============================================
 * Admin.js - منطق لوحة تحكم المدير
 * ==============================================
 * يحتوي على جميع وظائف إدارة الموقع
 * ==============================================
 */

let currentTab = 'all-orders';
let currentAdminFilter = 'all';
let autoRefreshInterval = null;

// ==================================
// تحميل الصفحة
// ==================================
document.addEventListener('DOMContentLoaded', function() {
    // التحقق من تسجيل دخول الأدمن
    if (sessionStorage.getItem('admin_logged_in') !== 'true') {
        window.location.href = 'index.html';
        return;
    }
    
    // تحميل البيانات
    loadAdminStats();
    loadAllOrders();
    loadTodayOrders();
    loadCustomers();
    
    // تحميل الإعدادات
    loadSettings();
    
    // بدء التحديث التلقائي
    startAutoRefresh();
    
    // عرض تاريخ اليوم
    document.getElementById('todayDate').textContent = formatDate(new Date().toISOString());
});

// ==================================
// تحميل الإحصائيات
// ==================================
function loadAdminStats() {
    const stats = getStats();
    const orders = getAllOrders();
    const todayOrders = getTodayOrders();
    const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'in_progress').length;
    
    document.getElementById('adminTotalCustomers').textContent = stats.totalCustomers;
    document.getElementById('adminTotalOrders').textContent = stats.totalOrders;
    document.getElementById('adminCompletedOrders').textContent = stats.completedOrders;
    document.getElementById('adminPendingOrders').textContent = pendingOrders;
    document.getElementById('adminTodayOrders').textContent = todayOrders.length;
    document.getElementById('adminSatisfactionRate').textContent = stats.satisfactionRate + '%';
}

// ==================================
// تحميل جميع الطلبات
// ==================================
function loadAllOrders() {
    let orders = getAllOrders();
    
    // ترتيب حسب التاريخ (الأحدث أولاً)
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // تطبيق الفلتر
    if (currentAdminFilter !== 'all') {
        orders = orders.filter(order => order.status === currentAdminFilter);
    }
    
    displayAdminOrders(orders, 'adminOrdersList');
}

// ==================================
// تحميل طلبات اليوم
// ==================================
function loadTodayOrders() {
    const orders = getTodayOrders();
    
    // ترتيب حسب التاريخ (الأحدث أولاً)
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    displayAdminOrders(orders, 'todayOrdersList');
}

// ==================================
// عرض الطلبات للأدمن
// ==================================
function displayAdminOrders(orders, containerId) {
    const container = document.getElementById(containerId);
    
    if (orders.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #999;">
                <p style="font-size: 1.2rem;">No orders found | لا توجد طلبات</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = orders.map(order => `
        <div class="admin-order-card">
            <div class="order-header">
                <div>
                    <span class="order-id">Order #${order.id.substring(0, 8)}</span>
                    <p class="order-customer">👤 ${order.userName} (${order.userEmail})</p>
                </div>
                <span class="order-status ${order.status}">${getStatusText(order.status)}</span>
            </div>
            <div class="order-body">
                <p class="order-details"><strong>Details:</strong> ${order.details}</p>
                <p class="order-location">📍 ${order.address}</p>
                ${order.location ? `
                    <p class="order-location">
                        🗺️ <a href="https://www.google.com/maps?q=${order.location.latitude},${order.location.longitude}" target="_blank" style="color: #667eea; text-decoration: underline;">View Location | عرض الموقع</a>
                    </p>
                ` : ''}
                <p class="order-details">📞 ${order.phone}</p>
                ${order.notes ? `<p class="order-details"><strong>Notes:</strong> ${order.notes}</p>` : ''}
            </div>
            <div class="order-footer">
                <span>📅 ${formatDate(order.createdAt)} - 🕐 ${formatTime(order.createdAt)}</span>
                <div class="order-actions">
                    <button class="order-action-btn" onclick="viewOrderDetails('${order.id}')">👁️ View</button>
                    <button class="order-action-btn" onclick="editOrder('${order.id}')">✏️ Edit</button>
                    <button class="order-action-btn print" onclick="printOrder('${order.id}')">🖨️ Print</button>
                    <button class="order-action-btn delete" onclick="deleteOrderAdmin('${order.id}')">🗑️ Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

// ==================================
// تحميل العملاء
// ==================================
function loadCustomers() {
    const users = getAllUsers();
    const container = document.getElementById('customersList');
    
    if (users.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #999;">
                <p style="font-size: 1.2rem;">No customers found | لا يوجد عملاء</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = users.map(user => {
        const userOrders = getUserOrders(user.id);
        const completedOrders = userOrders.filter(o => o.status === 'completed').length;
        
        return `
            <div class="customer-card">
                <div class="customer-header">
                    <div>
                        <h3 class="customer-name">${user.name}</h3>
                        <div class="customer-info">
                            <p>📧 ${user.email}</p>
                            <p>📞 ${user.phone}</p>
                            <p>📅 Joined: ${formatDate(user.createdAt)}</p>
                        </div>
                        <div class="customer-stats">
                            <span>📦 Total Orders: ${userOrders.length}</span>
                            <span>✅ Completed: ${completedOrders}</span>
                        </div>
                    </div>
                    <div class="customer-actions">
                        <button class="order-action-btn" onclick="viewCustomerOrders('${user.id}')">📦 Orders</button>
                        <button class="order-action-btn delete" onclick="deleteCustomer('${user.id}')">🗑️ Delete</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ==================================
// التبديل بين التبويبات
// ==================================
function switchTab(tabName) {
    currentTab = tabName;
    
    // تحديث الأزرار
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // تحديث المحتوى
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabName).classList.add('active');
    
    // إعادة تحميل البيانات حسب التبويب
    if (tabName === 'all-orders') {
        loadAllOrders();
    } else if (tabName === 'today-orders') {
        loadTodayOrders();
    } else if (tabName === 'customers') {
        loadCustomers();
    }
}

// ==================================
// فلترة الطلبات
// ==================================
function filterAdminOrders(status) {
    currentAdminFilter = status;
    
    // تحديث الأزرار
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // إعادة تحميل الطلبات
    loadAllOrders();
}

// ==================================
// البحث في الطلبات
// ==================================
function searchOrders() {
    const searchTerm = document.getElementById('searchOrders').value.toLowerCase();
    const orders = getAllOrders();
    
    const filtered = orders.filter(order => 
        order.id.toLowerCase().includes(searchTerm) ||
        order.userName.toLowerCase().includes(searchTerm) ||
        order.userEmail.toLowerCase().includes(searchTerm) ||
        order.details.toLowerCase().includes(searchTerm)
    );
    
    displayAdminOrders(filtered, 'adminOrdersList');
}

// ==================================
// البحث في العملاء
// ==================================
function searchCustomers() {
    const searchTerm = document.getElementById('searchCustomers').value.toLowerCase();
    const users = getAllUsers();
    
    const filtered = users.filter(user => 
        user.name.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm) ||
        user.phone.toLowerCase().includes(searchTerm)
    );
    
    const container = document.getElementById('customersList');
    // استخدم نفس منطق العرض
    if (filtered.length === 0) {
        container.innerHTML = `<div style="text-align: center; padding: 2rem; color: #999;">No results found | لا توجد نتائج</div>`;
    } else {
        // أعد رسم العملاء المفلترين (يمكن استخدام دالة منفصلة)
        loadCustomers();
    }
}

// ==================================
// عرض تفاصيل الطلب
// ==================================
function viewOrderDetails(orderId) {
    const order = getOrderById(orderId);
    
    if (!order) {
        showToast('Order not found | الطلب غير موجود', 'error');
        return;
    }
    
    const content = document.getElementById('orderDetailsContent');
    content.innerHTML = `
        <h2>Order Details | تفاصيل الطلب</h2>
        <div style="margin-top: 1.5rem;">
            <p><strong>Order ID:</strong> #${order.id}</p>
            <p><strong>Customer:</strong> ${order.userName}</p>
            <p><strong>Email:</strong> ${order.userEmail}</p>
            <p><strong>Phone:</strong> ${order.phone}</p>
            <hr style="margin: 1rem 0;">
            <p><strong>Status:</strong> <span class="order-status ${order.status}">${getStatusText(order.status)}</span></p>
            <p><strong>Details:</strong></p>
            <p style="padding-left: 1rem; background: #f5f5f5; padding: 1rem; border-radius: 8px;">${order.details}</p>
            <p><strong>Address:</strong></p>
            <p style="padding-left: 1rem;">${order.address}</p>
            ${order.location ? `
                <p><strong>Location:</strong></p>
                <p style="padding-left: 1rem;">
                    Lat: ${order.location.latitude.toFixed(6)}, Lng: ${order.location.longitude.toFixed(6)}<br>
                    <a href="https://www.google.com/maps?q=${order.location.latitude},${order.location.longitude}" target="_blank" style="color: #667eea;">View on Google Maps</a>
                </p>
            ` : ''}
            ${order.notes ? `
                <p><strong>Customer Notes:</strong></p>
                <p style="padding-left: 1rem; background: #fffacd; padding: 1rem; border-radius: 8px;">${order.notes}</p>
            ` : ''}
            ${order.adminNotes ? `
                <p><strong>Admin Notes:</strong></p>
                <p style="padding-left: 1rem; background: #ffe6e6; padding: 1rem; border-radius: 8px;">${order.adminNotes}</p>
            ` : ''}
            <hr style="margin: 1rem 0;">
            <p><strong>Created:</strong> ${formatDate(order.createdAt)} - ${formatTime(order.createdAt)}</p>
            <p><strong>Last Updated:</strong> ${formatDate(order.updatedAt)} - ${formatTime(order.updatedAt)}</p>
        </div>
    `;
    
    document.getElementById('orderDetailsModal').classList.remove('hidden');
}

function closeOrderDetailsModal() {
    document.getElementById('orderDetailsModal').classList.add('hidden');
}

// ==================================
// تعديل الطلب
// ==================================
function editOrder(orderId) {
    const order = getOrderById(orderId);
    
    if (!order) {
        showToast('Order not found | الطلب غير موجود', 'error');
        return;
    }
    
    // ملء النموذج
    document.getElementById('editOrderId').value = order.id;
    document.getElementById('editOrderStatus').value = order.status;
    document.getElementById('editOrderDetails').value = order.details;
    document.getElementById('editOrderNotes').value = order.adminNotes || '';
    
    // عرض النموذج
    document.getElementById('editOrderModal').classList.remove('hidden');
}

function closeEditOrderModal() {
    document.getElementById('editOrderModal').classList.add('hidden');
}

function handleEditOrder(event) {
    event.preventDefault();
    
    const orderId = document.getElementById('editOrderId').value;
    const status = document.getElementById('editOrderStatus').value;
    const details = document.getElementById('editOrderDetails').value;
    const adminNotes = document.getElementById('editOrderNotes').value;
    
    // تحديث الطلب
    const result = updateOrder(orderId, {
        status: status,
        details: details,
        adminNotes: adminNotes
    });
    
    if (result.success) {
        showToast('Order updated successfully! | تم تحديث الطلب بنجاح!', 'success');
        closeEditOrderModal();
        refreshData();
    } else {
        showToast(result.message, 'error');
    }
}

// ==================================
// طباعة الطلب
// ==================================
function printOrder(orderId) {
    const order = getOrderById(orderId);
    
    if (!order) {
        showToast('Order not found | الطلب غير موجود', 'error');
        return;
    }
    
    // إنشاء نافذة طباعة
    const printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write(`
        <html>
        <head>
            <title>Order #${order.id.substring(0, 8)}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 2rem; }
                h1 { color: #667eea; }
                .section { margin: 1rem 0; padding: 1rem; background: #f5f5f5; border-radius: 8px; }
                .label { font-weight: bold; }
            </style>
        </head>
        <body>
            <h1>🍕 Etlob Ya Fandem - Order Invoice</h1>
            <div class="section">
                <p><span class="label">Order ID:</span> #${order.id}</p>
                <p><span class="label">Date:</span> ${formatDate(order.createdAt)} ${formatTime(order.createdAt)}</p>
                <p><span class="label">Status:</span> ${getStatusText(order.status)}</p>
            </div>
            <div class="section">
                <h3>Customer Information</h3>
                <p><span class="label">Name:</span> ${order.userName}</p>
                <p><span class="label">Email:</span> ${order.userEmail}</p>
                <p><span class="label">Phone:</span> ${order.phone}</p>
            </div>
            <div class="section">
                <h3>Order Details</h3>
                <p>${order.details}</p>
            </div>
            <div class="section">
                <h3>Delivery Address</h3>
                <p>${order.address}</p>
            </div>
            ${order.notes ? `
                <div class="section">
                    <h3>Customer Notes</h3>
                    <p>${order.notes}</p>
                </div>
            ` : ''}
            <div style="margin-top: 3rem; text-align: center; color: #999;">
                <p>Thank you for using Etlob Ya Fandem!</p>
                <p>© 2025 Etlob Ya Fandem. All rights reserved.</p>
            </div>
        </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
}

// ==================================
// طباعة جميع الطلبات
// ==================================
function printAllOrders() {
    const orders = getAllOrders();
    
    if (orders.length === 0) {
        showToast('No orders to print | لا توجد طلبات للطباعة', 'error');
        return;
    }
    
    const printWindow = window.open('', '', 'width=900,height=700');
    printWindow.document.write(`
        <html>
        <head>
            <title>All Orders Report</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 2rem; }
                h1 { color: #e74c3c; text-align: center; }
                table { width: 100%; border-collapse: collapse; margin-top: 2rem; }
                th, td { border: 1px solid #ddd; padding: 0.8rem; text-align: left; }
                th { background: #e74c3c; color: white; }
                tr:nth-child(even) { background: #f5f5f5; }
                .header { text-align: center; margin-bottom: 2rem; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🍕 Etlob Ya Fandem</h1>
                <h2>All Orders Report</h2>
                <p>Generated on: ${formatDate(new Date().toISOString())} ${formatTime(new Date().toISOString())}</p>
                <p>Total Orders: ${orders.length}</p>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Details</th>
                        <th>Status</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map(order => `
                        <tr>
                            <td>#${order.id.substring(0, 8)}</td>
                            <td>${order.userName}<br><small>${order.userEmail}</small></td>
                            <td>${order.details.substring(0, 50)}...</td>
                            <td>${getStatusText(order.status)}</td>
                            <td>${formatDate(order.createdAt)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
}

// ==================================
// حذف الطلب
// ==================================
function deleteOrderAdmin(orderId) {
    if (!confirm('Are you sure you want to delete this order? | هل أنت متأكد من حذف هذا الطلب؟')) {
        return;
    }
    
    const result = deleteOrder(orderId);
    
    if (result.success) {
        showToast('Order deleted successfully! | تم حذف الطلب بنجاح!', 'success');
        refreshData();
    } else {
        showToast(result.message, 'error');
    }
}

// ==================================
// عرض جميع العملاء
// ==================================
function showAllCustomers() {
    switchTab('customers');
    document.querySelector('[onclick="switchTab(\'customers\')"]').click();
}

// ==================================
// عرض طلبات عميل معين
// ==================================
function viewCustomerOrders(userId) {
    const user = getAllUsers().find(u => u.id === userId);
    const orders = getUserOrders(userId);
    
    if (!user) {
        showToast('Customer not found | العميل غير موجود', 'error');
        return;
    }
    
    const content = document.getElementById('customerModalContent');
    content.innerHTML = `
        <h2>${user.name}'s Orders</h2>
        <p style="color: #666; margin-bottom: 1.5rem;">${user.email}</p>
        <div style="max-height: 400px; overflow-y: auto;">
            ${orders.length === 0 ? '<p>No orders yet | لا توجد طلبات</p>' : orders.map(order => `
                <div style="background: #f5f5f5; padding: 1rem; margin-bottom: 1rem; border-radius: 8px; cursor: pointer;" onclick="viewOrderDetails('${order.id}')">
                    <p><strong>Order #${order.id.substring(0, 8)}</strong></p>
                    <p>${order.details.substring(0, 80)}...</p>
                    <p><span class="order-status ${order.status}">${getStatusText(order.status)}</span></p>
                    <small>${formatDate(order.createdAt)}</small>
                </div>
            `).join('')}
        </div>
    `;
    
    document.getElementById('customerModal').classList.remove('hidden');
}

function closeCustomerModal() {
    document.getElementById('customerModal').classList.add('hidden');
}

// ==================================
// حذف عميل
// ==================================
function deleteCustomer(userId) {
    if (!confirm('Are you sure? This will delete the customer and all their orders! | هل أنت متأكد؟ سيتم حذف العميل وجميع طلباته!')) {
        return;
    }
    
    const result = deleteUser(userId);
    
    if (result.success) {
        showToast('Customer deleted successfully! | تم حذف العميل بنجاح!', 'success');
        refreshData();
    } else {
        showToast(result.message, 'error');
    }
}

// ==================================
// تصدير إلى Excel
// ==================================
function exportToExcel() {
    const data = exportData();
    
    // إنشاء CSV
    let csv = 'Order ID,Customer Name,Email,Phone,Details,Address,Status,Created Date\n';
    
    data.orders.forEach(order => {
        csv += `"${order.id}","${order.userName}","${order.userEmail}","${order.phone}","${order.details}","${order.address}","${order.status}","${formatDate(order.createdAt)}"\n`;
    });
    
    // تحميل الملف
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `etlob-orders-${Date.now()}.csv`;
    link.click();
    
    showToast('Excel file downloaded! | تم تحميل ملف Excel!', 'success');
}

// ==================================
// تصدير إلى Word
// ==================================
function exportToWord() {
    const data = exportData();
    
    let doc = `
        <html>
        <head>
            <meta charset="utf-8">
            <title>Etlob Ya Fandem - Orders Report</title>
        </head>
        <body>
            <h1>Etlob Ya Fandem - Orders Report</h1>
            <p>Generated: ${formatDate(data.exportDate)} ${formatTime(data.exportDate)}</p>
            <p>Total Orders: ${data.orders.length}</p>
            <hr>
            ${data.orders.map(order => `
                <div style="margin-bottom: 2rem; padding: 1rem; border: 1px solid #ccc;">
                    <h3>Order #${order.id.substring(0, 12)}</h3>
                    <p><strong>Customer:</strong> ${order.userName} (${order.userEmail})</p>
                    <p><strong>Phone:</strong> ${order.phone}</p>
                    <p><strong>Status:</strong> ${getStatusText(order.status)}</p>
                    <p><strong>Details:</strong> ${order.details}</p>
                    <p><strong>Address:</strong> ${order.address}</p>
                    <p><strong>Date:</strong> ${formatDate(order.createdAt)} ${formatTime(order.createdAt)}</p>
                </div>
            `).join('')}
        </body>
        </html>
    `;
    
    const blob = new Blob([doc], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `etlob-orders-${Date.now()}.doc`;
    link.click();
    
    showToast('Word file downloaded! | تم تحميل ملف Word!', 'success');
}

// ==================================
// تحديث البيانات
// ==================================
function refreshData() {
    loadAdminStats();
    loadAllOrders();
    loadTodayOrders();
    loadCustomers();
    showToast('Data refreshed! | تم تحديث البيانات!', 'success');
}

// ==================================
// التحديث التلقائي
// ==================================
function startAutoRefresh() {
    const settings = getAdminSettings();
    
    if (settings.autoRefresh) {
        autoRefreshInterval = setInterval(() => {
            loadAdminStats();
            if (currentTab === 'all-orders') {
                loadAllOrders();
            } else if (currentTab === 'today-orders') {
                loadTodayOrders();
            }
        }, 30000); // كل 30 ثانية
    }
}

function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
    }
}

// ==================================
// تحميل الإعدادات
// ==================================
function loadSettings() {
    const settings = getAdminSettings();
    document.getElementById('emailNotifications').checked = settings.emailNotifications;
    document.getElementById('autoRefresh').checked = settings.autoRefresh;
}

// ==================================
// تبديل الإشعارات البريدية
// ==================================
function toggleEmailNotifications() {
    const checked = document.getElementById('emailNotifications').checked;
    updateAdminSettings('emailNotifications', checked);
    showToast(checked ? 'Email notifications enabled | تم تفعيل الإشعارات' : 'Email notifications disabled | تم إيقاف الإشعارات', 'success');
}

// ==================================
// تبديل التحديث التلقائي
// ==================================
function toggleAutoRefresh() {
    const checked = document.getElementById('autoRefresh').checked;
    updateAdminSettings('autoRefresh', checked);
    
    if (checked) {
        startAutoRefresh();
        showToast('Auto-refresh enabled | تم تفعيل التحديث التلقائي', 'success');
    } else {
        stopAutoRefresh();
        showToast('Auto-refresh disabled | تم إيقاف التحديث التلقائي', 'success');
    }
}

// ==================================
// تسجيل خروج الأدمن
// ==================================
function adminLogout() {
    if (confirm('Are you sure you want to logout? | هل أنت متأكد من تسجيل الخروج؟')) {
        sessionStorage.removeItem('admin_logged_in');
        window.location.href = 'index.html';
    }
}

// ==================================
// وظائف مساعدة
// ==================================
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getStatusText(status) {
    const statusTexts = {
        'pending': 'Pending | معلق',
        'in_progress': 'In Progress | جاري التنفيذ',
        'completed': 'Completed | مُنفذ',
        'cancelled': 'Cancelled | ملغي'
    };
    return statusTexts[status] || status;
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast ' + type;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 4000);
}

// إغلاق Modals عند النقر خارجها
window.onclick = function(event) {
    const orderDetailsModal = document.getElementById('orderDetailsModal');
    const editOrderModal = document.getElementById('editOrderModal');
    const customerModal = document.getElementById('customerModal');
    
    if (event.target === orderDetailsModal) {
        closeOrderDetailsModal();
    }
    if (event.target === editOrderModal) {
        closeEditOrderModal();
    }
    if (event.target === customerModal) {
        closeCustomerModal();
    }
}