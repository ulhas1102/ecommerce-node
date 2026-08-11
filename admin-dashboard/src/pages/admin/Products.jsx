// src/pages/admin/Products.js
import { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Table, Card, Badge, Spinner, Alert, Button, Modal, Form,
    InputGroup, Row, Col, Container, Image
} from 'react-bootstrap';
import toast, { Toaster } from 'react-hot-toast';
import api from '../../utils/api';

// ---------- Pro Theme Helpers ----------
const getStockBadge = (quantity) => {
    const q = Number(quantity) || 0;
    if (q > 20) {
        return (
            <Badge bg="success" className="bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill">
                <i className="bi bi-check-circle-fill me-1"></i> {q} In Stock
            </Badge>
        );
    }
    if (q > 5) {
        return (
            <Badge bg="warning" className="bg-opacity-10 text-warning border border-warning border-opacity-25 px-3 py-2 rounded-pill">
                <i className="bi bi-exclamation-triangle-fill me-1"></i> {q} Low Stock
            </Badge>
        );
    }
    return (
        <Badge bg="danger" className="bg-opacity-10 text-danger border border-danger border-opacity-25 px-3 py-2 rounded-pill">
            <i className="bi bi-x-circle-fill me-1"></i> {q === 0 ? 'Out of Stock' : `${q} Critical`}
        </Badge>
    );
};

// ----------------------------------------------
// Custom Hook for Product & Category Data
// ----------------------------------------------
const useProducts = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProducts = useCallback(async () => {
        try {
            const res = await api.get('/products');
            // Handle both flat array or paginated object structure
            setProducts(Array.isArray(res.data) ? res.data : (res.data.products || []));
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load products');
        }
    }, []);

    const fetchCategories = useCallback(async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
        } catch (err) {
            console.error('Category fetch error:', err);
        }
    }, []);

    const loadAll = useCallback(async () => {
        setLoading(true);
        setError(null);
        await Promise.all([fetchProducts(), fetchCategories()]);
        setLoading(false);
    }, [fetchProducts, fetchCategories]);

    useEffect(() => {
        loadAll();
    }, [loadAll]);

    return { products, categories, loading, error, refetch: loadAll };
};

// ----------------------------------------------
// Main Component
// ----------------------------------------------
const Products = () => {
    const { products, categories, loading, error, refetch } = useProducts();

    // Filtering States
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    // Add/Edit Modal States
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);

    // Delete Modal States
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // Form Data (Including Variations array support)
    const [formData, setFormData] = useState({
        name: '',
        category_id: '',
        price: '',
        stock_quantity: '',
        description: '',
        image: null,
        variations: [] // Array of { variation_name, variation_value, price_adjustment, stock_quantity }
    });

    const imageBaseUrl = 'http://localhost:5000';

    // Reset Form
    const resetForm = () => {
        setFormData({
            name: '',
            category_id: '',
            price: '',
            stock_quantity: '',
            description: '',
            image: null,
            variations: []
        });
        setEditingProduct(null);
        setImagePreview(null);
    };

    // Open Add Modal
    const handleShowAdd = () => {
        resetForm();
        setShowModal(true);
    };

    // Open Edit Modal (Fetches full product details including variations)
    const handleShowEdit = async (product) => {
        try {
            const res = await api.get(`/products/${product.id}`);
            const fullProduct = res.data;

            setEditingProduct(fullProduct);
            setFormData({
                name: fullProduct.name,
                category_id: fullProduct.category_id || '',
                price: fullProduct.price,
                stock_quantity: fullProduct.stock_quantity,
                description: fullProduct.description || '',
                image: null,
                variations: fullProduct.variations || []
            });
            setImagePreview(fullProduct.image_url ? `${imageBaseUrl}${fullProduct.image_url}` : null);
            setShowModal(true);
        } catch (err) {
            toast.error('Failed to load product details');
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        resetForm();
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData((prev) => ({ ...prev, image: file }));
            setImagePreview(URL.createObjectURL(file));
        }
    };

    // --- Variation Row Handlers ---
    const handleAddVariation = () => {
        setFormData(prev => ({
            ...prev,
            variations: [...prev.variations, { variation_name: 'Size', variation_value: '', price_adjustment: 0, stock_quantity: 0 }]
        }));
    };

    const handleVariationChange = (index, field, value) => {
        const updated = [...formData.variations];
        updated[index][field] = value;
        setFormData(prev => ({ ...prev, variations: updated }));
    };

    const handleRemoveVariation = (index) => {
        const updated = formData.variations.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, variations: updated }));
    };

    // Submit Handler (Add / Edit)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitLoading(true);

        const uploadData = new FormData();
        uploadData.append('name', formData.name);
        uploadData.append('category_id', formData.category_id);
        uploadData.append('price', formData.price);
        uploadData.append('stock_quantity', formData.stock_quantity);
        uploadData.append('description', formData.description);
        uploadData.append('variations', JSON.stringify(formData.variations));
        if (formData.image) uploadData.append('image', formData.image);

        try {
            if (editingProduct) {
                await api.put(`/products/${editingProduct.id}`, uploadData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                toast.success('Product updated successfully!');
            } else {
                await api.post('/products', uploadData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                toast.success('Product created successfully!');
            }

            handleCloseModal();
            refetch();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Operation failed');
        } finally {
            setSubmitLoading(false);
        }
    };

    // Delete Handlers
    const handleDeleteClick = (product) => {
        setProductToDelete(product);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = async () => {
        if (!productToDelete) return;
        setDeleteLoading(true);
        try {
            await api.delete(`/products/${productToDelete.id}`);
            toast.success('Product deleted successfully');
            setShowDeleteModal(false);
            refetch();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Delete failed');
        } finally {
            setDeleteLoading(false);
            setProductToDelete(null);
        }
    };

    // Advanced Multi-field Filtering
    const filteredProducts = useMemo(() => {
        return products.filter((p) => {
            const matchesSearch =
                !searchTerm ||
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.category_name && p.category_name.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesCategory =
                selectedCategory === 'all' || p.category_id?.toString() === selectedCategory.toString();

            return matchesSearch && matchesCategory;
        });
    }, [products, searchTerm, selectedCategory]);

    if (loading) {
        return (
            <div className="d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="grow" variant="primary" className="mb-3" />
                <h5 className="text-muted fw-semibold">Loading product catalog...</h5>
            </div>
        );
    }

    if (error) return <Alert variant="danger" className="shadow-sm border-0 m-4">{error}</Alert>;

    return (
        <div className="pb-4">
            <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

            {/* Top Page Header */}
            <div className="d-flex justify-content-between align-items-end mb-4">
                <div>
                    <h3 className="fw-bold text-dark mb-1">Product Catalog</h3>
                    <p className="text-muted mb-0">Manage inventory, dynamic variations, pricing, and visual assets.</p>
                </div>
                <Button variant="primary" className="px-4 py-2 shadow-sm fw-semibold" onClick={handleShowAdd}>
                    <i className="bi bi-plus-lg me-2"></i> Add New Product
                </Button>
            </div>

            {/* Main Table Card */}
            <Card className="shadow-sm border-0" style={{ borderRadius: '12px' }}>
                <Card.Header className="bg-white border-bottom py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3" style={{ borderTopLeftRadius: '12px', borderTopRightRadius: '12px' }}>
                    <div className="d-flex align-items-center gap-3">
                        <div className="bg-light rounded d-flex align-items-center px-3 py-2 border shadow-sm">
                            <i className="bi bi-tags text-muted me-2"></i>
                            <select
                                className="bg-transparent border-0 text-dark fw-semibold"
                                style={{ outline: 'none', cursor: 'pointer' }}
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <option value="all">All Categories</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                        <span className="text-muted small fw-semibold d-none d-md-inline">
                            Showing <span className="text-primary">{filteredProducts.length}</span> items
                        </span>
                    </div>

                    <InputGroup style={{ maxWidth: '350px' }} className="shadow-sm">
                        <InputGroup.Text className="bg-white border-end-0 text-muted">
                            <i className="bi bi-search"></i>
                        </InputGroup.Text>
                        <Form.Control
                            className="border-start-0 ps-0 bg-white"
                            placeholder="Search products..."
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
                    <div className="table-responsive">
                        <Table hover className="mb-0 table-hover-custom align-middle">
                            <thead className="bg-light">
                                <tr>
                                    <th className="border-0 px-4 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem' }}>PRODUCT</th>
                                    <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem' }}>CATEGORY</th>
                                    <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem' }}>PRICE</th>
                                    <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem' }}>STOCK STATUS</th>
                                    <th className="border-0 py-3 text-end px-4 text-muted fw-semibold" style={{ fontSize: '0.85rem' }}>ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-5">
                                            <div className="text-muted d-flex flex-column align-items-center">
                                                <i className="bi bi-box-seam fs-1 mb-2 opacity-50"></i>
                                                <span className="fw-semibold">No products found matching your filter.</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProducts.map((product) => (
                                        <tr key={product.id} className="align-middle">
                                            <td className="px-4 py-3">
                                                <div className="d-flex align-items-center">
                                                    <Image
                                                        src={product.image_url ? `${imageBaseUrl}${product.image_url}` : 'https://via.placeholder.com/80'}
                                                        alt={product.name}
                                                        width={48}
                                                        height={48}
                                                        rounded
                                                        className="shadow-sm border me-3"
                                                        style={{ objectFit: 'cover' }}
                                                    />
                                                    <div>
                                                        <span className="fw-bold text-dark d-block mb-0">{product.name}</span>
                                                        <span className="text-muted small">ID: #{product.id}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3">
                                                <Badge bg="secondary" className="bg-opacity-10 text-secondary border border-secondary border-opacity-25 px-3 py-2 rounded-pill">
                                                    {product.category_name || 'Uncategorized'}
                                                </Badge>
                                            </td>
                                            <td className="py-3 fw-bold text-dark fs-6">
                                                ${parseFloat(product.price).toFixed(2)}
                                            </td>
                                            <td className="py-3">
                                                {getStockBadge(product.stock_quantity)}
                                            </td>
                                            <td className="py-3 text-end px-4">
                                                <Button variant="light" size="sm" className="me-2 text-primary shadow-sm" onClick={() => handleShowEdit(product)} title="Edit Product">
                                                    <i className="bi bi-pencil-fill"></i>
                                                </Button>
                                                <Button variant="light" size="sm" className="text-danger shadow-sm" onClick={() => handleDeleteClick(product)} title="Delete Product">
                                                    <i className="bi bi-trash-fill"></i>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </Table>
                    </div>
                </Card.Body>
            </Card>

            {/* Add/Edit Product Modal with Variations Builder */}
            <Modal show={showModal} onHide={handleCloseModal} backdrop="static" size="lg" centered>
                <Form onSubmit={handleSubmit}>
                    <Modal.Header closeButton className="border-0 pb-0">
                        <Modal.Title className="fw-bold fs-4 d-flex align-items-center">
                            <i className={`bi ${editingProduct ? 'bi-pencil-square text-primary' : 'bi-plus-circle text-primary'} me-2`}></i>
                            {editingProduct ? 'Edit Product Details' : 'Create New Product'}
                        </Modal.Title>
                    </Modal.Header>

                    <Modal.Body className="px-4 py-4" style={{ maxHeight: '75vh', overflowY: 'auto' }}>
                        <Row>
                            <Form.Group as={Col} md={7} className="mb-3">
                                <Form.Label className="fw-semibold text-dark">Product Name *</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="e.g. Developer Pro Wireless Headset"
                                    required
                                />
                            </Form.Group>

                            <Form.Group as={Col} md={5} className="mb-3">
                                <Form.Label className="fw-semibold text-dark">Category *</Form.Label>
                                <Form.Select
                                    name="category_id"
                                    value={formData.category_id}
                                    onChange={handleInputChange}
                                    required
                                >
                                    <option value="">Select Category...</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Row>

                        <Row>
                            <Form.Group as={Col} md={6} className="mb-3">
                                <Form.Label className="fw-semibold text-dark">Base Price *</Form.Label>
                                <InputGroup>
                                    <InputGroup.Text className="bg-light text-muted fw-bold">$</InputGroup.Text>
                                    <Form.Control
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        placeholder="0.00"
                                        required
                                    />
                                </InputGroup>
                            </Form.Group>

                            <Form.Group as={Col} md={6} className="mb-3">
                                <Form.Label className="fw-semibold text-dark">Stock Quantity *</Form.Label>
                                <InputGroup>
                                    <Form.Control
                                        type="number"
                                        min="0"
                                        name="stock_quantity"
                                        value={formData.stock_quantity}
                                        onChange={handleInputChange}
                                        placeholder="0"
                                        required
                                    />
                                    <InputGroup.Text className="bg-light text-muted">Units</InputGroup.Text>
                                </InputGroup>
                            </Form.Group>
                        </Row>

                        <Form.Group className="mb-4">
                            <Form.Label className="fw-semibold text-dark">Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Write a brief overview of features, specs, or details..."
                            />
                        </Form.Group>

                        {/* --- Advanced Product Variations Section --- */}
                        <div className="border-top pt-3 mb-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <div>
                                    <h6 className="fw-bold mb-0 text-dark">Product Variations (Sizes, Colors, etc.)</h6>
                                    <small className="text-muted">Add specific options with distinct pricing adjustments and stock counts.</small>
                                </div>
                                <Button variant="outline-primary" size="sm" onClick={handleAddVariation} className="fw-semibold">
                                    <i className="bi bi-plus-lg me-1"></i> Add Variation
                                </Button>
                            </div>

                            {formData.variations.length === 0 ? (
                                <div className="text-center py-3 bg-light rounded border border-dashed text-muted small">
                                    No variations added yet. Click "Add Variation" if this product comes in different sizes or colors.
                                </div>
                            ) : (
                                formData.variations.map((v, index) => (
                                    <div key={index} className="p-3 bg-light rounded mb-3 border position-relative">
                                        <Row className="g-2 align-items-center">
                                            <Col md={3}>
                                                <Form.Label className="small text-muted mb-1">Type (e.g. Size)</Form.Label>
                                                <Form.Control
                                                    size="sm"
                                                    type="text"
                                                    value={v.variation_name}
                                                    onChange={(e) => handleVariationChange(index, 'variation_name', e.target.value)}
                                                    placeholder="Size / Color"
                                                    required
                                                />
                                            </Col>
                                            <Col md={3}>
                                                <Form.Label className="small text-muted mb-1">Value (e.g. XL)</Form.Label>
                                                <Form.Control
                                                    size="sm"
                                                    type="text"
                                                    value={v.variation_value}
                                                    onChange={(e) => handleVariationChange(index, 'variation_value', e.target.value)}
                                                    placeholder="XL / Red"
                                                    required
                                                />
                                            </Col>
                                            <Col md={2}>
                                                <Form.Label className="small text-muted mb-1">Price (+/-)</Form.Label>
                                                <Form.Control
                                                    size="sm"
                                                    type="number"
                                                    step="0.01"
                                                    value={v.price_adjustment}
                                                    onChange={(e) => handleVariationChange(index, 'price_adjustment', e.target.value)}
                                                    placeholder="0.00"
                                                />
                                            </Col>
                                            <Col md={3}>
                                                <Form.Label className="small text-muted mb-1">Stock Qty</Form.Label>
                                                <Form.Control
                                                    size="sm"
                                                    type="number"
                                                    min="0"
                                                    value={v.stock_quantity}
                                                    onChange={(e) => handleVariationChange(index, 'stock_quantity', e.target.value)}
                                                    placeholder="0"
                                                    required
                                                />
                                            </Col>
                                            <Col md={1} className="text-end pt-3">
                                                <Button variant="outline-danger" size="sm" onClick={() => handleRemoveVariation(index)} title="Remove Variation">
                                                    <i className="bi bi-trash"></i>
                                                </Button>
                                            </Col>
                                        </Row>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Image Upload Area with Live Preview */}
                        <Form.Group className="mb-2">
                            <Form.Label className="fw-semibold text-dark">Product Image</Form.Label>
                            <div className="d-flex align-items-center gap-3">
                                {imagePreview && (
                                    <Image
                                        src={imagePreview}
                                        alt="Preview"
                                        width={64}
                                        height={64}
                                        rounded
                                        className="border shadow-sm"
                                        style={{ objectFit: 'cover' }}
                                    />
                                )}
                                <div className="flex-grow-1">
                                    <Form.Control
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="shadow-sm"
                                    />
                                    <Form.Text className="text-muted">
                                        {editingProduct ? 'Upload a new file only if you wish to replace the existing image.' : 'Upload PNG, JPG, or WEBP images up to 5MB.'}
                                    </Form.Text>
                                </div>
                            </div>
                        </Form.Group>
                    </Modal.Body>

                    <Modal.Footer className="border-0 bg-light rounded-bottom-4">
                        <Button variant="outline-secondary" className="px-4 fw-semibold" onClick={handleCloseModal} disabled={submitLoading}>
                            Cancel
                        </Button>
                        <Button variant="primary" type="submit" disabled={submitLoading} className="px-4 fw-semibold shadow-sm">
                            {submitLoading ? <Spinner size="sm" animation="border" /> : editingProduct ? 'Save Changes' : 'Create Product'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* High-Priority Delete Confirmation Modal */}
            <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered backdrop="static">
                <Modal.Body className="p-5 text-center">
                    <div className="mb-4">
                        <i className="bi bi-exclamation-triangle-fill text-danger" style={{ fontSize: '4rem' }}></i>
                    </div>
                    <h4 className="fw-bold mb-3">Delete "{productToDelete?.name}"?</h4>
                    <p className="text-muted mb-4">
                        Are you sure you want to remove this product from your inventory? This action is permanent and cannot be undone.
                    </p>
                    <div className="d-flex justify-content-center gap-3">
                        <Button variant="light" className="px-4 fw-semibold shadow-sm" onClick={() => setShowDeleteModal(false)} disabled={deleteLoading}>
                            Keep Product
                        </Button>
                        <Button variant="danger" className="px-4 fw-semibold shadow-sm" onClick={handleDeleteConfirm} disabled={deleteLoading}>
                            {deleteLoading ? <Spinner size="sm" animation="border" /> : 'Yes, Delete It'}
                        </Button>
                    </div>
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default Products;