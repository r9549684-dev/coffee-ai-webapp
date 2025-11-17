// coffee-ai-webapp/public/js/app.js

const TG = window.Telegram.WebApp;

const AppState = {
    user: null,
    token: null,
    tenant: null,
    cart: {},
    currentView: 'customer',
    language: 'ru'
};

async function initApp() {
    try {
        console.log('🚀 Инициализация...');
        
        TG.ready();
        TG.expand();
        
        document.body.classList.add(TG.colorScheme === 'dark' ? 'theme-dark' : 'theme-light');
        
        const params = new URLSearchParams(window.location.search);
        const tenantSlug = params.get('tenant') || 'good-morning';
        
        const tgUser = TG.initDataUnsafe?.user;
        if (!tgUser) {
            showError('Откройте через Telegram');
            return;
        }
        
        const authData = await authenticate(tgUser, tenantSlug);
        if (!authData) {
            showError('Ошибка аутентификации');
            return;
        }
        
        AppState.user = authData.user;
        AppState.token = authData.access_token;
        AppState.tenant = tenantSlug;
        
        if (authData.user.consent_required) {
            await showConsentModal();
            return;
        }
        
        document.getElementById('loader').style.display = 'none';
        document.getElementById('app').style.display = 'block';
        
        setupGreeting();
        setupNavigation();
        updateBonusBadge();
        
        if (authData.user.role === 'customer') {
            await initCustomerView();
        }
        
        console.log('✅ Приложение готово');
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
        showError('Ошибка загрузки');
    }
}

function setupGreeting() {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
    const firstName = AppState.user?.first_name || 'друг';
    document.getElementById('greeting').textContent = `${greeting}, ${firstName}! ☕`;
}

function setupNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            showView(view);
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            haptic();
        });
    });
}

function showView(viewName) {
    document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
    const view = document.getElementById(`${viewName}-view`);
    if (view) {
        view.style.display = 'block';
        AppState.currentView = viewName;
    }
}

function updateBonusBadge() {
    const points = AppState.user?.bonus_points || 0;
    document.getElementById('bonus-points').textContent = points;
}

function haptic(style = 'light') {
    if (TG.HapticFeedback) {
        TG.HapticFeedback.impactOccurred(style);
    }
}

function showError(message) {
    TG.showAlert(message);
}

function showSuccess(message) {
    TG.showPopup({
        title: 'Успешно! ✅',
        message: message,
        buttons: [{type: 'ok'}]
    });
}

async function showConsentModal() {
    try {
        const response = await API.get('/consent/check');
        
        if (!response.consent_required) return;
        
        const modal = document.getElementById('consent-modal');
        document.getElementById('consent-text').innerHTML = response.consent_text.replace(/\n/g, '<br>');
        
        modal.classList.add('active');
        modal.style.display = 'flex';
        
        document.getElementById('consent-agree-btn').onclick = async () => {
            await API.post('/consent/give', {
                consent_version: response.consent_version,
                ip_address: '0.0.0.0',
                user_agent: navigator.userAgent
            });
            
            modal.classList.remove('active');
            modal.style.display = 'none';
            showSuccess('Согласие получено!');
            location.reload();
        };
        
        document.getElementById('consent-decline-btn').onclick = () => {
            TG.showAlert('Без согласия мы не можем обрабатывать заказы.');
            TG.close();
        };
        
    } catch (error) {
        console.error('Ошибка consent:', error);
    }
}

window.addEventListener('DOMContentLoaded', initApp);
