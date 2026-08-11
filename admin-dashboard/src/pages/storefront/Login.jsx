// src/pages/storefront/Login.jsx
import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { toast, Toaster } from 'react-hot-toast';
import api from '../../utils/api';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            setLoading(true);
            const res = await api.post('/auth/login', formData);

            // Save user info to local storage for ProtectedRoute checks
            localStorage.setItem('user', JSON.stringify(res.data.user));

            toast.success(`Welcome back, ${res.data.user.name}!`);

            // Role-based redirect
            setTimeout(() => {
                if (res.data.user.role === 'admin') {
                    navigate('/admin/dashboard');
                } else {
                    navigate('/shop');
                }
            }, 1000);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="py-5" style={{ maxWidth: '500px' }}>
            <Toaster position="top-right" toastOptions={{ duration: 2500 }} />
            <Card className="border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
                <div className="text-center mb-4">
                    <h3 className="fw-bold text-dark">Welcome Back</h3>
                    <p className="text-muted small">Sign in to access your account, orders, and cart.</p>
                </div>

                {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold text-dark small">Email Address</Form.Label>
                        <Form.Control
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="name@example.com"
                            required
                            className="shadow-sm"
                        />
                    </Form.Group>

                    <Form.Group className="mb-4">
                        <Form.Label className="fw-semibold text-dark small">Password</Form.Label>
                        <Form.Control
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            required
                            className="shadow-sm"
                        />
                    </Form.Group>

                    <Button
                        variant="primary"
                        type="submit"
                        className="w-100 fw-semibold shadow-sm rounded-pill py-2 mb-3"
                        disabled={loading}
                    >
                        {loading ? <Spinner size="sm" animation="border" /> : 'Sign In'}
                    </Button>

                    <div className="text-center text-muted small">
                        Don't have an account? <Link to="/register" className="text-primary fw-semibold text-decoration-none">Register here</Link>
                    </div>
                </Form>
            </Card>
        </Container>
    );
};

export default Login;