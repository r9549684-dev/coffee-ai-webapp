// coffee-ai-webapp/public/js/customer.js

let menuItems = [];

async function initCustomerView() {
    try {
        console.log('☕ Customer View...');
        await loadMenu();
        setupQuickActions();
        setupCart();
    } catch (error) {
        console.error('Ошибка Customer View:', error);
    }
}

async function loadMenu() {
    const data = await API.get('/menu/');
    menuItems = data;
    
    const categories = [...new Set(data.map(item => item.category).filter(Boolean))];
    
    renderCategories(categories);
    renderMenu();
    
    console.log(`✅ Загружено ${menuItems.length} позиций`);
}

function renderCategories(categories) {
    const container = document.getElementById('categories');
    
    const html = categories.map(cat => `
        <button class="category-chip" data-category="${cat}">${cat}</button>
    `).join('');
    
    container.innerHTML = `
        <button class="category-chip active" data-category="all">Все</button>
        ${html}
    `;
    
    container.querySelectorAll('.category-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            container.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            const category = chip.dataset.category;
            renderMenu(category === 'all' ? null : category);
            haptic();
        });
    });
}

function renderMenu(filterCategory = null) {
    const container = document.getElementById('menu');
    
    let items = filterCategory 
        ? menuItems.filter(item => item.category === filterCategory)
        : menuItems;
    
    const html = items.map(item => `
        <div class="menu-item">
            <img src="${item.image_url || 'assets/placeholder.jpg'}" 
                 alt="${item.name}" 
                 class="menu-item-image">
            <div class="menu-item-info">
                <div class="menu-item-name">${item.name}</div>
                <div class="menu-item-price">${Math.round(item.price_cents / 100)} ₽</div>
            </div>
            <button class="btn-add" onclick="addToCart('${item.id}')">+</button>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

function addToCart(itemId) {
    haptic('medium');
    AppState.cart[itemId] = (AppState.cart[itemId] || 0) + 1;
    updateCartUI();
}

function updateCartUI() {
    const itemCount = Object.keys(AppState.cart).length;
    const total = Object.entries(AppState.cart).reduce((sum, [id, qty]) => {
        const item = menuItems.find(i => i.id === id);
        return sum + (item ? item.price_cents * qty : 0);
    }, 0);
    
    const cartBar = document.getElementById('cart-bar');
    
    if (itemCount === 0) {
        cartBar.style.display = 'none';
    } else {
        cartBar.style.display = 'flex';
        document.getElementById('cart-count').textContent = itemCount;
        document.getElementById('cart-total').textContent = Math.round(total / 100);
    }
}

function setupQuickActions() {
    document.getElementById('usual-order-btn').addEventListener('click', () => {
        haptic();
        TG.showAlert('Функция в разработке');
    });
    
    document.getElementById('bonus-btn').addEventListener('click', () => {
        haptic();
        const points = AppState.user?.bonus_points || 0;
        TG.showPopup({
            title: 'Ваши бонусы',
            message: `У вас ${points} бонусов! 🎁`,
            buttons: [{type: 'ok'}]
        });
    });
}

function setupCart() {
    document.getElementById('checkout-btn').addEventListener('click', checkout);
}

async function checkout() {
    haptic('medium');
    
    const items = Object.entries(AppState.cart).map(([id, qty]) => ({
        menu_item_id: id,
        quantity: qty
    }));
    
    if (items.length === 0) {
        showError('Корзина пуста');
        return;
    }
    
    try {
        const order = await API.post('/orders/create', { items });
        
        AppState.cart = {};
        updateCartUI();
        renderMenu();
        
        showSuccess(`Заказ создан! Сумма: ${Math.round(order.total_cents / 100)}₽`);
        
    } catch (error) {
        showError('Ошибка оформления заказа');
    }
}
