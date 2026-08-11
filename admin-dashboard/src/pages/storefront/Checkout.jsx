// src/pages/storefront/Checkout.jsx
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { toast, Toaster } from 'react-hot-toast';
import api from '../../utils/api';

const Checkout = () => {
    const [shippingAddress, setShippingAddress] = useState('');
    const [cart, setCart] = useState({ items: [], cartTotal: '0.00' });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCartSummary = async () => {
            try {
                const res = await api.get('/cart');
                if (res.data.items.length === 0) {
                    navigate('/cart'); // Redirect if cart is empty
                }
                setCart(res.data);
            } catch (err) {
                setError('Failed to load order summary');
            } finally {
                setLoading(false);
            }
        };
        fetchCartSummary();
    }, [navigate]);

    const handleCheckoutSubmit = async (e) => {
        e.preventDefault();
        if (!shippingAddress.trim()) {
            toast.error('Please provide a valid shipping address');
            return;
        }

        try {
            setSubmitting(true);
            const res = await api.post('/orders/checkout', {
                shipping_address: shippingAddress
            });

            toast.success('Order placed successfully!');
            setTimeout(() => {
                navigate('/'); // Redirect to home or order success confirmation page
            }, 1500);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Checkout failed');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="border" variant="primary" className="mb-3" />
                <h5 className="text-muted fw-semibold">Preparing secure checkout...</h5>
            </div>
        );
    }

    if (error) return <Container className="py-5"><Alert variant="danger">{error}</Alert></Container>;

    return (
        <Container className="py-5">
            <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
            <h2 className="fw-bold mb-4">Secure Checkout</h2>

            <Row className="g-4">
                <Col lg={7}>
                    <Card className="border-0 shadow-sm rounded-4 p-4">
                        <h4 className="fw-bold mb-3"><i className="bi bi-geo-alt me-2 text-primary"></i>Shipping Address</h4>
                        <Form onSubmit={handleCheckoutSubmit}>
                            <Form.Group className="mb-4">
                                <Form.Label className="fw-semibold text-dark">Street Address, City, State, Zip Code *</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={4}
                                    value={shippingAddress}
                                    onChange={(e) => setShippingAddress(e.target.value)}
                                    placeholder="Enter your complete delivery address..."
                                    required
                                    className="shadow-sm"
                                />
                            </Form.Group>

                            <Button
                                variant="primary"
                                type="submit"
                                size="lg"
                                className="w-100 fw-semibold shadow-sm rounded-pill py-3"
                                disabled={submitting}
                            >
                                {submitting ? <Spinner size="sm" animation="border" /> : `Place Order ($${cart.cartTotal})`}
                            </Button>
                        </Form>
                    </Card>
                </Col>

                <Col lg={5}>
                    <Card className="border-0 shadow-sm rounded-4 p-4 bg-light">
                        <h4 className="fw-bold mb-3">Order Review</h4>
                        <div className="d-flex flex-column gap-3 mb-4" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            {cart.items.map((item) => (
                                <div key={item.cart_item_id} className="d-flex justify-content-between align-items-center bg-white p-3 rounded-3 shadow-sm">
                                    <div>
                                        <span className="fw-bold text-dark d-block">{item.name}</span>
                                        <span className="text-muted small">Qty: {item.quantity}</span>
                                    </div>
                                    <span className="fw-semibold text-primary">${item.total_price}</span>
                                </div>
                            ))}
                        </div>
                        <hr />
                        <div className="d-flex justify-content-between fw-bold fs-5">
                            <span>Total Payable:</span>
                            <span className="text-primary">${cart.cartTotal}</span>
                        </div>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Checkout;