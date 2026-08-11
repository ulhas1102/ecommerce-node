import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Button, Card, Container, Alert, Spinner } from 'react-bootstrap';
import api from '../../utils/api';

const Login = () => {
    // UI State: Toggle between Login and Register
    const [isLoginView, setIsLoginView] = useState(true);

    // Form State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Determine the endpoint and payload based on the current view
            const endpoint = isLoginView ? '/auth/login' : '/auth/register';
            const payload = isLoginView ? { email, password } : { name, email, password };

            const response = await api.post(endpoint, payload);
            const user = response.data.user; // Get the user object from our backend

            // Save basic user info to localStorage
            localStorage.setItem('user', JSON.stringify(user));

            // Smart Redirect based on Role
            if (user.role === 'admin') {
                localStorage.setItem('isAdminAuth', 'true');
                navigate('/admin');
            } else {
                // Regular customers go to the storefront home page
                navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Helper to switch views and clear errors
    const toggleView = () => {
        setIsLoginView(!isLoginView);
        setError(null);
        setPassword('');
    };

    return (
        <div className="vh-100 d-flex align-items-center justify-content-center bg-light">
            <Container className="d-flex justify-content-center">
                <Card className="shadow border-0 rounded-4" style={{ width: '100%', maxWidth: '420px' }}>
                    <Card.Body className="p-5">
                        <div className="text-center mb-4">
                            <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                                <i className={`bi ${isLoginView ? 'bi-person-badge' : 'bi-person-plus'} fs-2`}></i>
                            </div>
                            <h3 className="fw-bold text-dark mb-1">
                                {isLoginView ? 'Welcome Back' : 'Create an Account'}
                            </h3>
                            <p className="text-muted small">
                                {isLoginView ? 'Sign in to access your account' : 'Join us to track orders and save your cart'}
                            </p>
                        </div>

                        {error && <Alert variant="danger" className="text-center py-2 fw-semibold border-0 shadow-sm">{error}</Alert>}

                        <Form onSubmit={handleSubmit}>
                            {/* Only show Name field if registering */}
                            {!isLoginView && (
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-semibold text-dark small">Full Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="e.g. John Doe"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required={!isLoginView}
                                        className="py-2 bg-light border-light-subtle"
                                    />
                                </Form.Group>
                            )}

                            <Form.Group className="mb-3">
                                <Form.Label className="fw-semibold text-dark small">Email Address</Form.Label>
                                <Form.Control
                                    type="email"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="py-2 bg-light border-light-subtle"
                                />
                            </Form.Group>

                            <Form.Group className="mb-4">
                                <div className="d-flex justify-content-between align-items-center mb-1">
                                    <Form.Label className="fw-semibold text-dark small mb-0">Password</Form.Label>
                                    {isLoginView && (
                                        <Link to="#" className="text-decoration-none small text-primary fw-semibold">Forgot?</Link>
                                    )}
                                </div>
                                <Form.Control
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="py-2 bg-light border-light-subtle"
                                />
                            </Form.Group>

                            <Button variant="primary" type="submit" className="w-100 py-2 fw-bold shadow-sm" disabled={loading}>
                                {loading ? <Spinner size="sm" animation="border" /> : (isLoginView ? 'Sign In' : 'Create Account')}
                            </Button>
                        </Form>

                        <div className="mt-4 text-center">
                            <p className="text-muted small mb-0">
                                {isLoginView ? "Don't have an account? " : "Already have an account? "}
                                <span
                                    className="text-primary fw-bold"
                                    style={{ cursor: 'pointer' }}
                                    onClick={toggleView}
                                >
                                    {isLoginView ? 'Sign up' : 'Log in'}
                                </span>
                            </p>
                        </div>

                    </Card.Body>
                </Card>
            </Container>
        </div>
    );
};

export default Login;