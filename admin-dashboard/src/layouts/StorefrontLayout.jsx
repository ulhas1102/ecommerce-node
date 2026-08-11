// src/layouts/StorefrontLayout.jsx
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
    Navbar, Container, Nav, Button, Dropdown, Row, Col, Form,
    NavDropdown, Badge, InputGroup
} from 'react-bootstrap';
import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const StorefrontLayout = () => {
    const [user, setUser] = useState(null);
    const [cartCount, setCartCount] = useState(0);
    const navigate = useNavigate();
    const location = useLocation();
    const [showBackToTop, setShowBackToTop] = useState(false);

    // Fetch user and real-time cart count wrapped in useCallback so it can be triggered globally
    const fetchCartCount = useCallback(async () => {
        try {
            const res = await api.get('/cart');
            const items = Array.isArray(res.data) ? res.data : (res.data.items || []);
            const totalCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
            setCartCount(totalCount);
        } catch (err) {
            setCartCount(0);
        }
    }, []);

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        setUser(storedUser);
        fetchCartCount();

        // Listen for custom 'cartUpdated' event dispatched from product addition actions
        window.addEventListener('cartUpdated', fetchCartCount);
        return () => {
            window.removeEventListener('cartUpdated', fetchCartCount);
        };
    }, [location, fetchCartCount]);

    // Scroll listener for Back to Top
    useEffect(() => {
        const handleScroll = () => {
            setShowBackToTop(window.scrollY > 400);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
        setCartCount(0);
        navigate('/login');
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div
            className="d-flex flex-column"
            style={{
                minHeight: '100vh',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                background: 'linear-gradient(135deg, #f8f9fc 0%, #e9ecef 100%)',
            }}
        >
            {/* ---------- TOP UTILITY BAR (hidden on mobile) ---------- */}
            <div className="bg-dark text-white-50 d-none d-lg-block py-1" style={{ fontSize: '0.8rem' }}>
                <Container className="d-flex justify-content-between align-items-center">
                    <div className="d-flex gap-4">
                        <span><i className="bi bi-telephone me-1"></i> +1 (800) 555‑0199</span>
                        <span><i className="bi bi-envelope me-1"></i> support@prostore.com</span>
                    </div>
                    <div className="d-flex gap-3">
                        <Dropdown align="end">
                            <Dropdown.Toggle variant="dark" size="sm" className="border-0 bg-transparent text-white-50 p-0" id="currency-dropdown">
                                USD $
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                                <Dropdown.Item>USD $</Dropdown.Item>
                                <Dropdown.Item>EUR €</Dropdown.Item>
                                <Dropdown.Item>GBP £</Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                        <span>|</span>
                        <Dropdown align="end">
                            <Dropdown.Toggle variant="dark" size="sm" className="border-0 bg-transparent text-white-50 p-0" id="lang-dropdown">
                                English
                            </Dropdown.Toggle>
                            <Dropdown.Menu>
                                <Dropdown.Item>English</Dropdown.Item>
                                <Dropdown.Item>Spanish</Dropdown.Item>
                                <Dropdown.Item>French</Dropdown.Item>
                            </Dropdown.Menu>
                        </Dropdown>
                    </div>
                </Container>
            </div>

            {/* ---------- MAIN NAVBAR (sticky, glass effect) ---------- */}
            <Navbar
                expand="lg"
                className="sticky-top bg-white bg-opacity-90 backdrop-blur border-bottom shadow-sm py-3"
                style={{ backdropFilter: 'blur(12px)', transition: 'all 0.3s' }}
            >
                <Container>
                    {/* Brand */}
                    <Navbar.Brand as={Link} to="/" className="fw-bold fs-4 text-dark d-flex align-items-center gap-2 text-decoration-none">
                        <span
                            className="bg-gradient bg-primary text-white rounded-3 d-flex align-items-center justify-content-center shadow-sm"
                            style={{ width: '38px', height: '38px' }}
                        >
                            <i className="bi bi-lightning-charge-fill fs-5"></i>
                        </span>
                    </Navbar.Brand>

                    <Navbar.Toggle aria-controls="main-navbar" className="border-0 shadow-none" />

                    <Navbar.Collapse id="main-navbar">
                        {/* Left nav links + search */}
                        <Nav className="mx-auto align-items-center gap-1 fw-semibold flex-wrap">
                            <Nav.Link
                                as={Link}
                                to="/"
                                className={`px-3 py-2 rounded-pill transition-all ${location.pathname === '/' ? 'bg-primary bg-opacity-10 text-primary' : 'text-secondary hover-primary'
                                    }`}
                            >
                                Home
                            </Nav.Link>

                            {/* Category dropdown (mega‑menu style) */}
                            <NavDropdown
                                title="Shop"
                                id="shop-dropdown"
                                className={`px-3 py-0 rounded-pill ${location.pathname.startsWith('/shop') ? 'bg-primary bg-opacity-10 text-primary' : 'text-secondary'
                                    }`}
                                menuVariant="light"
                            >
                                <NavDropdown.Item as={Link} to="/shop">All Products</NavDropdown.Item>
                                <NavDropdown.Divider />
                                <NavDropdown.Item as={Link} to="/shop/category/electronics">Electronics</NavDropdown.Item>
                                <NavDropdown.Item as={Link} to="/shop/category/clothing">Clothing</NavDropdown.Item>
                                <NavDropdown.Item as={Link} to="/shop/category/books">Books</NavDropdown.Item>
                                <NavDropdown.Item as={Link} to="/shop/category/home">Home & Living</NavDropdown.Item>
                            </NavDropdown>

                            {user && (
                                <Nav.Link
                                    as={Link}
                                    to="/account/orders"
                                    className={`px-3 py-2 rounded-pill transition-all ${location.pathname === '/account/orders' ? 'bg-primary bg-opacity-10 text-primary' : 'text-secondary hover-primary'
                                        }`}
                                >
                                    My Orders
                                </Nav.Link>
                            )}

                            {/* Search bar (visible on large screens) */}
                            <Form className="d-none d-lg-flex ms-2" style={{ minWidth: '200px' }}>
                                <InputGroup size="sm">
                                    <Form.Control
                                        type="search"
                                        placeholder="Search products..."
                                        className="border-0 bg-light rounded-pill"
                                        style={{ paddingLeft: '1rem' }}
                                    />
                                    <Button variant="outline-secondary" className="border-0 bg-transparent rounded-pill">
                                        <i className="bi bi-search"></i>
                                    </Button>
                                </InputGroup>
                            </Form>
                        </Nav>

                        {/* Right side: cart, user, notifications */}
                        <Nav className="align-items-center gap-2 ms-auto">
                            {/* Cart with badge */}
                            <Nav.Link
                                as={Link}
                                to="/cart"
                                className="position-relative text-dark bg-light border px-3 py-2 rounded-pill d-flex align-items-center gap-2 shadow-sm text-decoration-none hover-shadow transition-all"
                                style={{ fontSize: '0.9rem' }}
                            >
                                <i className="bi bi-cart3 text-primary fs-6"></i>
                                <span className="fw-bold d-none d-sm-inline">Cart</span>
                                {cartCount > 0 && (
                                    <Badge bg="primary" pill className="position-absolute top-0 start-100 translate-middle">
                                        {cartCount}
                                    </Badge>
                                )}
                            </Nav.Link>

                            {/* Notification bell */}
                            <Nav.Link className="text-secondary p-2 rounded-circle hover-bg-light d-none d-md-flex">
                                <i className="bi bi-bell fs-5"></i>
                            </Nav.Link>

                            {/* User dropdown or login */}
                            {user ? (
                                <Dropdown align="end">
                                    <Dropdown.Toggle
                                        variant="light"
                                        className="border rounded-pill px-3 py-2 fw-semibold d-flex align-items-center gap-2 bg-white shadow-sm"
                                    >
                                        <div
                                            className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm"
                                            style={{ width: '30px', height: '30px', fontSize: '0.8rem' }}
                                        >
                                            {user.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="d-none d-md-inline">{user.name}</span>
                                    </Dropdown.Toggle>
                                    <Dropdown.Menu className="shadow-lg border-0 rounded-4 p-2 mt-2" style={{ minWidth: '220px' }}>
                                        <div className="px-3 py-2 border-bottom mb-2">
                                            <p className="mb-0 fw-bold text-dark">{user.name}</p>
                                            <small className="text-muted text-truncate d-block">{user.email}</small>
                                        </div>
                                        {user.role === 'admin' && (
                                            <>
                                                <Dropdown.Item as={Link} to="/admin/dashboard" className="rounded-3 fw-semibold py-2">
                                                    <i className="bi bi-speedometer2 me-2 text-primary"></i>Admin Console
                                                </Dropdown.Item>
                                                <Dropdown.Divider />
                                            </>
                                        )}
                                        <Dropdown.Item as={Link} to="/account/orders" className="rounded-3 py-2">
                                            <i className="bi bi-receipt me-2 text-muted"></i>Order History
                                        </Dropdown.Item>
                                        <Dropdown.Divider />
                                        <Dropdown.Item onClick={handleLogout} className="text-danger rounded-3 fw-semibold py-2">
                                            <i className="bi bi-box-arrow-right me-2"></i>Sign Out
                                        </Dropdown.Item>
                                    </Dropdown.Menu>
                                </Dropdown>
                            ) : (
                                <Button as={Link} to="/login" variant="primary" size="sm" className="px-4 py-2 rounded-pill fw-semibold shadow-sm">
                                    Sign In
                                </Button>
                            )}
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>

            {/* ---------- MAIN CONTENT ---------- */}
            <main className="flex-grow-1" style={{ flex: '1 0 auto' }}>
                <Outlet />
            </main>

            {/* ---------- FOOTER ---------- */}
            <footer className="bg-dark text-white-50 pt-5 pb-4 mt-auto">
                <Container>
                    <Row className="g-4 mb-4">
                        <Col lg={3} md={6}>
                            <h5 className="text-white fw-bold mb-3 d-flex align-items-center gap-2">
                                <span
                                    className="bg-primary text-white p-1 rounded-2 d-inline-flex align-items-center justify-content-center"
                                    style={{ width: '26px', height: '26px', fontSize: '0.75rem' }}
                                >
                                    <i className="bi bi-lightning-charge-fill"></i>
                                </span>
                                ProStore
                            </h5>
                            <p className="small lh-lg">
                                The leading marketplace for premium digital products and services. Built for performance, trust, and scalability.
                            </p>
                        </Col>
                        <Col lg={2} md={6} xs={6}>
                            <h6 className="text-white fw-bold mb-3 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Shop</h6>
                            <ul className="list-unstyled d-flex flex-column gap-2 small">
                                <li><Link to="/shop" className="text-white-50 text-decoration-none hover-primary">All Products</Link></li>
                            </ul>
                        </Col>
                        <Col lg={2} md={6} xs={6}>
                            <h6 className="text-white fw-bold mb-3 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Support</h6>
                            <ul className="list-unstyled d-flex flex-column gap-2 small">
                                <li><Link to="/contact" className="text-white-50 text-decoration-none hover-primary">Contact Us</Link></li>
                            </ul>
                        </Col>
                        <Col lg={2} md={6} xs={6}>
                            <h6 className="text-white fw-bold mb-3 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Account</h6>
                            <ul className="list-unstyled d-flex flex-column gap-2 small">
                                <li><Link to="/account/orders" className="text-white-50 text-decoration-none hover-primary">Order History</Link></li>
                            </ul>
                        </Col>
                        <Col lg={3} md={6}>
                            <h6 className="text-white fw-bold mb-3 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '1px' }}>Newsletter</h6>
                            <Form className="d-flex gap-2">
                                <Form.Control
                                    type="email"
                                    placeholder="Your email"
                                    className="rounded-pill border-0 bg-secondary bg-opacity-25 text-white"
                                    style={{ padding: '0.6rem 1rem' }}
                                />
                                <Button variant="primary" className="rounded-pill px-4">Subscribe</Button>
                            </Form>
                        </Col>
                    </Row>
                    <hr className="border-secondary opacity-50 my-4" />
                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3 text-center small">
                        <p className="mb-0">&copy; 2026 ProStore Enterprise. All rights reserved.</p>
                    </div>
                </Container>
            </footer>

            {/* ---------- BACK TO TOP BUTTON ---------- */}
            {showBackToTop && (
                <Button
                    variant="primary"
                    className="rounded-circle shadow-lg position-fixed bottom-0 end-0 m-4 d-flex align-items-center justify-content-center"
                    style={{ width: '50px', height: '50px', zIndex: 1050 }}
                    onClick={scrollToTop}
                >
                    <i className="bi bi-arrow-up fs-4"></i>
                </Button>
            )}
        </div>
    );
};

export default StorefrontLayout;