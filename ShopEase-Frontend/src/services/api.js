// const API_URL = 'http://localhost:8090';

// export async function apiRequest(endpoint, options = {}) {
//     const token = sessionStorage.getItem('token');

//     const response = await fetch(`${API_URL}${endpoint}`, {
//         ...options,
//         headers: {
//             'Content-Type': 'application/json',
//             ...(token ? { Authorization: `Bearer ${token}` } : {}),
//             ...options.headers
//         }
//     });

//     if (!response.ok) {
//         throw new Error(`API Error: ${response.status}`);
//     }

//     // Handle empty responses, including DELETE 204
//     if (response.status === 204) {
//         return null;
//     }

//     const text = await response.text();

//     return text ? JSON.parse(text) : null;
// }

// export const authAPI = {
//     signup: data => apiRequest('/api/auth/signup', {
//         method: 'POST',
//         body: JSON.stringify(data)
//     }),

//     login: data => apiRequest('/api/auth/login', {
//         method: 'POST',
//         body: JSON.stringify(data)
//     })
// };

// export const productAPI = {
//     getAll: () => apiRequest('/api/products'),

//     create: data => apiRequest('/api/products', {
//         method: 'POST',
//         body: JSON.stringify(data)
//     }),

//     update: (id, data) => apiRequest(`/api/products/${id}`, {
//         method: 'PUT',
//         body: JSON.stringify(data)
//     }),

//     delete: id => apiRequest(`/api/products/${id}`, {
//         method: 'DELETE'
//     })
// };

// export const cartAPI = {
//     getAll: () => apiRequest('/api/cart'),

//     add: data => apiRequest('/api/cart', {
//         method: 'POST',
//         body: JSON.stringify(data)
//     }),

//     update: (id, data) => apiRequest(`/api/cart/${id}`, {
//         method: 'PUT',
//         body: JSON.stringify(data)
//     }),

//     delete: id => apiRequest(`/api/cart/${id}`, {
//         method: 'DELETE'
//     })
// };

// export const orderAPI = {
//     getAll: () => apiRequest('/api/orders'),

//     getAllAdmin: () => apiRequest('/api/orders/admin/all'),

//     place: data => apiRequest('/api/orders/place', {
//         method: 'POST',
//         body: JSON.stringify(data)
//     })
// };
// export const inventoryAPI = {

//     getByProduct: productId =>
//         apiRequest(`/api/inventory/product/${productId}`),

//     create: data =>
//         apiRequest('/api/inventory', {
//             method: 'POST',
//             body: JSON.stringify(data)
//         }),

//     update: (id, data) =>
//         apiRequest(`/api/inventory/${id}`, {
//             method: 'PUT',
//             body: JSON.stringify(data)
//         }),

//     check: (productId, quantity) =>
//         apiRequest(
//             `/api/inventory/check/${productId}?quantity=${quantity}`
//         )
// };

// export const userAPI = {
//     getAll: () => apiRequest('/api/admin/users'),

//     getById: id => apiRequest(`/api/admin/users/${id}`)
// };

// export const categoryAPI = {
//     getAll: () => apiRequest('/api/categories'),

//     getById: id => apiRequest(`/api/categories/${id}`),

//     create: data => apiRequest('/api/categories', {
//         method: 'POST',
//         body: JSON.stringify(data)
//     }),

//     update: (id, data) => apiRequest(`/api/categories/${id}`, {
//         method: 'PUT',
//         body: JSON.stringify(data)
//     }),

//     delete: id => apiRequest(`/api/categories/${id}`, {
//         method: 'DELETE'
//     })
// };

const API_URL = 'http://localhost:8090';

// Common API Request Function
export async function apiRequest(endpoint, options = {}) {
    const token = sessionStorage.getItem('token');

    // Login and Signup are public APIs
    const isPublicAuth =
        endpoint === '/api/auth/login' ||
        endpoint === '/api/auth/signup';

    const headers = {
        'Content-Type': 'application/json',

        // JWT only for protected APIs
        ...(!isPublicAuth && token
            ? { Authorization: `Bearer ${token}` }
            : {}),

        ...options.headers
    };

    // Never send an old JWT to login/signup
    if (isPublicAuth) {
        delete headers.Authorization;
        delete headers.authorization;
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });

        if (!response.ok) {
            const errorText = await response.text();

            console.error('API Error:', {
                endpoint,
                status: response.status,
                response: errorText
            });

            throw new Error(`API Error: ${response.status}`);
        }

        // Handle DELETE 204
        if (response.status === 204) {
            return null;
        }

        const text = await response.text();

        return text ? JSON.parse(text) : null;

    } catch (error) {
        console.error(`Request failed: ${endpoint}`, error);
        throw error;
    }
}

// ================= AUTH API =================

export const authAPI = {
    signup: data =>
        apiRequest('/api/auth/signup', {
            method: 'POST',
            body: JSON.stringify(data)
        }),

    login: data =>
        apiRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(data)
        })
};

// ================= PRODUCT API =================

export const productAPI = {
    getAll: () =>
        apiRequest('/api/products'),

    create: data =>
        apiRequest('/api/products', {
            method: 'POST',
            body: JSON.stringify(data)
        }),

    update: (id, data) =>
        apiRequest(`/api/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),

    delete: id =>
        apiRequest(`/api/products/${id}`, {
            method: 'DELETE'
        })
};

// ================= CART API =================

export const cartAPI = {
    getAll: () =>
        apiRequest('/api/cart'),

    add: data =>
        apiRequest('/api/cart', {
            method: 'POST',
            body: JSON.stringify(data)
        }),

    update: (id, data) =>
        apiRequest(`/api/cart/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),

    delete: id =>
        apiRequest(`/api/cart/${id}`, {
            method: 'DELETE'
        })
};

// ================= ORDER API =================

export const orderAPI = {
    getAll: () =>
        apiRequest('/api/orders'),

    getAllAdmin: () =>
        apiRequest('/api/orders/admin/all'),

    place: data =>
        apiRequest('/api/orders/place', {
            method: 'POST',
            body: JSON.stringify(data)
        })
};

// ================= INVENTORY API =================

export const inventoryAPI = {
    getByProduct: productId =>
        apiRequest(`/api/inventory/product/${productId}`),

    create: data =>
        apiRequest('/api/inventory', {
            method: 'POST',
            body: JSON.stringify(data)
        }),

    update: (id, data) =>
        apiRequest(`/api/inventory/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),

    check: (productId, quantity) =>
        apiRequest(
            `/api/inventory/check/${productId}?quantity=${quantity}`
        )
};

// ================= USER API =================

export const userAPI = {
    getAll: () =>
        apiRequest('/api/admin/users'),

    getById: id =>
        apiRequest(`/api/admin/users/${id}`)
};

// ================= CATEGORY API =================

export const categoryAPI = {
    getAll: () =>
        apiRequest('/api/categories'),

    getById: id =>
        apiRequest(`/api/categories/${id}`),

    create: data =>
        apiRequest('/api/categories', {
            method: 'POST',
            body: JSON.stringify(data)
        }),

    update: (id, data) =>
        apiRequest(`/api/categories/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),

    delete: id =>
        apiRequest(`/api/categories/${id}`, {
            method: 'DELETE'
        })
};