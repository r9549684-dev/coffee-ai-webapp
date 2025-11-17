// coffee-ai-webapp/public/js/barista.js

let orderQueue = [];

async function initBaristaView() {
    try {
        console.log('👨‍🍳 Barista View...');
        await loadOrderQueue();
        setInterval(loadOrderQueue, 10000);
    } catch (error) {
        console.error('Ошибка Barista:', error);
    }
}

async function loadOrderQueue() {
    try {
        const data = await API.get('/barista/queue');
        orderQueue = data;
        renderOrderQueue();
        document.getElementById('queue-count').textContent = data.length;
    } catch (error) {
        console.error('Ошибка загрузки очереди:', error);
    }
}

function renderOrderQueue() {
    const container = document.getElementById('order-queue');
    
    if (orderQueue.length === 0) {
        container.innerHTML = '<div class="empty-state">Пока нет заказов</div>';
        return;
    }
    
    const html = orderQueue.map(order => `
        <div class="order-card">
            <div class="order-header">
                <strong>Заказ #${order.id.slice(0, 8)}</strong>
                <span class="order-age">${order.age_minutes || 0} мин</span>
            </div>
            <div class="order-total">Сумма: ${order.total}₽</div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}
