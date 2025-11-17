// coffee-ai-webapp/public/js/api.js

const API = {
    baseUrl: window.APP_CONFIG?.API_BASE_URL || '/api',
    
    async call(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (window.AppState?.token) {
            headers['Authorization'] = `Bearer ${window.AppState.token}`;
        }
        
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                ...options,
                headers
            });
            
            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.error || `HTTP ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error(`API Error ${endpoint}:`, error);
            throw error;
        }
    },
    
    async get(endpoint, params = {}) {
        const query = new URLSearchParams(params).toString();
        const url = query ? `${endpoint}?${query}` : endpoint;
        return this.call(url, { method: 'GET' });
    },
    
    async post(endpoint, data = {}) {
        return this.call(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};

window.apiCall = (endpoint, options) => API.call(endpoint, options);
