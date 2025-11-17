// coffee-ai-webapp/public/js/owner.js

async function initOwnerView() {
    try {
        console.log('📊 Owner View...');
        await loadDashboard();
        setInterval(loadDashboard, 30000);
    } catch (error) {
        console.error('Ошибка Owner:', error);
    }
}

async function loadDashboard() {
    try {
        const data = await API.get('/owner/dashboard');
        renderDashboard(data);
    } catch (error) {
        console.error('Ошибка дашборда:', error);
    }
}

function renderDashboard(data) {
    document.getElementById('revenue-today').textContent = `${Math.round(data.revenue_today)} ₽`;
    document.getElementById('orders-today').textContent = data.orders_today;
}
