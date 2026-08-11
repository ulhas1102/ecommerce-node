// src/pages/storefront/AccountOrders.jsx
import { useState, useEffect } from 'react';
import { Container, Card, Table, Badge, Spinner, Alert } from 'react-bootstrap';
import api from '../../utils/api';

const getStatusBadge = (status) => {
    const s = status?.toLowerCase() || '';
    if (s === 'shipped' || s === 'delivered') return <Badge bg="success" className="bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill">{(status || '').toUpperCase()}</Badge>;
    if (s === 'processing') return <Badge bg="info" className="bg-opacity-10 text-info border border-info border-opacity-25 px-3 py-2 rounded-pill">{(status || '').toUpperCase()}</Badge>;
    if (s === 'cancelled') return <Badge bg="danger" className="bg-opacity-10 text-danger border border-danger border-opacity-25 px-3 py-2 rounded-pill">{(status || '').toUpperCase()}</Badge>;
    return <Badge bg="warning" className="bg-opacity-10 text-warning border border-warning border-opacity-25 px-3 py-2 rounded-pill">{(status || 'PENDING').toUpperCase()}</Badge>;
};

const AccountOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMyOrders = async () => {
            try {
                // Updated to match the '/my-orders' endpoint defined in orderRoutes.js
                const res = await api.get('/orders/my-orders');
                setOrders(res.data);
            } catch (err) {
                setError('Failed to load your order history');
            } finally {
                setLoading(false);
            }
        };
        fetchMyOrders();
    }, []);

    if (loading) {
        return (
            <div className="d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="border" variant="primary" className="mb-3" />
                <h5 className="text-muted fw-semibold">Loading orders...</h5>
            </div>
        );
    }

    if (error) return <Container className="py-5"><Alert variant="danger">{error}</Alert></Container>;

    return (
        <Container className="py-5">
            <h2 className="fw-bold mb-4">My Order History</h2>

            {orders.length === 0 ? (
                <div className="text-center py-5 bg-white rounded-4 shadow-sm border p-5">
                    <i className="bi bi-receipt fs-1 text-muted opacity-50 mb-3 d-block"></i>
                    <h4 className="fw-bold text-dark">No orders found</h4>
                    <p className="text-muted mb-0">You haven't placed any orders yet.</p>
                </div>
            ) : (
                <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
                    <Table hover responsive className="mb-0 align-middle">
                        <thead className="bg-light">
                            <tr>
                                <th className="py-3 px-4">Order ID</th>
                                <th className="py-3">Date</th>
                                <th className="py-3">Total Amount</th>
                                <th className="py-3">Status</th>
                                <th className="py-3 px-4 text-end">Shipping Address</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr key={order.id}>
                                    <td className="py-3 px-4 fw-bold text-dark">#{order.id}</td>
                                    <td className="py-3 text-muted small">
                                        {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td className="py-3 fw-bold text-dark">${parseFloat(order.total_amount).toFixed(2)}</td>
                                    <td className="py-3">{getStatusBadge(order.status)}</td>
                                    <td className="py-3 px-4 text-end text-muted small text-truncate" style={{ maxWidth: '250px' }} title={order.shipping_address}>
                                        {order.shipping_address}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Card>
            )}
        </Container>
    );
};

export default AccountOrders;