// src/pages/admin/Categories.js
import { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Card, Button, Table, Badge, Modal, Form, InputGroup,
    Spinner, Alert, Container, Image, Row, Col
} from 'react-bootstrap';
import { toast, Toaster } from 'react-hot-toast';
import api from '../../utils/api';

const Categories = () => {
    // ----- State -----
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Search filter
    const [searchTerm, setSearchTerm] = useState('');

    // Add/Edit Modal
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        parent_id: '',
        is_active: true,
        image: null
    });

    // Delete Modal
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const imageBaseUrl = 'http://localhost:5000'; // Adjust if your backend URL is different

    // ----- Data Fetching -----
    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            // Fetch flat list including inactive categories for the admin panel
            const res = await api.get('/categories?format=flat&includeInactive=true');
            setCategories(res.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load categories');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    // ----- Helpers -----
    const getParentName = (parentId) => {
        if (!parentId) return 'None (Top Level)';
        const parent = categories.find(c => c.id === parentId);
        return parent ? parent.name : 'Unknown';
    };

    const resetForm = () => {
        setFormData({ name: '', description: '', parent_id: '', is_active: true, image: null });
        setEditingCategory(null);
        setImagePreview(null);
    };

    // ----- Modal Handlers -----
    const handleShowAdd = () => {
        resetForm();
        setShowModal(true);
    };

    const handleShowEdit = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            description: category.description || '',
            parent_id: category.parent_id || '',
            is_active: category.is_active === 1 || category.is_active === true,
            image: null
        });
        setImagePreview(category.image_url ? `${imageBaseUrl}${category.image_url}` : null);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        resetForm();
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData((prev) => ({ ...prev, image: file }));
            setImagePreview(URL.createObjectURL(file));
        }
    };

    // ----- Submit (Add/Edit) -----
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitLoading(true);

        const uploadData = new FormData();
        uploadData.append('name', formData.name);
        uploadData.append('description', formData.description);
        uploadData.append('is_active', formData.is_active ? 1 : 0);
        if (formData.parent_id) uploadData.append('parent_id', formData.parent_id);
        if (formData.image) uploadData.append('image', formData.image);

        try {
            if (editingCategory) {
                await api.put(`/categories/${editingCategory.id}`, uploadData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                toast.success('Category updated successfully!');
            } else {
                await api.post('/categories', uploadData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                toast.success('Category created successfully!');
            }
            handleCloseModal();
            fetchCategories(); // refresh list
        } catch (err) {
            toast.error(err.response?.data?.message || 'Operation failed');
        } finally {
            setSubmitLoading(false);
        }
    };

    // ----- Delete -----
    const handleDeleteClick = (category) => {
        setCategoryToDelete(category);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = async () => {
        if (!categoryToDelete) return;
        setDeleteLoading(true);
        try {
            await api.delete(`/categories/${categoryToDelete.id}`);
            toast.success('Category deleted permanently');
            setShowDeleteModal(false);
            fetchCategories();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Delete failed');
        } finally {
            setDeleteLoading(false);
            setCategoryToDelete(null);
        }
    };

    // ----- Filtering -----
    const filteredCategories = useMemo(() => {
        if (!searchTerm) return categories;
        const lower = searchTerm.toLowerCase();
        return categories.filter((cat) =>
            cat.name.toLowerCase().includes(lower) ||
            (cat.slug && cat.slug.toLowerCase().includes(lower))
        );
    }, [categories, searchTerm]);

    // ----- Render -----
    if (loading) {
        return (
            <div className="d-flex flex-column justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="grow" variant="primary" className="mb-3" />
                <h5 className="text-muted fw-semibold">Loading categories...</h5>
            </div>
        );
    }

    if (error) {
        return <Alert variant="danger" className="shadow-sm border-0 m-4">{error}</Alert>;
    }

    return (
        <div className="pb-4">
            <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

            {/* Top Page Header */}
            <div className="d-flex justify-content-between align-items-end mb-4">
                <div>
                    <h3 className="fw-bold text-dark mb-1">Category Management</h3>
                    <p className="text-muted mb-0">Organize your store's taxonomy, sub-categories, and banners.</p>
                </div>
                <Button variant="primary" className="px-4 py-2 shadow-sm fw-semibold" onClick={handleShowAdd}>
                    <i className="bi bi-plus-lg me-2"></i> Add Category
                </Button>
            </div>

            <Card className="shadow-sm border-0" style={{ borderRadius: '12px' }}>
                {/* Pro Filter Bar */}
                <Card.Header className="bg-white border-bottom py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3" style={{ borderTopLeftRadius: '12px', borderTopRightRadius: '12px' }}>
                    <div className="d-flex align-items-center gap-3">
                        <span className="text-muted small fw-semibold">
                            Showing <span className="text-primary">{filteredCategories.length}</span> categories
                        </span>
                    </div>

                    <InputGroup style={{ maxWidth: '350px' }} className="shadow-sm">
                        <InputGroup.Text className="bg-white border-end-0 text-muted">
                            <i className="bi bi-search"></i>
                        </InputGroup.Text>
                        <Form.Control
                            className="border-start-0 ps-0 bg-white"
                            placeholder="Search categories or slugs..."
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
                                    <th className="border-0 px-4 py-3 text-muted fw-semibold" style={{ width: '80px', fontSize: '0.85rem', letterSpacing: '0.5px' }}>IMG</th>
                                    <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>CATEGORY & SLUG</th>
                                    <th className="border-0 py-3 text-muted fw-semibold" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>PARENT</th>
                                    <th className="border-0 py-3 text-muted fw-semibold text-center" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>STATUS</th>
                                    <th className="border-0 py-3 text-muted fw-semibold text-center" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>PRODUCTS</th>
                                    <th className="border-0 py-3 text-end px-4 text-muted fw-semibold" style={{ fontSize: '0.85rem', letterSpacing: '0.5px' }}>ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCategories.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5">
                                            <div className="text-muted d-flex flex-column align-items-center">
                                                <i className="bi bi-tags fs-1 mb-2 opacity-50"></i>
                                                <span className="fw-semibold">No categories found matching your filter.</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredCategories.map((cat) => (
                                        <tr key={cat.id} style={{ transition: 'background-color 0.2s ease', opacity: cat.is_active ? 1 : 0.6 }}>
                                            <td className="px-4 py-3">
                                                <Image
                                                    src={cat.image_url ? `${imageBaseUrl}${cat.image_url}` : 'https://via.placeholder.com/48?text=N/A'}
                                                    alt={cat.name}
                                                    width={48}
                                                    height={48}
                                                    rounded
                                                    className="shadow-sm border"
                                                    style={{ objectFit: 'cover' }}
                                                />
                                            </td>
                                            <td className="py-3">
                                                <span className="fw-bold text-dark d-block">{cat.name}</span>
                                                <span className="text-muted small">/{cat.slug}</span>
                                            </td>
                                            <td className="py-3 text-muted small fw-medium">
                                                {getParentName(cat.parent_id)}
                                            </td>
                                            <td className="py-3 text-center">
                                                {cat.is_active ? (
                                                    <Badge bg="success" className="bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill fw-bold">Active</Badge>
                                                ) : (
                                                    <Badge bg="secondary" className="bg-opacity-10 text-secondary border border-secondary border-opacity-25 px-3 py-2 rounded-pill fw-bold">Hidden</Badge>
                                                )}
                                            </td>
                                            <td className="py-3 text-center">
                                                <Badge bg="info" className="bg-opacity-10 text-info border border-info border-opacity-25 px-3 py-2 rounded-pill fw-bold">
                                                    {cat.product_count ?? 0} Items
                                                </Badge>
                                            </td>
                                            <td className="py-3 text-end px-4">
                                                <Button variant="light" size="sm" className="me-2 text-primary shadow-sm" onClick={() => handleShowEdit(cat)} title="Edit Category">
                                                    <i className="bi bi-pencil-fill"></i>
                                                </Button>
                                                <Button variant="light" size="sm" className="text-danger shadow-sm" onClick={() => handleDeleteClick(cat)} disabled={cat.product_count > 0} title={cat.product_count > 0 ? 'Cannot delete category with associated products' : 'Delete Category'}>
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

            {/* ----- Add/Edit Modal ----- */}
            <Modal show={showModal} onHide={handleCloseModal} backdrop="static" centered size="lg">
                <Form onSubmit={handleSubmit}>
                    <Modal.Header closeButton className="border-0 pb-0">
                        <Modal.Title className="fw-bold fs-4 d-flex align-items-center">
                            <i className={`bi ${editingCategory ? 'bi-pencil-square text-primary' : 'bi-folder-plus text-primary'} me-2`}></i>
                            {editingCategory ? 'Edit Category' : 'Create Category'}
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="px-4 py-4">
                        <Row>
                            <Form.Group as={Col} md={8} className="mb-4">
                                <Form.Label className="fw-semibold text-dark">Category Name *</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="e.g. Laptops & Computers"
                                    required
                                    autoFocus
                                    className="shadow-sm border-light-subtle py-2"
                                />
                                <Form.Text className="text-muted small">The URL slug will be auto-generated from the name.</Form.Text>
                            </Form.Group>

                            <Form.Group as={Col} md={4} className="mb-4">
                                <Form.Label className="fw-semibold text-dark">Visibility</Form.Label>
                                <div className="mt-2">
                                    <Form.Check
                                        type="switch"
                                        id="active-switch"
                                        name="is_active"
                                        label={formData.is_active ? "Active (Visible)" : "Hidden"}
                                        checked={formData.is_active}
                                        onChange={handleInputChange}
                                        className="fs-5"
                                    />
                                </div>
                            </Form.Group>
                        </Row>

                        <Form.Group className="mb-4">
                            <Form.Label className="fw-semibold text-dark">Parent Category</Form.Label>
                            <Form.Select
                                name="parent_id"
                                value={formData.parent_id}
                                onChange={handleInputChange}
                                className="shadow-sm border-light-subtle"
                            >
                                <option value="">None (Top Level Category)</option>
                                {categories
                                    .filter(c => !editingCategory || c.id !== editingCategory.id) // Prevent setting self as parent
                                    .map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                            </Form.Select>
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label className="fw-semibold text-dark">Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Write a short description for SEO (optional)..."
                                className="shadow-sm border-light-subtle"
                            />
                        </Form.Group>

                        {/* Image Upload Area */}
                        <Form.Group className="mb-2">
                            <Form.Label className="fw-semibold text-dark">Category Banner/Image</Form.Label>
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
                                        {editingCategory ? 'Upload to replace existing image.' : 'Upload an image for the category card.'}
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
                            {submitLoading ? <Spinner size="sm" animation="border" /> : (editingCategory ? 'Save Changes' : 'Create Category')}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* ----- High-Priority Delete Confirmation Modal ----- */}
            <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered backdrop="static">
                <Modal.Body className="p-5 text-center">
                    <div className="mb-4">
                        <i className="bi bi-exclamation-triangle-fill text-danger" style={{ fontSize: '4rem' }}></i>
                    </div>
                    <h4 className="fw-bold mb-3">Delete "{categoryToDelete?.name}"?</h4>
                    <p className="text-muted mb-4">
                        Are you sure you want to delete this category? This action cannot be reversed.
                    </p>

                    {categoryToDelete?.product_count > 0 && (
                        <Alert variant="warning" className="text-start mb-4 shadow-sm border-warning border-opacity-50">
                            <i className="bi bi-info-circle-fill me-2"></i>
                            <strong>Action Blocked:</strong> This category contains <strong>{categoryToDelete.product_count} product(s)</strong>. You must reassign or delete those products before removing this category.
                        </Alert>
                    )}

                    <div className="d-flex justify-content-center gap-3">
                        <Button variant="light" className="px-4 fw-semibold shadow-sm" onClick={() => setShowDeleteModal(false)} disabled={deleteLoading}>
                            Keep Category
                        </Button>
                        <Button
                            variant="danger"
                            className="px-4 fw-semibold shadow-sm"
                            onClick={handleDeleteConfirm}
                            disabled={deleteLoading || categoryToDelete?.product_count > 0}
                        >
                            {deleteLoading ? <Spinner size="sm" animation="border" /> : 'Yes, Delete It'}
                        </Button>
                    </div>
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default Categories;