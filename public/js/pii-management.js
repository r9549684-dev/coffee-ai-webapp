// coffee-ai-webapp/public/js/pii-management.js

async function loadPIIStatistics() {
    try {
        const data = await API.get('/pii/statistics');
        renderPIIStats(data);
    } catch (error) {
        console.error('Ошибка статистики ПДн:', error);
    }
}

function renderPIIStats(data) {
    console.log('PII Stats:', data);
}
