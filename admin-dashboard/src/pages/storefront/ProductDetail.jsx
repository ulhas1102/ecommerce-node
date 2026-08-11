// src/pages/storefront/ProductDetail.jsx
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Badge, Form, Table, Nav, Tab } from 'react-bootstrap';
import { useParams, Link, useNavigate } from 'react-router-dom';  // <-- added useNavigate
import { toast, Toaster } from 'react-hot-toast';
import api from '../../utils/api';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();  // <-- added
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [relatedProducts, setRelatedProducts] = useState([]);

    const imageBaseUrl = 'http://localhost:5000';

    // Dummy related products (replace with API call later)
    const dummyRelated = [
        { id: 101, name: 'Smart Watch Series 7', price: 299.99, image: 'https://placehold.co/300x200?text=Watch' },
        { id: 102, name: 'Wireless Earbuds Pro', price: 79.99, image: 'https://placehold.co/300x200?text=Earbuds' },
        { id: 103, name: 'Portable Power Bank', price: 49.99, image: 'https://placehold.co/300x200?text=Power+Bank' },
    ];

    // Dummy reviews
    const reviews = [
        { id: 1, name: 'Emily R.', rating: 5, comment: 'Absolutely love this product! Exceeded my expectations.', date: '2026-07-20' },
        { id: 2, name: 'James K.', rating: 4, comment: 'Good quality, but shipping took a bit longer than expected.', date: '2026-07-18' },
        { id: 3, name: 'Sarah M.', rating: 5, comment: 'Perfect for my needs. Will definitely buy again.', date: '2026-07-15' },
    ];

    // Dummy specs
    const specifications = [
        { key: 'Brand', value: 'ProStore Premium' },
        { key: 'Model', value: 'PS-2026-X' },
        { key: 'Weight', value: '1.2 kg' },
        { key: 'Dimensions', value: '30 x 20 x 5 cm' },
        { key: 'Warranty', value: '2 years' },
        { key: 'Material', value: 'Aluminum alloy' },
    ];

    useEffect(() => {
        const fetchProductDetail = async () => {
            try {
                setLoading(true);
                const res = await api.get(`/products/${id}`);
                setProduct(res.data);
                // If API has a "related products" endpoint, call it here
                // For now, use dummy data
                setRelatedProducts(dummyRelated);
            } catch (err) {
                toast.error('Failed to load product details');
            } finally {
                setLoading(false);
            }
        };

        fetchProductDetail();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const handleAddToCart = async () => {
        try {
            setAdding(true);
            await api.post('/cart/add', {
                product_id: product.id,
                quantity: parseInt(quantity, 10),
                variation_id: null
            });
            window.dispatchEvent(new Event('cartUpdated'));
            toast.success(`Added ${quantity} item(s) to cart!`);
            // 🛒 Navigate to cart page after successful addition
            navigate('/cart');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add item');
        } finally {
            setAdding(false);
        }
    };

    const getImageUrl = (product) => {
        const url = product.image_url || product.image;
        if (!url) return `https://placehold.co/600x400?text=${encodeURIComponent(product.name || 'Product')}`;
        if (url.startsWith('http')) return url;
        return `${imageBaseUrl}${url}`;
    };

    if (loading) {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="grow" variant="primary" />
            </Container>
        );
    }

    if (!product) {
        return (
            <Container className="py-5 text-center">
                <i className="bi bi-box-seam fs-1 text-muted d-block mb-3"></i>
                <h3 className="fw-bold text-dark">Product Not Found</h3>
                <p className="text-muted">The product you're looking for doesn't exist or was removed.</p>
                <Button as={Link} to="/shop" variant="primary" className="rounded-pill px-4 mt-3">
                    Back to Shop
                </Button>
            </Container>
        );
    }

    // Helper to render star rating
    const renderStars = (rating) => {
        return '★'.repeat(rating) + '☆'.repeat(5 - rating);
    };

    return (
        <Container className="py-5">
            <Toaster position="top-right" toastOptions={{ duration: 2500 }} />

            {/* Breadcrumb */}
            <nav className="mb-4 small">
                <Link to="/" className="text-decoration-none text-muted">Home</Link>
                <span className="mx-2 text-muted">/</span>
                <Link to="/shop" className="text-decoration-none text-muted">Shop</Link>
                <span className="mx-2 text-muted">/</span>
                <span className="text-dark fw-semibold">{product.name}</span>
            </nav>

            <Row className="g-5">
                {/* ---------- LEFT: IMAGE ---------- */}
                <Col lg={6}>
                    <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-white p-3">
                        <Card.Img
                            src={getImageUrl(product)}
                            alt={product.name}
                            className="rounded-3 w-100"
                            style={{ objectFit: 'cover', maxHeight: '450px' }}
                        />
                    </Card>
                    {/* Thumbnails (optional) – could add more images here */}
                    <div className="d-flex gap-2 mt-3">
                        <img src={getImageUrl(product)} alt="thumb" className="rounded-3 border" style={{ width: '70px', height: '70px', objectFit: 'cover', cursor: 'pointer' }} />
                        <img src={getImageUrl(product)} alt="thumb" className="rounded-3 border" style={{ width: '70px', height: '70px', objectFit: 'cover', cursor: 'pointer' }} />
                        <img src={getImageUrl(product)} alt="thumb" className="rounded-3 border" style={{ width: '70px', height: '70px', objectFit: 'cover', cursor: 'pointer' }} />
                    </div>
                </Col>

                {/* ---------- RIGHT: PRODUCT INFO ---------- */}
                <Col lg={6}>
                    <div className="d-flex flex-column h-100">
                        {product.category_name && (
                            <Badge bg="primary" className="bg-opacity-10 text-primary mb-3 px-3 py-2 rounded-pill fw-semibold" style={{ width: 'fit-content' }}>
                                {product.category_name}
                            </Badge>
                        )}
                        <h1 className="fw-bold text-dark display-6 mb-2">{product.name}</h1>
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <span className="text-warning fw-semibold">{renderStars(4.5)}</span>
                            <span className="text-muted small">(24 reviews)</span>
                            <span className="text-muted small">|</span>
                            <span className="text-success small"><i className="bi bi-check-circle-fill me-1"></i> In Stock</span>
                        </div>
                        <h3 className="fw-bold text-primary mb-4">${parseFloat(product.price).toFixed(2)}</h3>

                        <p className="text-muted lh-lg mb-4">
                            {product.description || 'No description available.'}
                        </p>

                        {/* Quantity & Add to Cart */}
                        {product.stock_quantity > 0 ? (
                            <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
                                <Form.Control
                                    type="number"
                                    min="1"
                                    max={product.stock_quantity}
                                    value={quantity}
                                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                    style={{ width: '80px' }}
                                    className="py-2 text-center fw-semibold rounded-pill"
                                />
                                <Button
                                    variant="primary"
                                    size="lg"
                                    className="rounded-pill px-5 fw-semibold shadow-sm flex-grow-1"
                                    onClick={handleAddToCart}
                                    disabled={adding}
                                >
                                    {adding ? <Spinner size="sm" animation="border" /> : <><i className="bi bi-cart-plus me-2"></i> Add to Cart</>}
                                </Button>
                            </div>
                        ) : (
                            <Button variant="secondary" size="lg" className="rounded-pill px-5 fw-semibold" disabled>
                                Out of Stock
                            </Button>
                        )}

                        {/* Trust badges */}
                        <div className="d-flex flex-wrap gap-4 mt-3 text-muted small">
                            <span><i className="bi bi-shield-check text-primary me-1"></i> Secure checkout</span>
                            <span><i className="bi bi-truck text-primary me-1"></i> Free shipping over $50</span>
                            <span><i className="bi bi-arrow-repeat text-primary me-1"></i> 30-day returns</span>
                        </div>

                        {/* Social share */}
                        <div className="mt-3">
                            <span className="text-muted small me-2">Share:</span>
                            <a href="#" className="text-secondary me-2"><i className="bi bi-facebook"></i></a>
                            <a href="#" className="text-secondary me-2"><i className="bi bi-twitter-x"></i></a>
                            <a href="#" className="text-secondary me-2"><i className="bi bi-pinterest"></i></a>
                            <a href="#" className="text-secondary"><i className="bi bi-whatsapp"></i></a>
                        </div>
                    </div>
                </Col>
            </Row>

            {/* ---------- TABS: Details, Specs, Reviews ---------- */}
            <Row className="mt-5">
                <Col lg={12}>
                    <Tab.Container defaultActiveKey="description">
                        <Nav variant="pills" className="mb-3 justify-content-center gap-3">
                            <Nav.Item>
                                <Nav.Link eventKey="description" className="rounded-pill px-4">Description</Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="specs" className="rounded-pill px-4">Specifications</Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link eventKey="reviews" className="rounded-pill px-4">Reviews ({reviews.length})</Nav.Link>
                            </Nav.Item>
                        </Nav>
                        <Tab.Content>
                            <Tab.Pane eventKey="description">
                                <Card className="border-0 shadow-sm p-4 rounded-4">
                                    <p className="text-muted lh-lg">
                                        {product.description || 'No detailed description available.'}
                                    </p>
                                </Card>
                            </Tab.Pane>
                            <Tab.Pane eventKey="specs">
                                <Card className="border-0 shadow-sm p-4 rounded-4">
                                    <Table responsive striped hover>
                                        <tbody>
                                            {specifications.map((spec) => (
                                                <tr key={spec.key}>
                                                    <td className="fw-semibold" style={{ width: '30%' }}>{spec.key}</td>
                                                    <td>{spec.value}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                </Card>
                            </Tab.Pane>
                            <Tab.Pane eventKey="reviews">
                                <Card className="border-0 shadow-sm p-4 rounded-4">
                                    {reviews.length === 0 ? (
                                        <p className="text-muted">No reviews yet. Be the first to review!</p>
                                    ) : (
                                        reviews.map((rev) => (
                                            <div key={rev.id} className="border-bottom pb-3 mb-3">
                                                <div className="d-flex justify-content-between">
                                                    <h6 className="fw-bold mb-1">{rev.name}</h6>
                                                    <small className="text-muted">{rev.date}</small>
                                                </div>
                                                <div className="text-warning small">{renderStars(rev.rating)}</div>
                                                <p className="text-muted mb-0">{rev.comment}</p>
                                            </div>
                                        ))
                                    )}
                                    <Button variant="outline-primary" className="rounded-pill px-4 mt-2 align-self-start">
                                        Write a Review
                                    </Button>
                                </Card>
                            </Tab.Pane>
                        </Tab.Content>
                    </Tab.Container>
                </Col>
            </Row>

            {/* ---------- RELATED PRODUCTS ---------- */}
            {relatedProducts.length > 0 && (
                <Row className="mt-5">
                    <Col>
                        <h3 className="fw-bold mb-4">You May Also Like</h3>
                        <Row xs={1} sm={2} md={3} className="g-4">
                            {relatedProducts.map((item) => (
                                <Col key={item.id}>
                                    <Card className="border-0 shadow-sm h-100 rounded-4 overflow-hidden">
                                        <Link to={`/product/${item.id}`}>
                                            <Card.Img
                                                variant="top"
                                                src={getImageUrl(item)}
                                                style={{ height: '180px', objectFit: 'cover', cursor: 'pointer' }}
                                            />
                                        </Link>
                                        <Card.Body className="d-flex flex-column">
                                            <Card.Title className="fw-bold fs-6 line-clamp-1">
                                                <Link to={`/product/${item.id}`} className="text-decoration-none text-dark">
                                                    {item.name}
                                                </Link>
                                            </Card.Title>
                                            <div className="mt-auto d-flex justify-content-between align-items-center pt-2">
                                                <span className="fw-bold text-dark">${parseFloat(item.price).toFixed(2)}</span>
                                                <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    className="rounded-pill"
                                                    onClick={() => toast.info('View product page')}
                                                >
                                                    View
                                                </Button>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    </Col>
                </Row>
            )}

            <style>{`
                .line-clamp-1 {
                    display: -webkit-box;
                    -webkit-line-clamp: 1;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
                .nav-pills .nav-link.active {
                    background-color: #0d6efd;
                    color: white;
                }
                .nav-pills .nav-link {
                    color: #6c757d;
                    transition: all 0.2s;
                }
                .nav-pills .nav-link:hover {
                    background-color: #f8f9fa;
                }
            `}</style>
        </Container>
    );
};

export default ProductDetail;