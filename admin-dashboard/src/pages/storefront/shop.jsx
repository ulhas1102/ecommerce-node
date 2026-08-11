// src/pages/storefront/Shop.jsx
import { useState, useEffect, useMemo } from 'react';
import { Container, Row, Col, Card, Button, Form, Spinner, Pagination, Offcanvas, Badge, InputGroup } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import { toast, Toaster } from 'react-hot-toast';
import api from '../../utils/api';

const Shop = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addingId, setAddingId] = useState(null);

    // Filters & pagination
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
    const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
    const [sortOrder, setSortOrder] = useState('latest');
    const [priceRange, setPriceRange] = useState([0, 1000]); // min, max
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [maxPrice, setMaxPrice] = useState(1000); // for slider max
    const [showMobileFilter, setShowMobileFilter] = useState(false);
    const limit = 9; // products per page

    const imageBaseUrl = 'http://localhost:5000';

    // Load categories and determine max price from products
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get('/categories');
                setCategories(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error('Failed to load categories', err);
            }
        };
        fetchCategories();
    }, []);

    // Fetch products with filters
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                const params = new URLSearchParams();
                params.append('page', currentPage);
                params.append('limit', limit);
                if (selectedCategory) params.append('category', selectedCategory);
                if (searchQuery) params.append('search', searchQuery);
                if (sortOrder) params.append('sort', sortOrder);
                if (priceRange[0] > 0) params.append('minPrice', priceRange[0]);
                if (priceRange[1] < maxPrice) params.append('maxPrice', priceRange[1]);

                const res = await api.get(`/products?${params.toString()}`);
                const data = res.data;

                if (Array.isArray(data)) {
                    setProducts(data);
                    setTotalPages(1);
                    // calculate max price from all products (for slider)
                    const prices = data.map(p => parseFloat(p.price));
                    const max = Math.max(...prices, 1000);
                    setMaxPrice(max);
                    setPriceRange([0, max]);
                } else {
                    setProducts(data.products || []);
                    setTotalPages(data.totalPages || 1);
                    if (data.products && data.products.length) {
                        const prices = data.products.map(p => parseFloat(p.price));
                        const max = Math.max(...prices, 1000);
                        setMaxPrice(max);
                        setPriceRange([0, max]);
                    }
                }
            } catch (err) {
                toast.error('Failed to load products');
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [selectedCategory, searchQuery, sortOrder, currentPage, priceRange]);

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

    const handleCategorySelect = (catId) => {
        setSelectedCategory(catId);
        setCurrentPage(1);
        if (catId) {
            searchParams.set('category', catId);
        } else {
            searchParams.delete('category');
        }
        setSearchParams(searchParams);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        if (searchQuery) {
            searchParams.set('search', searchQuery);
        } else {
            searchParams.delete('search');
        }
        setSearchParams(searchParams);
    };

    const clearAllFilters = () => {
        setSelectedCategory('');
        setSearchQuery('');
        setSortOrder('latest');
        setPriceRange([0, maxPrice]);
        setCurrentPage(1);
        searchParams.delete('category');
        searchParams.delete('search');
        setSearchParams(searchParams);
    };

    const handlePriceChange = (e, index) => {
        const newRange = [...priceRange];
        newRange[index] = Number(e.target.value);
        setPriceRange(newRange);
        setCurrentPage(1);
    };

    // Memoized category count (optional – if API doesn't provide count, we can compute)
    const categoryCounts = useMemo(() => {
        const counts = {};
        products.forEach(p => {
            const catId = p.category_id?.toString() || '0';
            counts[catId] = (counts[catId] || 0) + 1;
        });
        return counts;
    }, [products]);

    const FilterContent = () => (
        <div className="p-3">
            <h5 className="fw-bold mb-4 d-flex align-items-center justify-content-between">
                Filters
                <Button variant="link" className="p-0 text-decoration-none text-primary" onClick={clearAllFilters}>
                    Clear all
                </Button>
            </h5>

            {/* Categories */}
            <div className="mb-4">
                <h6 className="text-uppercase text-muted small fw-bold mb-3">Categories</h6>
                <div className="d-flex flex-wrap gap-2">
                    <Button
                        variant={!selectedCategory ? 'primary' : 'outline-secondary'}
                        className={`rounded-pill px-4 py-1 fw-semibold ${!selectedCategory ? '' : 'text-dark'}`}
                        onClick={() => handleCategorySelect('')}
                        size="sm"
                    >
                        All
                    </Button>
                    {categories.map((cat) => (
                        <Button
                            key={cat.id}
                            variant={selectedCategory === String(cat.id) ? 'primary' : 'outline-secondary'}
                            className={`rounded-pill px-4 py-1 fw-semibold ${selectedCategory === String(cat.id) ? '' : 'text-dark'}`}
                            onClick={() => handleCategorySelect(String(cat.id))}
                            size="sm"
                        >
                            {cat.name}
                            <span className="ms-1 text-muted small">({categoryCounts[cat.id] || 0})</span>
                        </Button>
                    ))}
                </div>
            </div>

            {/* Price Range */}
            <div className="mb-4">
                <h6 className="text-uppercase text-muted small fw-bold mb-3">Price Range</h6>
                <div className="d-flex align-items-center gap-3">
                    <span className="small">${priceRange[0]}</span>
                    <Form.Range
                        min={0}
                        max={maxPrice}
                        value={priceRange[0]}
                        onChange={(e) => handlePriceChange(e, 0)}
                        className="flex-grow-1"
                    />
                    <Form.Range
                        min={0}
                        max={maxPrice}
                        value={priceRange[1]}
                        onChange={(e) => handlePriceChange(e, 1)}
                        className="flex-grow-1"
                    />
                    <span className="small">${priceRange[1]}</span>
                </div>
                <div className="d-flex justify-content-between text-muted small">
                    <span>Min</span>
                    <span>Max</span>
                </div>
            </div>

            {/* Sort */}
            <div>
                <h6 className="text-uppercase text-muted small fw-bold mb-3">Sort By</h6>
                <Form.Select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="rounded-pill bg-light border-0 shadow-sm py-2"
                >
                    <option value="latest">Latest</option>
                    <option value="price_low">Price: Low → High</option>
                    <option value="price_high">Price: High → Low</option>
                </Form.Select>
            </div>
        </div>
    );

    return (
        <Container fluid className="py-4 bg-light" style={{ minHeight: '100vh' }}>
            <Toaster position="top-right" toastOptions={{ duration: 2500 }} />

            {/* Header with search & filter toggle */}
            <Container>
                <Row className="align-items-center mb-4">
                    <Col md={6}>
                        <h2 className="fw-bold mb-1">Discover Products</h2>
                        <p className="text-muted small mb-0">Find exactly what you're looking for.</p>
                    </Col>
                    <Col md={6} className="d-flex gap-2 justify-content-md-end mt-3 mt-md-0">
                        <Form onSubmit={handleSearchSubmit} className="d-flex flex-grow-1" style={{ maxWidth: '300px' }}>
                            <InputGroup className="rounded-pill overflow-hidden shadow-sm">
                                <Form.Control
                                    type="search"
                                    placeholder="Search..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="border-0 bg-white"
                                />
                                <Button type="submit" variant="primary" className="rounded-pill">
                                    <i className="bi bi-search"></i>
                                </Button>
                            </InputGroup>
                        </Form>
                        <Button
                            variant="outline-secondary"
                            className="d-lg-none rounded-pill px-3"
                            onClick={() => setShowMobileFilter(true)}
                        >
                            <i className="bi bi-funnel"></i> Filters
                        </Button>
                    </Col>
                </Row>
            </Container>

            <Container>
                <Row className="g-4">
                    {/* Desktop Filter Sidebar */}
                    <Col lg={3} className="d-none d-lg-block">
                        <div className="sticky-top" style={{ top: '100px' }}>
                            <Card className="border-0 shadow-sm rounded-4 bg-white">
                                <FilterContent />
                            </Card>
                        </div>
                    </Col>

                    {/* Product Grid */}
                    <Col lg={9}>
                        {loading ? (
                            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
                                <Spinner animation="border" variant="primary" />
                            </div>
                        ) : products.length === 0 ? (
                            <div className="text-center py-5 bg-white rounded-4 shadow-sm p-5">
                                <i className="bi bi-box-seam fs-1 text-muted opacity-50 d-block mb-3"></i>
                                <h4 className="fw-bold">No products found</h4>
                                <p className="text-muted">Try adjusting your filters or search terms.</p>
                                <Button variant="primary" className="rounded-pill px-4" onClick={clearAllFilters}>
                                    Reset All Filters
                                </Button>
                            </div>
                        ) : (
                            <>
                                <Row xs={1} sm={2} md={3} className="g-4">
                                    {products.map((product) => {
                                        const displayImg = product.image_url?.startsWith('http')
                                            ? product.image_url
                                            : `${imageBaseUrl}${product.image_url}`;

                                        return (
                                            <Col key={product.id}>
                                                <Card className="border-0 shadow-sm h-100 rounded-4 overflow-hidden product-card">
                                                    <div className="position-relative overflow-hidden" style={{ height: '200px' }}>
                                                        <Link to={`/product/${product.id}`}>
                                                            <Card.Img
                                                                variant="top"
                                                                src={displayImg}
                                                                className="product-img"
                                                                style={{ height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
                                                            />
                                                        </Link>
                                                        {product.stock_quantity < 10 && product.stock_quantity > 0 && (
                                                            <Badge bg="warning" text="dark" className="position-absolute top-0 start-0 m-3 rounded-pill px-3 py-2">
                                                                Low Stock
                                                            </Badge>
                                                        )}
                                                        {product.stock_quantity === 0 && (
                                                            <Badge bg="secondary" className="position-absolute top-0 start-0 m-3 rounded-pill px-3 py-2">
                                                                Out of Stock
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <Card.Body className="d-flex flex-column">
                                                        <div className="mb-1">
                                                            <span className="text-uppercase text-primary fw-bold" style={{ fontSize: '0.65rem', letterSpacing: '0.5px' }}>
                                                                {product.category_name || 'Uncategorized'}
                                                            </span>
                                                        </div>
                                                        <Card.Title className="fw-bold text-dark fs-6 line-clamp-1">
                                                            <Link to={`/product/${product.id}`} className="text-decoration-none text-dark">
                                                                {product.name}
                                                            </Link>
                                                        </Card.Title>
                                                        <Card.Text className="text-muted small line-clamp-2">
                                                            {product.description || 'No description'}
                                                        </Card.Text>
                                                        <div className="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                                                            <span className="fw-bold fs-5 text-primary">${parseFloat(product.price).toFixed(2)}</span>
                                                            <Button
                                                                variant="outline-primary"
                                                                className="rounded-circle d-flex align-items-center justify-content-center p-0"
                                                                style={{ width: '38px', height: '38px' }}
                                                                title="Add to Cart"
                                                                disabled={addingId === product.id || product.stock_quantity === 0}
                                                                onClick={() => handleAddToCart(product)}
                                                            >
                                                                {addingId === product.id ? (
                                                                    <Spinner size="sm" animation="border" variant="primary" />
                                                                ) : (
                                                                    <i className="bi bi-cart-plus fs-6"></i>
                                                                )}
                                                            </Button>
                                                        </div>
                                                    </Card.Body>
                                                </Card>
                                            </Col>
                                        );
                                    })}
                                </Row>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="d-flex justify-content-center mt-5">
                                        <Pagination>
                                            <Pagination.Prev
                                                disabled={currentPage === 1}
                                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                            />
                                            {[...Array(totalPages)].map((_, idx) => (
                                                <Pagination.Item
                                                    key={idx + 1}
                                                    active={idx + 1 === currentPage}
                                                    onClick={() => setCurrentPage(idx + 1)}
                                                >
                                                    {idx + 1}
                                                </Pagination.Item>
                                            ))}
                                            <Pagination.Next
                                                disabled={currentPage === totalPages}
                                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                            />
                                        </Pagination>
                                    </div>
                                )}
                            </>
                        )}
                    </Col>
                </Row>
            </Container>

            {/* Mobile filter offcanvas */}
            <Offcanvas show={showMobileFilter} onHide={() => setShowMobileFilter(false)} placement="start">
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>Filters</Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <FilterContent />
                </Offcanvas.Body>
            </Offcanvas>

            {/* Custom styles */}
            <style>{`
                .line-clamp-1 {
                  display: -webkit-box;
                  -webkit-line-clamp: 1;
                  -webkit-box-orient: vertical;
                  overflow: hidden;
                }
                .line-clamp-2 {
                  display: -webkit-box;
                  -webkit-line-clamp: 2;
                  -webkit-box-orient: vertical;
                  overflow: hidden;
                }
                .product-card:hover .product-img {
                  transform: scale(1.05);
                }
                .product-card {
                  transition: box-shadow 0.3s ease, transform 0.3s ease;
                }
                .product-card:hover {
                  box-shadow: 0 20px 40px rgba(0,0,0,0.08) !important;
                  transform: translateY(-4px);
                }
                .form-range::-webkit-slider-thumb {
                  background: #0d6efd;
                }
                .form-range::-moz-range-thumb {
                  background: #0d6efd;
                }
            `}</style>
        </Container>
    );
};

export default Shop;