// src/pages/admin/Orders.js
import { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Card, Button, Table, Badge, Modal, Form, InputGroup,
    Spinner, Alert, Container, Dropdown, Row, Col
} from 'react-bootstrap';
import { toast, Toaster } from 'react-hot-toast';
import api from '../../utils/api';

// ---------- Pro Theme Helpers ----------
const getStatusBadge = (status) => {
    const s = status?.toLowerCase() || '';
    if (s === 'shipped' || s === 'delivered') return <Badge bg="success" className="bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill">{(status || '').toUpperCase()}</Badge>;
    if (s === 'processing') return <Badge bg="info" className="bg-opacity-10 text-info border border-info border-opacity-25 px-3 py-2 rounded-pill">{(status || '').toUpperCase()}</Badge>;
    if (s === 'cancelled') return <Badge bg="danger" className="bg-opacity-10 text-danger border border-danger border-opacity-25 px-3 py-2 rounded-pill">{(status || '').toUpperCase()}</Badge>;
    return <Badge bg="warning" className="bg-opacity-10 text-warning border border-warning border-opacity-25 px-3 py-2 rounded-pill">{(status || 'PENDING').toUpperCase()}</Badge>;
};

const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
};

const getInitials = (name, email) => {
    const str = name || email || 'Customer';
    return str.charAt(0).toUpperCase();
};

// ---------- Subcomponents ----------
const OrderTableRow = ({ order, onView, onStatusChange, onDelete }) => {
    const canChangeStatus = order.status !== 'cancelled' && order.status !== 'delivered';
    const customerIdentifier = order.user_name || order.user_email || `User #${order.user_id}`;

    return (
        <tr style={{ transition: 'background-color 0.2s ease' }} className="align-middle">
            <td className="px-4 py-3 fw-bold text-dark">#{order.id}</td>
            <td className="py-3">
                <div className="d-flex align-items-center">
                    <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3 shadow-sm" style={{ width: '38px', height: '38px', fontSize: '1rem', fontWeight: 'bold' }}>
                        {getInitials(order.user_name, order.user_email)}
                    </div>
                    <div>
                        <span className="fw-semibold text-dark d-block">{customerIdentifier}</span>
                        {order.user_email && order.user_name && <span className="text-muted small">{order.user_email}</span>}
                    </div>
                </div>
            </td>
            <td className="py-3 fw-bold text-dark fs-6">${parseFloat(order.total_amount).toFixed(2)}</td>
            <td className="py-3">{getStatusBadge(order.status)}</td>
            <td className="py-3 text-muted small">{formatDate(order.created_at)}</td>
            <td className="py-3 text-end px-4">
                <Button variant="light" size="sm" className="me-2 text-primary shadow-sm" onClick={() => onView(order.id)} title="View Details">
                    <i className="bi bi-eye"></i>
                </Button>

                {canChangeStatus && (
                    <Dropdown as="span" className="d-inline">
                        <Dropdown.Toggle variant="light" size="sm" className="me-2 text-secondary shadow-sm">
                            <i className="bi bi-sliders"></i>
                        </Dropdown.Toggle>
                        {/* Added popperConfig to prevent layout clipping inside responsive tables */}
                        <Dropdown.Menu className="shadow border-0 rounded-3" popperConfig={{ strategy: 'fixed' }}>
                            <Dropdown.Header>Update Status</Dropdown.Header>
                            <Dropdown.Item onClick={() => onStatusChange(order.id, 'processing')}><i className="bi bi-box me-2 text-info"></i>Processing</Dropdown.Item>
                            <Dropdown.Item onClick={() => onStatusChange(order.id, 'shipped')}><i className="bi bi-truck me-2 text-primary"></i>Shipped</Dropdown.Item>
                            <Dropdown.Item onClick={() => onStatusChange(order.id, 'delivered')}><i className="bi bi-check-circle me-2 text-success"></i>Delivered</Dropdown.Item>
                            <Dropdown.Divider />
                            <Dropdown.Item className="text-danger fw-semibold" onClick={() => onStatusChange(order.id, 'cancelled')}><i className="bi bi-x-circle me-2"></i>Cancel Order</Dropdown.Item>
                        </Dropdown.Menu>
                    </Dropdown>
                )}

                <Button
                    variant="light" size="sm" className="text-danger shadow-sm"
                    onClick={() => onDelete(order)}
                    disabled={!canChangeStatus}
                    title={!canChangeStatus ? 'Cannot cancel delivered or cancelled order' : 'Delete/Cancel'}
                >
                    <i className="bi bi-trash"></i>
                </Button>
            </td>
        </tr>
    );
};

const OrderDetailModal = ({ show, onHide, order, loading }) => {
    return (
        <Modal show={show} onHide={onHide} size="lg" backdrop="static" centered>
            <Modal.Header closeButton className="border-0 pb-0">
                <Modal.Title className="fw-bold fs-4 d-flex align-items-center">
                    <i className="bi bi-receipt me-3 text-primary"></i>
                    Invoice #{order?.id || ''}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="px-4 py-4">
                {loading ? (
                    <div className="text-center py-5 d-flex flex-column align-items-center">
                        <Spinner animation="grow" variant="primary" className="mb-3" />
                        <span className="text-muted fw-semibold">Fetching invoice details...</span>
                    </div>
                ) : order ? (
                    <>
                        <div className="bg-light rounded-4 p-4 mb-4 border">
                            <Row>
                                <Col md={6} className="mb-3 mb-md-0">
                                    <h6 className="text-muted text-uppercase fw-bold" style={{ fontSize: '0.8rem', letterSpacing: '1px' }}>Customer Info</h6>
                                    <h5 className="fw-bold mb-1">{order.user_name || 'Guest Customer'}</h5>
                                    <p className="text-muted mb-0"><i className="bi bi-envelope me-2"></i>{order.user_email || 'No email provided'}</p>
                                </Col>
                                <Col md={6} className="text-md-end">
                                    <h6 className="text-muted text-uppercase fw-bold" style={{ fontSize: '0.8rem', letterSpacing: '1px' }}>Order Status</h6>
                                    <div className="mb-2">{getStatusBadge(order.status)}</div>
                                    <p className="text-muted mb-0"><i className="bi bi-calendar3 me-2"></i>{formatDate(order.created_at)}</p>
                                </Col>
                            </Row>
                        </div>

                        <h6 className="text-muted text-uppercase fw-bold mb-3" style={{ fontSize: '0.8rem', letterSpacing: '1px' }}>Shipping Address</h6>
                        <div className="d-flex align-items-start mb-4 p-3 bg-white border rounded-3 shadow-sm">
                            <i className="bi bi-geo-alt-fill text-danger fs-4 me-3 mt-1"></i>
                            <p className="mb-0 text-dark fw-medium lh-lg">
                                {order.shipping_address || 'No shipping address provided for this order.'}
                            </p>
                        </div>

                        <h6 className="text-muted text-uppercase fw-bold mb-3" style={{ fontSize: '0.8rem', letterSpacing: '1px' }}>Purchased Items</h6>
                        <div className="table-responsive border rounded-3 shadow-sm">
                            <Table hover borderless className="mb-0 align-middle">
                                <thead className="bg-light border-bottom">
                                    <tr>
                                        <th className="py-3 px-3">Product</th>
                                        <th className="py-3 text-center">Qty</th>
                                        <th className="py-3 text-end">Price</th>
                                        <th className="py-3 text-end px-3">Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.items?.length > 0 ? (
                                        order.items.map((item, idx) => (
                                            <tr key={idx} className="border-bottom">
                                                <td className="py-3 px-3 fw-semibold">
                                                    {item.product_name || `Product #${item.product_id}`}
                                                    {item.variation_name && <span className="text-muted small d-block">{item.variation_name}: {item.variation_value}</span>}
                                                </td>
                                                <td className="py-3 text-center fw-bold">{item.quantity}</td>
                                                <td className="py-3 text-end text-muted">${parseFloat(item.price).toFixed(2)}</td>
                                                <td className="py-3 text-end px-3 fw-bold text-dark">${(parseFloat(item.price) * item.quantity).toFixed(2)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="4" className="text-center py-4 text-muted">No items found in this order.</td></tr>
                                    )}
                                </tbody>
                                <tfoot>
                                    <tr className="bg-light">
                                        <td colSpan="3" className="text-end py-3 fw-bold text-uppercase" style={{ fontSize: '0.85rem', letterSpacing: '1px' }}>Total Amount:</td>
                                        <td className="text-end py-3 px-3 fw-bold fs-5 text-primary">${parseFloat(order.total_amount).toFixed(2)}</td>
                                    </tr>
                                </tfoot>
                            </Table>
                        </div>
                    </>
                ) : null}
            </Modal.Body>
            <Modal.Footer className="border-0 bg-light rounded-bottom-4">
                <Button variant="dark" className="px-4 shadow-sm" onClick={onHide}>Close Window</Button>
            </Modal.Footer>
        </Modal>
    );
};

const DeleteModal = ({ show, onHide, order, onConfirm, loading }) => {
    return (
        <Modal show={show} onHide={onHide} centered backdrop="static">
            <Modal.Body className="p-5 text-center">
                <div className="mb-4">
                    <i className="bi bi-exclamation-triangle-fill text-danger" style={{ fontSize: '4rem' }}></i>
                </div>
                <h4 className="fw-bold mb-3">Cancel Order #{order?.id}?</h4>
                <p className="text-muted mb-4">
                    Are you absolutely sure you want to cancel this order? This action will halt processing and cannot be reversed.
                </p>
                <div className="d-flex justify-content-center gap-3">
                    <Button variant="light" className="px-4 fw-semibold shadow-sm" onClick={onHide} disabled={loading}>
                        Keep Order
                    </Button>
                    <Button variant="danger" className="px-4 fw-semibold shadow-sm" onClick={onConfirm} disabled={loading}>
                        {loading ? <Spinner size="sm" animation="border" /> : 'Yes, Cancel It'}
                    </Button>
                </div>
            </Modal.Body>
        </Modal>
    );
};

// ---------- Main Component ----------
const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const [detailModal, setDetailModal] = useState({ show: false, order: null, loading: false });
    const [deleteModal, setDeleteModal] = useState({ show: false, order: null, loading: false });

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            const params = statusFilter !== 'all' ? { status: statusFilter } : {};
            const res = await api.get('/orders', { params });
            setOrders(res.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load orders');
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    const handleViewOrder = async (orderId) => {
        setDetailModal({ show: true, order: null, loading: true });
        try {
            const res = await api.get(`/orders/${orderId}`);
            setDetailModal({ show: true, order: res.data, loading: false });
        } catch {
            toast.error('Failed to load order details');
            setDetailModal({ show: false, order: null, loading: false });
        }
    };

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status: newStatus });
            toast.success(`Order status updated to ${newStatus}`);
            fetchOrders();
            if (detailModal.order?.id === orderId) {
                const res = await api.get(`/orders/${orderId}`);
                setDetailModal(prev => ({ ...prev, order: res.data }));
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Status update failed');
        }
    };

    const handleDeleteClick = (order) => {
        setDeleteModal({ show: true, order, loading: false });
    };

    const handleDeleteConfirm = async () => {
        const { order } = deleteModal;
        if (!order) return;
        setDeleteModal(prev => ({ ...prev, loading: true }));
        try {
            await api.delete(`/orders/${order.id}`);
            toast.success('Order cancelled successfully');
            setDeleteModal({ show: false, order: null, loading: false });
            fetchOrders();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Cancel failed');
            setDeleteModal(prev => ({ ...prev, loading: false }));
        }
    };

    const filteredOrders = useMemo(() => {
        if (!searchTerm) return orders;
        const lower = searchTerm.toLowerCase();
        return orders.filter(o =>
            o.id.toString().includes(lower) ||
            (o.user_name && o.user_name.toLowerCase().includes(lower)) ||
            (o.shipping_address && o.shipping_address.toLowerCase().includes(lower))
        );
    }, [orders, searchTerm]);

    if (loading) {
        return (
            <div className="d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="grow" variant="primary" className="mb-3" />
                <h5 className="text-muted fw-semibold">Loading orders...</h5>
            </div>
        );
    }

    if (error) {
        return <Alert variant="danger" className="shadow-sm border-0 m-4">{error}</Alert>;
    }

    return (
        <div className="pb-4">
            <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

            <div className="d-flex justify-content-between align-items-end mb-4">
                <div>
                    <h3 className="fw-bold text-dark mb-1">Order Management</h3>
                    <p className="text-muted mb-0">Track, manage, and update customer orders.</p>
                </div>
            </div>

            <Card className="shadow-sm border-0" style={{ borderRadius: '12px' }}>
                <Card.Header className="bg-white border-bottom py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3" style={{ borderTopLeftRadius: '12px', borderTopRightRadius: '12px' }}>
                    <div className="d-flex align-items-center gap-3">
                        <div className="bg-light rounded d-flex align-items-center px-3 py-2 border shadow-sm">
                            <i className="bi bi-funnel text-muted me-2"></i>
                            <select
                                className="bg-transparent border-0 text-dark fw-semibold"
                                style={{ outline: 'none', cursor: 'pointer' }}
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">All Statuses</option>
                                <option value="pending">Pending</option>
                                <option value="paid">paid</option>
                                <option value="shipped">Shipped</option>
                                {/* <option value="delivered">Delivered</option> */}
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                        <span className="text-muted small fw-semibold">
                            Showing <span className="text-primary">{filteredOrders.length}</span> orders
                        </span>
                    </div>

                    <InputGroup style={{ maxWidth: '350px' }} className="shadow-sm">
                        <InputGroup.Text className="bg-white border-end-0 text-muted">
                            <i className="bi bi-search"></i>
                        </InputGroup.Text>
                        <Form.Control
                            className="border-start-0 ps-0 bg-white"
                            placeholder="Search by order ID, customer name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ boxShadow: 'none' }}
                        />
                        {searchTerm && (
                            <Button variant="white" className="border border-start-0 text-muted" onClick={() => setSearchTerm('')}>
                                <i className="bi bi-x-lg"></i>
                            </Button>
                        )}
                    </InputGroup>
                </Card.Header>

                <Card.Body className="p-0">
                    {/* Added overflowY: 'visible' to prevent table clipping when dropdown opens */}
                    <div className="table-responsive" style={{ overflowY: 'visible' }}>
                        <Table hover className="mb-0 table-hover-custom align-middle">
                            <thead className="bg-light">
                                <tr>
                                    <th className="border-0 px-4 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>ORDER ID</th>
                                    <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>CUSTOMER</th>
                                    <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>TOTAL</th>
                                    <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>STATUS</th>
                                    <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>DATE</th>
                                    <th className="border-0 py-3 text-end px-4 text-muted fw-semibold" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5">
                                            <div className="text-muted d-flex flex-column align-items-center">
                                                <i className="bi bi-inbox fs-1 mb-2 opacity-50"></i>
                                                <span className="fw-semibold">No orders found matching your criteria.</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredOrders.map(order => (
                                        <OrderTableRow
                                            key={order.id}
                                            order={order}
                                            onView={handleViewOrder}
                                            onStatusChange={handleStatusChange}
                                            onDelete={handleDeleteClick}
                                        />
                                    ))
                                )}
                            </tbody>
                        </Table>
                    </div>
                </Card.Body>
            </Card>

            <OrderDetailModal
                show={detailModal.show}
                onHide={() => setDetailModal({ show: false, order: null, loading: false })}
                order={detailModal.order}
                loading={detailModal.loading}
            />

            <DeleteModal
                show={deleteModal.show}
                onHide={() => setDeleteModal({ show: false, order: null, loading: false })}
                order={deleteModal.order}
                onConfirm={handleDeleteConfirm}
                loading={deleteModal.loading}
            />
        </div>
    );
};

export default Orders;