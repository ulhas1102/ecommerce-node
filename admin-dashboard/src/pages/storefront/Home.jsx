// src/pages/storefront/Home.jsx
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Carousel, Badge, Spinner, Figure, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast, Toaster } from 'react-hot-toast';
import api from '../../utils/api';

const Home = () => {
    const [banners, setBanners] = useState([]);
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addingId, setAddingId] = useState(null);

    // ---------- DUMMY DATA FOR EXTRA SECTIONS ----------
    const newArrivals = [
        { id: 101, name: 'Smart Watch Series 7', price: 299.99, image: 'https://placehold.co/300x200?text=Smart+Watch', description: 'Advanced health tracking and always-on display.' },
        { id: 102, name: 'Wireless Noise-Cancelling Headphones', price: 149.99, image: 'https://placehold.co/300x200?text=Headphones', description: 'Premium sound with active noise cancellation.' },
        { id: 103, name: '4K Action Camera', price: 399.99, image: 'https://placehold.co/300x200?text=Action+Cam', description: 'Waterproof, shockproof, and ultra HD video.' },
        { id: 104, name: 'Smartphone Gimbal Stabilizer', price: 89.99, image: 'https://placehold.co/300x200?text=Gimbal', description: 'Smooth cinematic footage for your phone.' },
        { id: 105, name: 'Portable Power Bank 20000mAh', price: 49.99, image: 'https://placehold.co/300x200?text=Power+Bank', description: 'Fast charging for all your devices.' },
        { id: 106, name: 'Wireless Charging Pad', price: 29.99, image: 'https://placehold.co/300x200?text=Charger', description: 'Qi-certified fast wireless charging.' },
    ];

    const bestSellers = [
        { id: 201, name: 'Premium Laptop Backpack', price: 79.99, image: 'https://placehold.co/300x200?text=Backpack', description: 'Water-resistant, padded laptop compartment.' },
        { id: 202, name: 'Mechanical Gaming Keyboard', price: 129.99, image: 'https://placehold.co/300x200?text=Keyboard', description: 'RGB backlit with Cherry MX switches.' },
        { id: 203, name: 'Bluetooth Speaker', price: 59.99, image: 'https://placehold.co/300x200?text=Speaker', description: '360° sound, waterproof, and long battery.' },
        { id: 204, name: 'Smart Fitness Band', price: 69.99, image: 'https://placehold.co/300x200?text=Fitness+Band', description: 'Heart rate, sleep tracking, and notifications.' },
        { id: 205, name: 'USB-C Hub 7-in-1', price: 39.99, image: 'https://placehold.co/300x200?text=USB+Hub', description: 'Expand your laptop with multiple ports.' },
        { id: 206, name: 'Wireless Mouse', price: 24.99, image: 'https://placehold.co/300x200?text=Mouse', description: 'Ergonomic, silent click, and long battery.' },
    ];

    const testimonials = [
        { id: 1, name: 'Emily Johnson', avatar: 'https://placehold.co/100x100?text=EJ', rating: 5, text: 'Absolutely love the quality and fast shipping. Will definitely buy again!' },
        { id: 2, name: 'Michael Chen', avatar: 'https://placehold.co/100x100?text=MC', rating: 5, text: 'The customer service is top-notch. They resolved my issue in minutes.' },
        { id: 3, name: 'Sophia Williams', avatar: 'https://placehold.co/100x100?text=SW', rating: 4, text: 'Great products at affordable prices. The website is very easy to navigate.' },
    ];

    const brands = [
        { id: 1, name: 'TechBrand', logo: 'https://placehold.co/150x60?text=TechBrand' },
        { id: 2, name: 'StyleCo', logo: 'https://placehold.co/150x60?text=StyleCo' },
        { id: 3, name: 'GreenEarth', logo: 'https://placehold.co/150x60?text=GreenEarth' },
        { id: 4, name: 'AlphaGear', logo: 'https://placehold.co/150x60?text=AlphaGear' },
        { id: 5, name: 'NextGen', logo: 'https://placehold.co/150x60?text=NextGen' },
        { id: 6, name: 'PrimeTech', logo: 'https://placehold.co/150x60?text=PrimeTech' },
    ];

    const blogPosts = [
        { id: 1, title: '10 Tips for Better Product Photography', excerpt: 'Learn how to make your products shine online.', image: 'https://placehold.co/400x250?text=Blog+1', date: 'May 15, 2026' },
        { id: 2, title: 'Sustainable Packaging: A Guide', excerpt: 'How to reduce waste and attract eco-conscious customers.', image: 'https://placehold.co/400x250?text=Blog+2', date: 'May 10, 2026' },
        { id: 3, title: 'The Future of E-Commerce in 2027', excerpt: 'Trends that will shape the industry.', image: 'https://placehold.co/400x250?text=Blog+3', date: 'May 5, 2026' },
    ];

    // ---------- FETCH REAL DATA ----------
    useEffect(() => {
        const fetchHomeData = async () => {
            try {
                setLoading(true);
                const [bannersRes, categoriesRes, productsRes] = await Promise.all([
                    api.get('/banners'),
                    api.get('/categories'),
                    api.get('/products?limit=6')
                ]);

                const bannersData = Array.isArray(bannersRes.data) ? bannersRes.data : [];
                const categoriesData = Array.isArray(categoriesRes.data) ? categoriesRes.data : [];
                const productsData = Array.isArray(productsRes.data) ? productsRes.data : (productsRes.data.products || []);

                setBanners(bannersData);
                setCategories(categoriesData);

                const available = productsData.filter(p => p.stock_quantity > 0);
                const latestFeatured = available.sort((a, b) => b.id - a.id).slice(0, 6);
                setFeaturedProducts(latestFeatured);
            } catch (err) {
                console.error('Failed to load home data', err);
            } finally {
                setLoading(false);
            }
        };

        fetchHomeData();
    }, []);

    const handleAddToCart = async (product) => {
        try {
            setAddingId(product.id);
            await api.post('/cart/add', {
                product_id: product.id,
                quantity: 1,
                variation_id: null
            });
            window.dispatchEvent(new Event('cartUpdated'));
            toast.success(`Added ${product.name} to cart!`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add item');
        } finally {
            setAddingId(null);
        }
    };

    const getPlaceholder = (width, height, text) => {
        return `https://placehold.co/${width}x${height}?text=${encodeURIComponent(text)}`;
    };
    const imageBaseUrl = 'http://localhost:5000'; // or your backend base URL

    const getImageUrl = (product) => {
        const url = product.image_url || product.image;
        if (!url) return getPlaceholder(300, 200, product.name);
        if (url.startsWith('http')) return url; // absolute URLs (placehold, etc.)
        return `${imageBaseUrl}${url}`; // relative paths get base prepended
    };

    // Helper to render a product card (reused for different sections)
    const ProductCard = ({ product, addToCart, addingId }) => (
        <Card className="border-0 shadow-sm h-100 rounded-4 overflow-hidden">
            <Link to={`/product/${product.id}`}>
                <Card.Img
                    variant="top"
                    src={getImageUrl(product)}
                    style={{ height: '180px', objectFit: 'cover', cursor: 'pointer' }}
                />
            </Link>
            <Card.Body className="d-flex flex-column">
                <Card.Title className="fw-bold text-dark fs-6 line-clamp-1">
                    <Link to={`/product/${product.id}`} className="text-decoration-none text-dark">
                        {product.name}
                    </Link>
                </Card.Title>
                <Card.Text className="text-muted small line-clamp-2">
                    {product.description || 'No description'}
                </Card.Text>
                <div className="mt-auto d-flex justify-content-between align-items-center pt-2">
                    <span className="fw-bold fs-5 text-dark">${parseFloat(product.price).toFixed(2)}</span>
                    <Button
                        variant="dark"
                        className="rounded-circle shadow-sm d-flex align-items-center justify-content-center p-0"
                        style={{ width: '38px', height: '38px' }}
                        title="Add to Cart"
                        disabled={addingId === product.id}
                        onClick={() => addToCart(product)}
                    >
                        {addingId === product.id ? (
                            <Spinner size="sm" animation="border" variant="light" />
                        ) : (
                            <i className="bi bi-cart-plus fs-6"></i>
                        )}
                    </Button>
                </div>
            </Card.Body>
        </Card>
    );

    if (loading) {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="grow" variant="primary" />
            </Container>
        );
    }

    return (
        <main>
            <Toaster position="top-right" toastOptions={{ duration: 2500 }} />

            {/* ---------- HERO CAROUSEL (dynamic from DB) ---------- */}
            <Carousel fade interval={5000} pause="hover" className="mb-5">
                {banners.length > 0 ? (
                    banners.map((banner) => {
                        const bannerImg = banner.image_url?.startsWith('http')
                            ? banner.image_url
                            : `http://localhost:5000${banner.image_url}`;
                        return (
                            <Carousel.Item key={banner.id}>
                                <div
                                    className="d-flex align-items-center justify-content-center text-center text-white"
                                    style={{
                                        height: '550px',
                                        background: `linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 100%), url(${bannerImg}) center/cover no-repeat`,
                                    }}
                                >
                                    <div className="p-4" style={{ maxWidth: '700px' }}>
                                        <h1 className="display-4 fw-bold mb-3">{banner.title}</h1>
                                        {banner.subtitle && <p className="lead mb-4">{banner.subtitle}</p>}
                                        {banner.button_text && banner.button_link && (
                                            <Button as={Link} to={banner.button_link} variant="primary" size="lg" className="rounded-pill px-5 fw-semibold shadow">
                                                {banner.button_text}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </Carousel.Item>
                        );
                    })
                ) : (
                    <Carousel.Item>
                        <div
                            className="d-flex align-items-center justify-content-center text-center text-white"
                            style={{
                                height: '400px',
                                background: `linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 100%), url(${getPlaceholder(1200, 400, 'Welcome to Store')}) center/cover no-repeat`,
                            }}
                        >
                            <div className="p-4">
                                <h1 className="display-4 fw-bold mb-3">Welcome to Our Store</h1>
                                <p className="lead mb-4">Discover amazing products at unbeatable prices.</p>
                                <Button as={Link} to="/shop" variant="primary" size="lg" className="rounded-pill px-5 fw-semibold shadow">
                                    Shop Now
                                </Button>
                            </div>
                        </div>
                    </Carousel.Item>
                )}
            </Carousel>

            <Container className="py-4">
                {/* ---------- CATEGORIES SECTION ---------- */}
                <section className="mb-5">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2 className="fw-bold">Shop by Category</h2>
                        <Link to="/shop" className="text-primary fw-semibold text-decoration-none">
                            View All <i className="bi bi-arrow-right"></i>
                        </Link>
                    </div>
                    <Row xs={2} md={4} lg={6} className="g-3">
                        {categories.slice(0, 6).map((cat) => (
                            <Col key={cat.id}>
                                <Link
                                    to={`/shop?category=${cat.id}`}
                                    className="text-decoration-none text-center d-block p-3 bg-white rounded-4 shadow-sm hover-shadow transition-all"
                                    style={{ transition: 'transform 0.2s' }}
                                >
                                    <div
                                        className="bg-light rounded-circle d-flex align-items-center justify-content-center mx-auto mb-2"
                                        style={{ width: '70px', height: '70px' }}
                                    >
                                        <i className="bi bi-tag fs-2 text-primary"></i>
                                    </div>
                                    <span className="fw-semibold text-dark small">{cat.name}</span>
                                </Link>
                            </Col>
                        ))}
                    </Row>
                </section>

                {/* ---------- FEATURED PRODUCTS ---------- */}
                <section className="mb-5">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2 className="fw-bold">Featured Products</h2>
                        <Link to="/shop" className="text-primary fw-semibold text-decoration-none">
                            View All <i className="bi bi-arrow-right"></i>
                        </Link>
                    </div>
                    <Row xs={1} sm={2} md={3} lg={4} className="g-4">
                        {featuredProducts.map((product) => (
                            <Col key={product.id}>
                                <ProductCard product={product} addToCart={handleAddToCart} addingId={addingId} />
                            </Col>
                        ))}
                    </Row>
                </section>

                {/* ---------- NEW ARRIVALS (DUMMY) ---------- */}
                <section className="mb-5">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2 className="fw-bold">New Arrivals</h2>
                        <Link to="/shop?sort=latest" className="text-primary fw-semibold text-decoration-none">
                            View All <i className="bi bi-arrow-right"></i>
                        </Link>
                    </div>
                    <Row xs={1} sm={2} md={3} lg={4} className="g-4">
                        {newArrivals.map((product) => (
                            <Col key={product.id}>
                                <ProductCard product={product} addToCart={handleAddToCart} addingId={addingId} />
                            </Col>
                        ))}
                    </Row>
                </section>

                {/* ---------- BEST SELLERS (DUMMY) ---------- */}
                <section className="mb-5">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2 className="fw-bold">Best Sellers</h2>
                        <Link to="/shop?sort=sales" className="text-primary fw-semibold text-decoration-none">
                            View All <i className="bi bi-arrow-right"></i>
                        </Link>
                    </div>
                    <Row xs={1} sm={2} md={3} lg={4} className="g-4">
                        {bestSellers.map((product) => (
                            <Col key={product.id}>
                                <ProductCard product={product} addToCart={handleAddToCart} addingId={addingId} />
                            </Col>
                        ))}
                    </Row>
                </section>

                {/* ---------- FLASH SALE BANNER (DUMMY) ---------- */}
                <section className="mb-5">
                    <div
                        className="p-5 rounded-4 text-white text-center"
                        style={{
                            background: 'linear-gradient(135deg, #dc3545, #b02a37)',
                        }}
                    >
                        <h2 className="fw-bold display-6">⚡ Flash Sale – Up to 50% Off</h2>
                        <p className="lead mb-3">Hurry! Limited time offer on selected items.</p>
                        <Button as={Link} to="/shop" variant="light" className="rounded-pill px-5 fw-semibold">
                            Shop the Sale
                        </Button>
                        <div className="mt-3 text-white-50 small">
                            <i className="bi bi-clock me-1"></i> Ends in: <span className="fw-bold">02 : 14 : 37</span>
                        </div>
                    </div>
                </section>

                {/* ---------- BRAND LOGOS SECTION ---------- */}
                <section className="mb-5">
                    <h2 className="fw-bold text-center mb-4">Trusted by Leading Brands</h2>
                    <Row xs={3} md={6} className="g-3 align-items-center">
                        {brands.map((brand) => (
                            <Col key={brand.id} className="text-center">
                                <img
                                    src={brand.logo}
                                    alt={brand.name}
                                    className="img-fluid grayscale hover-grayscale-0 transition-all"
                                    style={{ maxHeight: '50px', opacity: 0.7 }}
                                />
                            </Col>
                        ))}
                    </Row>
                    <style>{`
                        .grayscale { filter: grayscale(100%); transition: filter 0.3s; }
                        .hover-grayscale-0:hover { filter: grayscale(0%); opacity: 1; }
                    `}</style>
                </section>

                {/* ---------- TESTIMONIALS ---------- */}
                <section className="mb-5">
                    <h2 className="fw-bold text-center mb-4">What Our Customers Say</h2>
                    <Row xs={1} md={3} className="g-4">
                        {testimonials.map((t) => (
                            <Col key={t.id}>
                                <Card className="border-0 shadow-sm h-100 text-center p-4 rounded-4">
                                    <Figure className="mb-3">
                                        <Figure.Image
                                            src={t.avatar}
                                            alt={t.name}
                                            roundedCircle
                                            style={{ width: '70px', height: '70px', objectFit: 'cover' }}
                                        />
                                    </Figure>
                                    <div className="mb-2 text-warning">
                                        {'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}
                                    </div>
                                    <Card.Text className="text-muted fst-italic">“{t.text}”</Card.Text>
                                    <Card.Title className="fw-bold fs-6">{t.name}</Card.Title>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </section>

                {/* ---------- LATEST BLOG POSTS ---------- */}
                <section className="mb-5">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h2 className="fw-bold">From Our Blog</h2>
                        <Link to="/blog" className="text-primary fw-semibold text-decoration-none">
                            View All <i className="bi bi-arrow-right"></i>
                        </Link>
                    </div>
                    <Row xs={1} md={3} className="g-4">
                        {blogPosts.map((post) => (
                            <Col key={post.id}>
                                <Card className="border-0 shadow-sm h-100 rounded-4 overflow-hidden">
                                    <Card.Img
                                        variant="top"
                                        src={post.image}
                                        style={{ height: '200px', objectFit: 'cover' }}
                                    />
                                    <Card.Body>
                                        <small className="text-muted">{post.date}</small>
                                        <Card.Title className="fw-bold fs-6 mt-2">{post.title}</Card.Title>
                                        <Card.Text className="text-muted small">{post.excerpt}</Card.Text>
                                        <Button as={Link} to={`/blog/${post.id}`} variant="outline-primary" size="sm" className="rounded-pill">
                                            Read More
                                        </Button>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </section>

                {/* ---------- IN-PAGE NEWSLETTER ---------- */}
                <section className="mb-5">
                    <div className="bg-primary bg-opacity-10 p-5 rounded-4 text-center">
                        <h3 className="fw-bold">Stay in the Loop</h3>
                        <p className="text-muted mb-3">Subscribe to get special offers, free giveaways, and early access.</p>
                        <Form className="d-flex justify-content-center gap-2 flex-wrap">
                            <Form.Control
                                type="email"
                                placeholder="Your email address"
                                className="rounded-pill border-0 shadow-sm"
                                style={{ maxWidth: '300px', padding: '0.6rem 1.5rem' }}
                            />
                            <Button variant="primary" className="rounded-pill px-4 fw-semibold">
                                Subscribe
                            </Button>
                        </Form>
                    </div>
                </section>

                {/* ---------- TRUST BADGES (Existing) ---------- */}
                <section className="mb-5">
                    <Row className="g-4 text-center">
                        <Col md={3} xs={6}>
                            <div className="p-3 bg-white rounded-4 shadow-sm">
                                <i className="bi bi-shield-check fs-1 text-primary"></i>
                                <h6 className="fw-bold mt-2">Secure Payment</h6>
                                <small className="text-muted">256‑bit encryption</small>
                            </div>
                        </Col>
                        <Col md={3} xs={6}>
                            <div className="p-3 bg-white rounded-4 shadow-sm">
                                <i className="bi bi-truck fs-1 text-primary"></i>
                                <h6 className="fw-bold mt-2">Fast Delivery</h6>
                                <small className="text-muted">2‑3 business days</small>
                            </div>
                        </Col>
                        <Col md={3} xs={6}>
                            <div className="p-3 bg-white rounded-4 shadow-sm">
                                <i className="bi bi-headset fs-1 text-primary"></i>
                                <h6 className="fw-bold mt-2">24/7 Support</h6>
                                <small className="text-muted">Dedicated team</small>
                            </div>
                        </Col>
                        <Col md={3} xs={6}>
                            <div className="p-3 bg-white rounded-4 shadow-sm">
                                <i className="bi bi-arrow-repeat fs-1 text-primary"></i>
                                <h6 className="fw-bold mt-2">Easy Returns</h6>
                                <small className="text-muted">30‑day policy</small>
                            </div>
                        </Col>
                    </Row>
                </section>
            </Container>

            <style>{`
                .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
                .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
                .hover-shadow { transition: box-shadow 0.3s ease, transform 0.3s ease; }
                .hover-shadow:hover { box-shadow: 0 1rem 2rem rgba(0,0,0,0.1) !important; transform: translateY(-4px); }
                .transition-all { transition: all 0.2s ease; }
                .carousel-item { transition: transform 0.6s ease-in-out; }
            `}</style>
        </main>
    );
};

export default Home;