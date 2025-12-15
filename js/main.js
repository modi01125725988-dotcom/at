/**
 * ==============================================
 * Main.js - منطق الصفحة الرئيسية
 * ==============================================
 * يحتوي على وظائف التسجيل والدخول وواجهة المستخدم
 * ==============================================
 */

// ==================================
// تحميل الصفحة
// ==================================
document.addEventListener('DOMContentLoaded', function() {
    // التحقق من وجود مستخدم مسجل الدخول
    const currentUser = getCurrentUser();
    if (currentUser) {
        // إعادة توجيه إلى صفحة Dashboard
        window.location.href = 'dashboard.html';
        return;
    }
    
    // تحميل الإحصائيات
    loadStats();
    
    // إضافة مستمع للوجو للدخول للأدمن
    document.getElementById('logo').addEventListener('click', showAdminModal);
});

// ==================================
// تحميل الإحصائيات
// ==================================
function loadStats() {
    const stats = getStats();
    
    // تحديث العدادات بشكل متحرك
    animateCounter('totalCustomers', 0, stats.totalCustomers);
    animateCounter('totalOrders', 0, stats.totalOrders);
    animateCounter('satisfactionRate', 0, stats.satisfactionRate);
}

// تحريك العدادات
function animateCounter(elementId, start, end) {
    const element = document.getElementById(elementId);
    const duration = 2000; // 2 seconds
    const increment = (end - start) / (duration / 16); // 60 FPS
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            element.textContent = end;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

// ==================================
// التنقل في الصفحة
// ==================================
function scrollToAuth() {
    document.getElementById('auth').scrollIntoView({ behavior: 'smooth' });
}

// ==================================
// التبديل بين نماذج التسجيل والدخول
// ==================================
function switchToRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
}

function switchToLogin() {
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('loginForm').classList.remove('hidden');
}

// ==================================
// معالجة تسجيل الدخول
// ==================================
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // التحقق من البيانات
    if (!email || !password) {
        showToast('Please fill all fields | الرجاء ملء جميع الحقول', 'error');
        return;
    }
    
    // محاولة تسجيل الدخول
    const result = loginUser(email, password);
    
    if (result.success) {
        showToast('Login successful! | تم تسجيل الدخول بنجاح!', 'success');
        
        // الانتظار قليلاً ثم التوجيه إلى Dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        showToast(result.message, 'error');
    }
}

// ==================================
// معالجة التسجيل
// ==================================
function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    // التحقق من البيانات
    if (!name || !email || !phone || !password || !confirmPassword) {
        showToast('Please fill all fields | الرجاء ملء جميع الحقول', 'error');
        return;
    }
    
    // التحقق من تطابق كلمتي المرور
    if (password !== confirmPassword) {
        showToast('Passwords do not match | كلمتا المرور غير متطابقتين', 'error');
        return;
    }
    
    // التحقق من قوة كلمة المرور
    if (password.length < 6) {
        showToast('Password must be at least 6 characters | كلمة المرور يجب أن تكون 6 أحرف على الأقل', 'error');
        return;
    }
    
    // محاولة التسجيل
    const result = registerUser({
        name: name,
        email: email,
        phone: phone,
        password: password
    });
    
    if (result.success) {
        showToast('Registration successful! Logging you in... | تم التسجيل بنجاح! جاري تسجيل الدخول...', 'success');
        
        // تسجيل الدخول تلقائياً
        loginUser(email, password);
        
        // الانتظار قليلاً ثم التوجيه إلى Dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    } else {
        showToast(result.message, 'error');
    }
}

// ==================================
// عرض نافذة تسجيل دخول الأدمن
// ==================================
function showAdminModal() {
    const modal = document.getElementById('adminModal');
    modal.classList.remove('hidden');
}

function closeAdminModal() {
    const modal = document.getElementById('adminModal');
    modal.classList.add('hidden');
    
    // مسح الحقول
    document.getElementById('adminCode').value = '';
    document.getElementById('adminPassword').value = '';
}

// ==================================
// معالجة دخول الأدمن
// ==================================
function handleAdminLogin(event) {
    event.preventDefault();
    
    const code = document.getElementById('adminCode').value;
    const password = document.getElementById('adminPassword').value;
    
    // التحقق من بيانات الأدمن
    if (code === ADMIN_CREDENTIALS.code && password === ADMIN_CREDENTIALS.password) {
        showToast('Admin access granted | تم منح صلاحية الأدمن', 'success');
        
        // حفظ حالة دخول الأدمن
        sessionStorage.setItem('admin_logged_in', 'true');
        
        // التوجيه إلى صفحة الأدمن
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1000);
    } else {
        showToast('Invalid admin credentials | بيانات الأدمن غير صحيحة', 'error');
    }
}

// ==================================
// عرض إشعار Toast
// ==================================
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast ' + type;
    
    // إزالة الإخفاء
    toast.classList.remove('hidden');
    
    // إخفاء بعد 4 ثوان
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 4000);
}

// ==================================
// إغلاق Modal عند النقر خارجها
// ==================================
window.onclick = function(event) {
    const adminModal = document.getElementById('adminModal');
    
    if (event.target === adminModal) {
        closeAdminModal();
    }
}