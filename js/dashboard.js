/**
 * ==============================================
 * Dashboard.js - منطق لوحة تحكم العميل
 * ==============================================
 * يحتوي على وظائف إدارة الطلبات وعرض البيانات
 * ==============================================
 */

let currentFilter = 'all';
let userLocation = null;

// ==================================
// تحميل الصفحة
// ==================================
document.addEventListener('DOMContentLoaded', function() {
    // التحقق من تسجيل الدخول
    const currentUser = getCurrentUser();
    if (!currentUser) {
        // إعادة التوجيه إلى الصفحة الرئيسية
        window.location.href = 'index.html';
        return;
    }
    
    // عرض معلومات المستخدم
    document.getElementById('userName').textContent = `Welcome ${currentUser.name} | مرحباً ${currentUser.name}`;
    document.getElementById('userEmail').textContent = currentUser.email;
    
    // تحميل الإحصائيات والطلبات
    loadUserStats();
    loadUserOrders();
    
    // طلب إذن الموقع الجغرافي
    requestLocationPermission();
});

// ==================================
// تحميل إحصائيات المستخدم
// ==================================
function loadUserStats() {
    const currentUser = getCurrentUser();
    const orders = getUserOrders(currentUser.id);
    
    // حساب الإحصائيات
    const totalOrders = orders.length;
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;
    
    // تحديث الواجهة
    document.getElementById('userTotalOrders').textContent = totalOrders;
    document.getElementById('userCompletedOrders').textContent = completedOrders;
    document.getElementById('userPendingOrders').textContent = pendingOrders;
    document.getElementById('userCancelledOrders').textContent = cancelledOrders;
}

// ==================================
// تحميل طلبات المستخدم
// ==================================
function loadUserOrders() {
    const currentUser = getCurrentUser();
    let orders = getUserOrders(currentUser.id);
    
    // ترتيب الطلبات حسب التاريخ (الأحدث أولاً)
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // تطبيق الفلتر
    if (currentFilter !== 'all') {
        orders = orders.filter(order => order.status === currentFilter);
    }
    
    // عرض الطلبات
    displayOrders(orders);
}

// ==================================
// عرض الطلبات في الواجهة
// ==================================
function displayOrders(orders) {
    const ordersList = document.getElementById('ordersList');
    
    if (orders.length === 0) {
        ordersList.innerHTML = `
            <div class="no-orders">
                <p>No orders found | لا توجد طلبات</p>
                <p class="small-text">Start ordering now! | ابدأ بالطلب الآن!</p>
            </div>
        `;
        return;
    }
    
    ordersList.innerHTML = orders.map(order => `
        <div class="order-card" onclick="showOrderDetails('${order.id}')">
            <div class="order-header">
                <span class="order-id">Order #${order.id.substring(0, 8)}</span>
                <span class="order-status ${order.status}">${getStatusText(order.status)}</span>
            </div>
            <div class="order-body">
                <p class="order-details"><strong>Details | التفاصيل:</strong> ${order.details}</p>
                <p class="order-details"><strong>Address | العنوان:</strong> ${order.address}</p>
            </div>
            <div class="order-footer">
                <span>📅 ${formatDate(order.createdAt)}</span>
                <span>🕐 ${formatTime(order.createdAt)}</span>
            </div>
        </div>
    `).join('');
}

// ==================================
// عرض نموذج طلب جديد
// ==================================
function showNewOrderForm() {
    document.getElementById('newOrderForm').classList.remove('hidden');
    
    // ملء رقم الهاتف تلقائياً من بيانات المستخدم
    const currentUser = getCurrentUser();
    document.getElementById('orderPhone').value = currentUser.phone;
}

function hideNewOrderForm() {
    document.getElementById('newOrderForm').classList.add('hidden');
    
    // مسح الحقول
    document.getElementById('orderDetails').value = '';
    document.getElementById('orderAddress').value = '';
    document.getElementById('orderNotes').value = '';
}

// ==================================
// طلب إذن الموقع الجغرافي
// ==================================
function requestLocationPermission() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                userLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };
                console.log('✅ Location access granted');
            },
            function(error) {
                console.log('❌ Location access denied');
            }
        );
    }
}

// ==================================
// الحصول على الموقع الحالي
// ==================================
function getCurrentLocation() {
    if (!navigator.geolocation) {
        showToast('Geolocation is not supported | الموقع الجغرافي غير مدعوم', 'error');
        return;
    }
    
    showToast('Getting your location... | جاري تحديد موقعك...', 'info');
    
    navigator.geolocation.getCurrentPosition(
        function(position) {
            userLocation = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            };
            
            // تحديث حقل العنوان
            const addressField = document.getElementById('orderAddress');
            addressField.value = `Lat: ${userLocation.latitude.toFixed(6)}, Lng: ${userLocation.longitude.toFixed(6)}`;
            
            showToast('Location detected successfully! | تم تحديد موقعك بنجاح!', 'success');
        },
        function(error) {
            showToast('Could not get location | تعذر تحديد الموقع', 'error');
        }
    );
}

// ==================================
// معالجة إنشاء طلب جديد
// ==================================
function handleNewOrder(event) {
    event.preventDefault();
    
    const details = document.getElementById('orderDetails').value;
    const address = document.getElementById('orderAddress').value;
    const phone = document.getElementById('orderPhone').value;
    const notes = document.getElementById('orderNotes').value;
    
    // التحقق من البيانات
    if (!details || !address || !phone) {
        showToast('Please fill all required fields | الرجاء ملء جميع الحقول المطلوبة', 'error');
        return;
    }
    
    // إنشاء الطلب
    const result = createOrder({
        details: details,
        address: address,
        location: userLocation,
        phone: phone,
        notes: notes
    });
    
    if (result.success) {
        showToast('Order created successfully! | تم إنشاء الطلب بنجاح!', 'success');
        
        // إخفاء النموذج
        hideNewOrderForm();
        
        // إعادة تحميل البيانات
        loadUserStats();
        loadUserOrders();
    } else {
        showToast(result.message, 'error');
    }
}

// ==================================
// فلترة الطلبات
// ==================================
function filterOrders(status) {
    currentFilter = status;
    
    // تحديث الأزرار
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // إعادة تحميل الطلبات
    loadUserOrders();
}

// ==================================
// عرض تفاصيل الطلب
// ==================================
function showOrderDetails(orderId) {
    const order = getOrderById(orderId);
    
    if (!order) {
        showToast('Order not found | الطلب غير موجود', 'error');
        return;
    }
    
    const modalContent = document.getElementById('orderModalContent');
    modalContent.innerHTML = `
        <h2>Order Details | تفاصيل الطلب</h2>
        <div style="margin-top: 1.5rem;">
            <p><strong>Order ID | رقم الطلب:</strong> #${order.id.substring(0, 12)}</p>
            <p><strong>Status | الحالة:</strong> <span class="order-status ${order.status}">${getStatusText(order.status)}</span></p>
            <hr style="margin: 1rem 0; border: 1px solid #e0e0e0;">
            <p><strong>Details | التفاصيل:</strong></p>
            <p style="padding-left: 1rem;">${order.details}</p>
            <p><strong>Address | العنوان:</strong></p>
            <p style="padding-left: 1rem;">${order.address}</p>
            ${order.location ? `
                <p><strong>Location | الموقع الجغرافي:</strong></p>
                <p style="padding-left: 1rem;">Lat: ${order.location.latitude.toFixed(6)}, Lng: ${order.location.longitude.toFixed(6)}</p>
                <a href="https://www.google.com/maps?q=${order.location.latitude},${order.location.longitude}" target="_blank" style="color: #667eea; text-decoration: underline;">View on Google Maps | عرض على خرائط جوجل</a>
            ` : ''}
            <p><strong>Phone | الهاتف:</strong> ${order.phone}</p>
            ${order.notes ? `
                <p><strong>Notes | ملاحظات:</strong></p>
                <p style="padding-left: 1rem;">${order.notes}</p>
            ` : ''}
            ${order.adminNotes ? `
                <p><strong>Admin Notes | ملاحظات المدير:</strong></p>
                <p style="padding-left: 1rem; color: #e74c3c;">${order.adminNotes}</p>
            ` : ''}
            <hr style="margin: 1rem 0; border: 1px solid #e0e0e0;">
            <p><strong>Created | تاريخ الإنشاء:</strong> ${formatDate(order.createdAt)} - ${formatTime(order.createdAt)}</p>
            <p><strong>Last Updated | آخر تحديث:</strong> ${formatDate(order.updatedAt)} - ${formatTime(order.updatedAt)}</p>
        </div>
    `;
    
    document.getElementById('orderModal').classList.remove('hidden');
}

function closeOrderModal() {
    document.getElementById('orderModal').classList.add('hidden');
}

// ==================================
// تسجيل الخروج
// ==================================
function logout() {
    if (confirm('Are you sure you want to logout? | هل أنت متأكد من تسجيل الخروج؟')) {
        logoutUser();
        window.location.href = 'index.html';
    }
}

// ==================================
// وظائف مساعدة
// ==================================

// تنسيق التاريخ
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// تنسيق الوقت
function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// الحصول على نص الحالة
function getStatusText(status) {
    const statusTexts = {
        'pending': 'Pending | معلق',
        'in_progress': 'In Progress | جاري التنفيذ',
        'completed': 'Completed | مُنفذ',
        'cancelled': 'Cancelled | ملغي'
    };
    return statusTexts[status] || status;
}

// عرض إشعار Toast
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast ' + type;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 4000);
}

// إغلاق Modal عند النقر خارجها
window.onclick = function(event) {
    const orderModal = document.getElementById('orderModal');
    if (event.target === orderModal) {
        closeOrderModal();
    }
}