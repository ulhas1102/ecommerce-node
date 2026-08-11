// src/components/AdminLayout.jsx
import { useState, useEffect } from 'react';
import {
    Navbar, Nav, Button, Offcanvas, Dropdown,
    Badge, Container
} from 'react-bootstrap';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import './AdminLayout.css';

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [showOffcanvas, setShowOffcanvas] = useState(false);

    const toggleSidebar = () => setIsCollapsed(!isCollapsed);

    useEffect(() => {
        setShowOffcanvas(false);
    }, [location]);

    const getPageTitle = () => {
        const path = location.pathname.split('/').pop();
        if (!path || path === 'admin') return 'Dashboard';
        return path.charAt(0).toUpperCase() + path.slice(1);
    };

    const handleLogout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (err) {
            console.warn('Logout API error:', err);
        } finally {
            localStorage.removeItem('isAdminAuth');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login', { replace: true });
        }
    };

    // Abstracted Sidebar Content
    const SidebarContent = () => (
        <>
            <Link to="/admin/dashboard" className="sidebar-brand">
                <i className="bi bi-hexagon-half text-primary nav-icon fs-4"></i>
                <span className="brand-text">AdminPro</span>
            </Link>

            <Nav className="flex-column mt-3 flex-grow-1">
                <p className={`text-uppercase text-secondary fw-bold px-4 mb-2 small ${isCollapsed ? 'd-none' : ''}`} style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>
                    Menu
                </p>

                <Nav.Link as={Link} to="/admin/dashboard" className={location.pathname === '/admin/dashboard' ? 'active' : ''}>
                    <i className="bi bi-grid-1x2-fill nav-icon"></i>
                    <span className="nav-text">Dashboard</span>
                </Nav.Link>
                <Nav.Link as={Link} to="/admin/products" className={location.pathname.includes('/products') ? 'active' : ''}>
                    <i className="bi bi-box-seam-fill nav-icon"></i>
                    <span className="nav-text">Products</span>
                </Nav.Link>
                <Nav.Link as={Link} to="/admin/categories" className={location.pathname.includes('/categories') ? 'active' : ''}>
                    <i className="bi bi-tags-fill nav-icon"></i>
                    <span className="nav-text">Categories</span>
                </Nav.Link>
                <Nav.Link as={Link} to="/admin/orders" className={location.pathname.includes('/orders') ? 'active' : ''}>
                    <i className="bi bi-bag-check-fill nav-icon"></i>
                    <span className="nav-text">Orders</span>
                </Nav.Link>

                <Nav.Link as={Link} to="/admin/banners" className={location.pathname.includes('/banners') ? 'active' : ''}>
                    <i className="bi bi-images nav-icon"></i>
                    <span className="nav-text">Banners</span>
                </Nav.Link>

                <p className={`text-uppercase text-secondary fw-bold px-4 mt-4 mb-2 small ${isCollapsed ? 'd-none' : ''}`} style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>
                    Preferences
                </p>

                <Nav.Link as={Link} to="/admin/settings" className={location.pathname.includes('/settings') ? 'active' : ''}>
                    <i className="bi bi-gear-fill nav-icon"></i>
                    <span className="nav-text">Settings</span>
                </Nav.Link>

                {/* Push logout to bottom */}
                <div className="mt-auto mb-4">
                    <Nav.Link onClick={handleLogout} className="text-danger fw-semibold">
                        <i className="bi bi-box-arrow-left nav-icon"></i>
                        <span className="nav-text">Sign Out</span>
                    </Nav.Link>
                </div>
            </Nav>
        </>
    );

    return (
        <div className="admin-layout">

            {/* ---------- DESKTOP SIDEBAR ---------- */}
            <aside className={`admin-sidebar d-none d-md-flex ${isCollapsed ? 'collapsed' : ''}`}>
                <SidebarContent />
            </aside>

            {/* ---------- MOBILE OFF-CANVAS ---------- */}
            <Offcanvas
                show={showOffcanvas}
                onHide={() => setShowOffcanvas(false)}
                placement="start"
                className="bg-dark text-white border-0"
                style={{ width: '260px' }}
            >
                <Offcanvas.Header closeButton closeVariant="white" className="border-bottom border-secondary border-opacity-25 pb-3">
                    <Offcanvas.Title className="fw-bold"><i className="bi bi-hexagon-half text-primary me-2"></i>AdminPro</Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body className="p-0 d-flex flex-column admin-sidebar w-100">
                    <SidebarContent />
                </Offcanvas.Body>
            </Offcanvas>

            {/* ---------- RIGHT WRAPPER ---------- */}
            <div className="admin-wrapper">

                {/* Fixed Top Navbar */}
                <Navbar bg="white" className="admin-navbar shadow-sm px-0 px-md-4">
                    <Container fluid className="px-3 px-md-0 d-flex justify-content-between align-items-center h-100">

                        {/* Left Side: Toggle & Title */}
                        <div className="d-flex align-items-center">
                            <Button
                                variant="light"
                                onClick={() => window.innerWidth <= 768 ? setShowOffcanvas(true) : toggleSidebar()}
                                className="border-0 bg-transparent text-dark p-1 me-3 shadow-none"
                            >
                                <i className="bi bi-list fs-3"></i>
                            </Button>
                            <h5 className="mb-0 fw-bold text-dark d-none d-sm-block">
                                {getPageTitle()}
                            </h5>
                        </div>

                        {/* Right Side: Icons & User */}
                        <div className="d-flex align-items-center gap-3">
                            {/* Notification Bell */}
                            <Button variant="light" className="border-0 bg-light rounded-circle p-2 position-relative shadow-sm d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                <i className="bi bi-bell text-dark"></i>
                                <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle border border-white border-2">
                                    3
                                </Badge>
                            </Button>

                            <div className="vr bg-secondary opacity-25 mx-1 d-none d-md-block" style={{ height: '30px' }}></div>

                            {/* User Dropdown */}
                            <Dropdown align="end">
                                <Dropdown.Toggle
                                    variant="light"
                                    className="border-0 bg-transparent d-flex align-items-center gap-2 p-0 shadow-none"
                                >
                                    <div className="text-end d-none d-md-block me-1">
                                        <p className="mb-0 fw-bold text-dark lh-1" style={{ fontSize: '0.9rem' }}>Admin User</p>
                                        <small className="text-muted" style={{ fontSize: '0.75rem' }}>Store Manager</small>
                                    </div>
                                    <img
                                        src="https://ui-avatars.com/api/?name=Admin+User&background=3b82f6&color=fff&bold=true"
                                        alt="Profile"
                                        className="rounded-circle shadow-sm"
                                        width="42"
                                        height="42"
                                    />
                                </Dropdown.Toggle>

                                <Dropdown.Menu className="shadow-lg border-0 mt-2 rounded-3" style={{ minWidth: '200px' }}>
                                    <Dropdown.Header className="d-md-none">
                                        <p className="mb-0 fw-bold text-dark">Admin User</p>
                                        <small className="text-muted">Store Manager</small>
                                    </Dropdown.Header>
                                    <Dropdown.Item href="#" className="py-2 fw-medium">
                                        <i className="bi bi-person me-3 text-muted"></i> My Profile
                                    </Dropdown.Item>
                                    <Dropdown.Item href="#" className="py-2 fw-medium">
                                        <i className="bi bi-shield-lock me-3 text-muted"></i> Security
                                    </Dropdown.Item>
                                    <Dropdown.Divider />
                                    <Dropdown.Item onClick={handleLogout} className="py-2 fw-bold text-danger">
                                        <i className="bi bi-box-arrow-right me-3"></i> Sign Out
                                    </Dropdown.Item>
                                </Dropdown.Menu>
                            </Dropdown>
                        </div>
                    </Container>
                </Navbar>

                {/* Scrollable Main Content */}
                <main className="admin-main">
                    {/* The internal pages (Dashboard, Products, etc.) inject here and will scroll beautifully */}
                    <Outlet />
                </main>

            </div>
        </div>
    );
};

export default AdminLayout;