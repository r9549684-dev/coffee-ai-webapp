// coffee-ai-webapp/public/js/auth.js

async function authenticate(tgUser, tenantSlug) {
    try {
        console.log('🔐 Аутентификация...');
        
        const response = await API.post('/auth/telegram', {
            telegram_id: tgUser.id,
            first_name: tgUser.first_name,
            last_name: tgUser.last_name,
            username: tgUser.username,
            auth_date: Math.floor(Date.now() / 1000),
            hash: window.Telegram.WebApp.initDataUnsafe.hash || 'dummy',
            tenant_slug: tenantSlug
        });
        
        console.log('✅ Аутентификация успешна');
        return response;
        
    } catch (error) {
        console.error('❌ Ошибка аутентификации:', error);
        return null;
    }
}
