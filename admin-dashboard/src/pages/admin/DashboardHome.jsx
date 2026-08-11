// src/pages/admin/DashboardHome.js
import { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Badge, Button, Spinner, Alert, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../../utils/api';

// ---------- Pro Theme Helpers ----------
const getStatusBadge = (status) => {
    const s = status?.toLowerCase() || '';
    if (s === 'shipped' || s === 'delivered') return <Badge bg="success" className="bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill">{(status || '').toUpperCase()}</Badge>;
    if (s === 'processing') return <Badge bg="info" className="bg-opacity-10 text-info border border-info border-opacity-25 px-3 py-2 rounded-pill">{(status || '').toUpperCase()}</Badge>;
    if (s === 'cancelled') return <Badge bg="danger" className="bg-opacity-10 text-danger border border-danger border-opacity-25 px-3 py-2 rounded-pill">{(status || '').toUpperCase()}</Badge>;
    return <Badge bg="warning" className="bg-opacity-10 text-warning border border-warning border-opacity-25 px-3 py-2 rounded-pill">{(status || 'PENDING').toUpperCase()}</Badge>;
};

const getInitials = (name, email) => {
    const str = name || email || 'Customer';
    return str.charAt(0).toUpperCase();
};

const DashboardHome = () => {
    // State
    const [stats, setStats] = useState({ revenue: '$0.00', orders: 0, products: 0, customers: 0 });
    const [orderStatusCounts, setOrderStatusCounts] = useState({ pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [greeting, setGreeting] = useState('');

    useEffect(() => {
        // Set dynamic time-based greeting
        const hour = new Date().getHours();
        if (hour < 12) setGreeting('Good morning');
        else if (hour < 18) setGreeting('Good afternoon');
        else setGreeting('Good evening');

        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const [ordersRes, productsRes, usersRes] = await Promise.allSettled([
                    api.get('/orders'),
                    api.get('/products'),
                    api.get('/auth/users')
                ]);

                // Extract and normalize Orders data
                const ordersResponse = ordersRes.status === 'fulfilled' ? ordersRes.value.data : [];
                const ordersData = Array.isArray(ordersResponse)
                    ? ordersResponse
                    : (ordersResponse.orders || []);

                // Extract and normalize Products data (supporting pagination meta objects)
                const productsResponse = productsRes.status === 'fulfilled' ? productsRes.value.data : [];
                const productsData = Array.isArray(productsResponse)
                    ? productsResponse
                    : (productsResponse.products || []);
                const totalProductsCount = productsResponse.total !== undefined ? productsResponse.total : productsData.length;

                // Extract and normalize Users data
                const usersResponse = usersRes.status === 'fulfilled' ? usersRes.value.data : [];
                const usersData = Array.isArray(usersResponse) ? usersResponse : [];

                // Calculate Revenue (ignoring cancelled orders)
                const totalRevenue = ordersData
                    .filter(o => o.status?.toLowerCase() !== 'cancelled')
                    .reduce((sum, order) => sum + Number(order.total_amount || order.total || 0), 0);

                // Calculate Order Status Counts
                const counts = { pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 };
                ordersData.forEach(o => {
                    const status = (o.status || 'pending').toLowerCase();
                    if (counts[status] !== undefined) counts[status]++;
                });
                setOrderStatusCounts(counts);

                setStats({
                    revenue: `$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    orders: ordersData.length || 0,
                    products: totalProductsCount,
                    customers: usersData.length || 0
                });

                // Get the 5 most recent orders for the table
                const latestOrders = [...ordersData]
                    .sort((a, b) => new Date(b.created_at || b.createdAt) - new Date(a.created_at || a.createdAt))
                    .slice(0, 5);

                setRecentOrders(latestOrders);
                setError(null);
            } catch (err) {
                console.error('Error fetching dashboard data:', err);
                setError('Failed to load dashboard data. Please try refreshing the page.');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
                <Spinner animation="grow" variant="primary" className="mb-3" />
                <h5 className="text-muted fw-semibold">Loading your workspace...</h5>
            </div>
        );
    }

    if (error) return <Alert variant="danger" className="shadow-sm border-0 m-4">{error}</Alert>;

    const totalOrdersCount = stats.orders || 1; // Prevent division by zero

    return (
        <div className="pb-4">
            {/* Header Section */}
            <div className="d-flex justify-content-between align-items-end mb-4">
                <div>
                    <h3 className="fw-bold text-dark mb-1">{greeting}, Admin</h3>
                    <p className="text-muted mb-0">Here is a comprehensive summary of your store's performance metrics.</p>
                </div>
                <div className="d-flex gap-2">
                    <Link to="/admin/products" className="btn btn-outline-primary px-3 py-2 shadow-sm fw-semibold d-none d-md-block">
                        <i className="bi bi-plus-lg me-1"></i> Add Product
                    </Link>
                    <Button variant="dark" className="px-4 py-2 shadow-sm d-none d-md-block fw-semibold" onClick={() => window.print()}>
                        <i className="bi bi-printer me-2"></i> Print Report
                    </Button>
                </div>
            </div>

            {/* Pro Stat Cards */}
            <Row className="mb-4 g-4">
                <Col xs={12} sm={6} xl={3}>
                    <Card className="border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                        <Card.Body className="p-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted fw-bold text-uppercase" style={{ fontSize: '0.80rem', letterSpacing: '0.5px' }}>Gross Revenue</span>
                                <div className="bg-success bg-opacity-10 text-success rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                    <i className="bi bi-currency-dollar fs-4"></i>
                                </div>
                            </div>
                            <h2 className="fw-bold mb-2 text-dark">{stats.revenue}</h2>
                            <div className="d-flex align-items-center mt-3">
                                <span className="text-success fw-bold small bg-success bg-opacity-10 px-2 py-1 rounded me-2">
                                    <i className="bi bi-arrow-up-right me-1"></i> Active
                                </span>
                                <span className="text-muted small fw-medium">Real-time valuation</span>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={12} sm={6} xl={3}>
                    <Card className="border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                        <Card.Body className="p-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted fw-bold text-uppercase" style={{ fontSize: '0.80rem', letterSpacing: '0.5px' }}>Total Orders</span>
                                <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                    <i className="bi bi-cart-check fs-4"></i>
                                </div>
                            </div>
                            <h2 className="fw-bold mb-2 text-dark">{stats.orders}</h2>
                            <div className="d-flex align-items-center mt-3">
                                <span className="text-primary fw-bold small bg-primary bg-opacity-10 px-2 py-1 rounded me-2">
                                    <i className="bi bi-receipt me-1"></i> Processed
                                </span>
                                <span className="text-muted small fw-medium">Lifetime orders</span>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={12} sm={6} xl={3}>
                    <Card className="border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                        <Card.Body className="p-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted fw-bold text-uppercase" style={{ fontSize: '0.80rem', letterSpacing: '0.5px' }}>Active Products</span>
                                <div className="bg-warning bg-opacity-10 text-warning rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                    <i className="bi bi-box-seam fs-4"></i>
                                </div>
                            </div>
                            <h2 className="fw-bold mb-2 text-dark">{stats.products}</h2>
                            <div className="d-flex align-items-center mt-3">
                                <span className="text-muted small fw-medium">Items currently in catalog</span>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                <Col xs={12} sm={6} xl={3}>
                    <Card className="border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                        <Card.Body className="p-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="text-muted fw-bold text-uppercase" style={{ fontSize: '0.80rem', letterSpacing: '0.5px' }}>Customers</span>
                                <div className="bg-info bg-opacity-10 text-info rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                    <i className="bi bi-people fs-4"></i>
                                </div>
                            </div>
                            <h2 className="fw-bold mb-2 text-dark">{stats.customers}</h2>
                            <div className="d-flex align-items-center mt-3">
                                <span className="text-muted small fw-medium">Registered store accounts</span>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Advanced Analytics & Breakdown Section */}
            <Row className="g-4 mb-4">
                {/* Order Status Distribution Widget */}
                <Col xs={12} lg={4}>
                    <Card className="border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                        <Card.Header className="bg-white border-0 pt-4 pb-2 px-4">
                            <h5 className="fw-bold text-dark mb-0">Order Pipeline</h5>
                            <small className="text-muted">Fulfillment distribution status</small>
                        </Card.Header>
                        <Card.Body className="px-4 py-3 d-flex flex-column justify-content-around">
                            <div className="mb-3">
                                <div className="d-flex justify-content-between small fw-bold mb-1">
                                    <span className="text-warning">Pending</span>
                                    <span>{orderStatusCounts.pending} ({Math.round((orderStatusCounts.pending / totalOrdersCount) * 100)}%)</span>
                                </div>
                                <ProgressBar now={(orderStatusCounts.pending / totalOrdersCount) * 100} variant="warning" style={{ height: '8px', borderRadius: '4px' }} />
                            </div>

                            <div className="mb-3">
                                <div className="d-flex justify-content-between small fw-bold mb-1">
                                    <span className="text-info">Processing</span>
                                    <span>{orderStatusCounts.processing} ({Math.round((orderStatusCounts.processing / totalOrdersCount) * 100)}%)</span>
                                </div>
                                <ProgressBar now={(orderStatusCounts.processing / totalOrdersCount) * 100} variant="info" style={{ height: '8px', borderRadius: '4px' }} />
                            </div>

                            <div className="mb-3">
                                <div className="d-flex justify-content-between small fw-bold mb-1">
                                    <span className="text-primary">Shipped</span>
                                    <span>{orderStatusCounts.shipped} ({Math.round((orderStatusCounts.shipped / totalOrdersCount) * 100)}%)</span>
                                </div>
                                <ProgressBar now={(orderStatusCounts.shipped / totalOrdersCount) * 100} variant="primary" style={{ height: '8px', borderRadius: '4px' }} />
                            </div>

                            <div className="mb-3">
                                <div className="d-flex justify-content-between small fw-bold mb-1">
                                    <span className="text-success">Delivered</span>
                                    <span>{orderStatusCounts.delivered} ({Math.round((orderStatusCounts.delivered / totalOrdersCount) * 100)}%)</span>
                                </div>
                                <ProgressBar now={(orderStatusCounts.delivered / totalOrdersCount) * 100} variant="success" style={{ height: '8px', borderRadius: '4px' }} />
                            </div>

                            <div>
                                <div className="d-flex justify-content-between small fw-bold mb-1">
                                    <span className="text-danger">Cancelled</span>
                                    <span>{orderStatusCounts.cancelled} ({Math.round((orderStatusCounts.cancelled / totalOrdersCount) * 100)}%)</span>
                                </div>
                                <ProgressBar now={(orderStatusCounts.cancelled / totalOrdersCount) * 100} variant="danger" style={{ height: '8px', borderRadius: '4px' }} />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>

                {/* Recent Orders Table (Right Column) */}
                <Col xs={12} lg={8}>
                    <Card className="border-0 shadow-sm h-100" style={{ borderRadius: '12px' }}>
                        <Card.Header className="bg-white border-bottom-0 pt-4 pb-3 px-4 d-flex justify-content-between align-items-center">
                            <div>
                                <h5 className="fw-bold text-dark mb-0">Recent Transactions</h5>
                                <small className="text-muted">Latest incoming store orders</small>
                            </div>
                            <Link to="/admin/orders" className="btn btn-sm btn-light text-primary fw-bold rounded-pill px-3 shadow-sm">
                                View All Orders
                            </Link>
                        </Card.Header>
                        <Card.Body className="p-0">
                            <div className="table-responsive">
                                <Table hover className="mb-0 table-hover-custom align-middle">
                                    <thead className="bg-light">
                                        <tr>
                                            <th className="border-0 px-4 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem' }}>ORDER</th>
                                            <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem' }}>CUSTOMER</th>
                                            <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem' }}>DATE</th>
                                            <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem' }}>AMOUNT</th>
                                            <th className="border-0 py-3 text-muted fw-semibold text-end px-4" style={{ fontSize: '0.85rem' }}>STATUS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentOrders.length > 0 ? (
                                            recentOrders.map((order) => {
                                                const customerIdentifier = order.customer_name || order.user_name || order.email || `User #${order.user_id}`;

                                                return (
                                                    <tr key={order.id} style={{ transition: 'background-color 0.2s ease' }}>
                                                        <td className="px-4 py-3">
                                                            <span className="fw-bold text-dark">#{order.id}</span>
                                                        </td>
                                                        <td className="py-3">
                                                            <div className="d-flex align-items-center">
                                                                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3 shadow-sm" style={{ width: '38px', height: '38px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                                                    {getInitials(order.customer_name || order.user_name, order.email)}
                                                                </div>
                                                                <span className="fw-semibold text-dark">
                                                                    {customerIdentifier}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-3 text-muted small fw-medium">
                                                            {new Date(order.created_at || order.createdAt).toLocaleDateString('en-US', {
                                                                month: 'short', day: 'numeric', year: 'numeric'
                                                            })}
                                                        </td>
                                                        <td className="py-3 fw-bold text-dark fs-6">
                                                            ${Number(order.total_amount || order.total || 0).toFixed(2)}
                                                        </td>
                                                        <td className="py-3 text-end px-4">
                                                            {getStatusBadge(order.status)}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="text-center py-5">
                                                    <div className="text-muted d-flex flex-column align-items-center">
                                                        <i className="bi bi-inbox fs-1 mb-2 opacity-50"></i>
                                                        <span className="fw-semibold">No recent transactions.</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default DashboardHome;