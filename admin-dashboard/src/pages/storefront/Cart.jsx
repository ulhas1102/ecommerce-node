// src/pages/storefront/Cart.jsx
import { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Table, Button, Spinner, Alert, Image } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { toast, Toaster } from 'react-hot-toast';
import api from '../../utils/api';

const Cart = () => {
    const [cart, setCart] = useState({ items: [], cartTotal: '0.00' });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const navigate = useNavigate();

    const imageBaseUrl = 'http://localhost:5000';

    const fetchCart = useCallback(async (isInitial = false) => {
        try {
            if (isInitial) setLoading(true);
            const res = await api.get('/cart');
            // Ensure data structure matches { items: [], cartTotal: '0.00' }
            const responseData = res.data;
            setCart({
                items: Array.isArray(responseData) ? responseData : (responseData.items || []),
                cartTotal: responseData.cartTotal || responseData.total || '0.00'
            });
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load shopping cart');
        } finally {
            if (isInitial) setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCart(true);
    }, [fetchCart]);

    const handleQuantityChange = async (cartItemId, newQty) => {
        if (newQty < 1) return;
        try {
            setUpdatingId(cartItemId);
            await api.put(`/cart/update/${cartItemId}`, { quantity: newQty });

            // Re-fetch cart data silently in background
            await fetchCart(false);

            // Notify Navbar and other components to update badge count instantly
            window.dispatchEvent(new Event('cartUpdated'));

            toast.success('Cart updated');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update quantity');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleRemoveItem = async (cartItemId) => {
        try {
            setUpdatingId(cartItemId);
            await api.delete(`/cart/remove/${cartItemId}`);

            // Re-fetch cart data silently in background
            await fetchCart(false);

            // Notify Navbar and other components to update badge count instantly
            window.dispatchEvent(new Event('cartUpdated'));

            toast.success('Item removed from cart');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to remove item');
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) {
        return (
            <div className="d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="border" variant="primary" className="mb-3" />
                <h5 className="text-muted fw-semibold">Loading your cart...</h5>
            </div>
        );
    }

    if (error) {
        return <Container className="py-5"><Alert variant="danger">{error}</Alert></Container>;
    }

    return (
        <Container className="py-5">
            <Toaster position="top-right" toastOptions={{ duration: 2500 }} />
            <h2 className="fw-bold mb-4">Shopping Cart</h2>

            {cart.items.length === 0 ? (
                <div className="text-center py-5 bg-white rounded-4 shadow-sm border p-5">
                    <i className="bi bi-cart-x fs-1 text-muted opacity-50 mb-3 d-block"></i>
                    <h4 className="fw-bold text-dark">Your cart is empty</h4>
                    <p className="text-muted mb-4">Looks like you haven't added anything to your cart yet.</p>
                    <Button as={Link} to="/shop" variant="primary" className="px-4 fw-semibold rounded-pill">
                        Start Shopping
                    </Button>
                </div>
            ) : (
                <Row className="g-4">
                    <Col lg={8}>
                        <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
                            <Table hover responsive className="mb-0 align-middle">
                                <thead className="bg-light">
                                    <tr>
                                        <th className="py-3 px-4">Product</th>
                                        <th className="py-3 text-center">Quantity</th>
                                        <th className="py-3 text-end">Subtotal</th>
                                        <th className="py-3 text-end px-4">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {cart.items.map((item) => (
                                        <tr key={item.cart_item_id || item.id}>
                                            <td className="py-3 px-4">
                                                <div className="d-flex align-items-center">
                                                    <Image
                                                        src={item.image_url ? `${imageBaseUrl}${item.image_url}` : 'https://via.placeholder.com/80'}
                                                        alt={item.name}
                                                        width={60}
                                                        height={60}
                                                        rounded
                                                        className="border me-3 object-fit-cover shadow-sm"
                                                    />
                                                    <div>
                                                        <span className="fw-bold text-dark d-block">{item.name}</span>
                                                        {item.variation && (
                                                            <span className="text-muted small">
                                                                {item.variation.name}: {item.variation.value}
                                                            </span>
                                                        )}
                                                        <span className="text-muted small d-block">Unit: ${item.unit_price || item.price}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 text-center" style={{ width: '150px' }}>
                                                <div className="d-flex align-items-center justify-content-center gap-2">
                                                    <Button
                                                        variant="outline-secondary"
                                                        size="sm"
                                                        disabled={item.quantity <= 1 || updatingId === (item.cart_item_id || item.id)}
                                                        onClick={() => handleQuantityChange(item.cart_item_id || item.id, item.quantity - 1)}
                                                    >
                                                        -
                                                    </Button>
                                                    <span className="fw-bold px-2">{item.quantity}</span>
                                                    <Button
                                                        variant="outline-secondary"
                                                        size="sm"
                                                        disabled={updatingId === (item.cart_item_id || item.id)}
                                                        onClick={() => handleQuantityChange(item.cart_item_id || item.id, item.quantity + 1)}
                                                    >
                                                        +
                                                    </Button>
                                                </div>
                                            </td>
                                            <td className="py-3 text-end fw-bold text-dark">${item.total_price || (item.quantity * (item.unit_price || item.price)).toFixed(2)}</td>
                                            <td className="py-3 text-end px-4">
                                                <Button
                                                    variant="light"
                                                    size="sm"
                                                    className="text-danger shadow-sm"
                                                    disabled={updatingId === (item.cart_item_id || item.id)}
                                                    onClick={() => handleRemoveItem(item.cart_item_id || item.id)}
                                                    title="Remove item"
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Card>
                    </Col>

                    <Col lg={4}>
                        <Card className="border-0 shadow-sm rounded-4 p-4 bg-white">
                            <h4 className="fw-bold mb-4">Order Summary</h4>
                            <div className="d-flex justify-content-between mb-3 text-muted">
                                <span>Subtotal</span>
                                <span className="fw-semibold text-dark">${cart.cartTotal}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-3 text-muted">
                                <span>Shipping</span>
                                <span className="text-success fw-semibold">Calculated at checkout</span>
                            </div>
                            <hr />
                            <div className="d-flex justify-content-between mb-4">
                                <span className="fw-bold fs-5 text-dark">Total</span>
                                <span className="fw-bold fs-4 text-primary">${cart.cartTotal}</span>
                            </div>
                            <Button
                                variant="primary"
                                size="lg"
                                className="w-100 fw-semibold shadow-sm rounded-pill py-3"
                                onClick={() => navigate('/checkout')}
                            >
                                Proceed to Checkout
                            </Button>
                        </Card>
                    </Col>
                </Row>
            )}
        </Container>
    );
};

export default Cart;