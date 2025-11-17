// coffee-ai-webapp/public/js/i18n.js

const translations = {
    ru: {
        greeting: { morning: 'Доброе утро', afternoon: 'Добрый день' },
        menu: { title: 'Меню', all: 'Все' },
        cart: { checkout: 'Оформить заказ' }
    },
    en: {
        greeting: { morning: 'Good morning', afternoon: 'Good afternoon' },
        menu: { title: 'Menu', all: 'All' },
        cart: { checkout: 'Checkout' }
    }
};

function t(key) {
    const lang = AppState.language || 'ru';
    const keys = key.split('.');
    let value = translations[lang];
    for (const k of keys) value = value?.[k];
    return value || key;
}
