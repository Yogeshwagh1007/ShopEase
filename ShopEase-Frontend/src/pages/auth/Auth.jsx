import React, { useState } from 'react';
import { useStore } from '../../context/Store';
import { authAPI } from '../../services/api';

export default function Auth() {
    const s = useStore();
    const signup = s.page === 'signup';

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);

        const data = new FormData(e.currentTarget);

        const email = String(data.get('email')).trim();
        const password = String(data.get('password'));

        try {
            if (signup) {
                await authAPI.signup({
                    name: String(data.get('name')).trim(),
                    email,
                    password
                });

                s.flash('Account created. Please login.');
                s.go('login');
            } else {
                const response = await authAPI.login({
                    email,
                    password
                });

                sessionStorage.setItem('token', response.token);
                sessionStorage.setItem('role', response.role);
                sessionStorage.setItem('userId', response.userId);

                const name = response.name || email.split('@')[0];

                s.setUser(name);

                if (!s.users.includes(name)) {
                    s.setUsers(v => [...v, name]);
                }

                s.flash('Login successful');

                if (response.role === 'ADMIN') {
                    s.go('admin');
                } else {
                    s.go('profile');
                }
            }
        } catch (err) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="card narrow auth">
            <h2>{signup ? 'Create Account' : 'Welcome Back'}</h2>

            <p>
                {signup
                    ? 'Join ShopEase'
                    : 'Sign in to your account'}
            </p>

            <form onSubmit={handleSubmit}>
                {signup && (
                    <label>
                        Full Name
                        <input name="name" required />
                    </label>
                )}

                <label>
                    Email
                    <input type="email" name="email" required />
                </label>

                <label>
                    Password
                    <input
                        type="password"
                        name="password"
                        minLength={signup ? 8 : 1}
                        required
                    />
                </label>

                {error && (
                    <p style={{ color: 'red' }}>{error}</p>
                )}

                <button
                    className="btn blue full"
                    disabled={loading}
                >
                    {loading
                        ? 'Please wait...'
                        : signup
                        ? 'Sign Up'
                        : 'Sign In'}
                </button>
            </form>

            <button
                className="link"
                onClick={() => {
                    setError('');
                    s.go(signup ? 'login' : 'signup');
                }}
            >
                {signup
                    ? 'Already have an account? Login'
                    : 'New here? Create account'}
            </button>
        </div>
    );
}