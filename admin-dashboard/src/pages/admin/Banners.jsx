import { useState, useEffect, useCallback } from 'react';
import { Container, Card, Table, Button, Modal, Form, Spinner, Badge, Row, Col } from 'react-bootstrap';
import Cropper from 'react-easy-crop';
import { toast, Toaster } from 'react-hot-toast';
import api from '../../utils/api';

const Banners = () => {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // Form fields
    const [title, setTitle] = useState('');
    const [subtitle, setSubtitle] = useState('');
    const [buttonText, setButtonText] = useState('');
    const [buttonLink, setButtonLink] = useState('');
    const [priority, setPriority] = useState(0);
    const [isActive, setIsActive] = useState(true);

    // Cropper State
    const [imageSrc, setImageSrc] = useState(null);
    const [croppedImageFile, setCroppedImageFile] = useState(null);
    const [croppedImageUrlPreview, setCroppedImageUrlPreview] = useState('');
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [showCropperModal, setShowCropperModal] = useState(false);

    const fetchBanners = async () => {
        try {
            setLoading(true);
            const res = await api.get('/banners/admin/all');
            setBanners(res.data);
        } catch (err) {
            toast.error('Failed to load banners');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBanners();
    }, []);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            const reader = new FileReader();
            reader.readAsDataURL(e.target.files[0]);
            reader.onload = () => {
                setImageSrc(reader.result);
                setShowCropperModal(true);
            };
        }
    };

    const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const createImage = (url) =>
        new Promise((resolve, reject) => {
            const image = new Image();
            image.addEventListener('load', () => resolve(image));
            image.addEventListener('error', (error) => reject(error));
            image.setAttribute('crossOrigin', 'anonymous');
            image.src = url;
        });

    const getCroppedImg = async (imageSrc, pixelCrop) => {
        const image = await createImage(imageSrc);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = pixelCrop.width;
        canvas.height = pixelCrop.height;

        ctx.drawImage(
            image,
            pixelCrop.x,
            pixelCrop.y,
            pixelCrop.width,
            pixelCrop.height,
            0,
            0,
            pixelCrop.width,
            pixelCrop.height
        );

        return new Promise((resolve) => {
            canvas.toBlob((file) => {
                resolve(file);
            }, 'image/jpeg');
        });
    };

    const handleCropSave = async () => {
        try {
            const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
            const file = new File([croppedBlob], "banner.jpg", { type: "image/jpeg" });
            setCroppedImageFile(file);
            setCroppedImageUrlPreview(URL.createObjectURL(file));
            setShowCropperModal(false);
            toast.success('Banner image cropped successfully!');
        } catch (e) {
            toast.error('Error cropping image');
        }
    };

    const handleSaveBanner = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('subtitle', subtitle);
            formData.append('button_text', buttonText);
            formData.append('button_link', buttonLink);
            formData.append('priority', priority);
            formData.append('is_active', isActive);

            if (croppedImageFile) {
                formData.append('image', croppedImageFile);
            }

            if (editingId) {
                await api.put(`/banners/admin/${editingId}`, formData);
                toast.success('Banner updated successfully');
            } else {
                await api.post('/banners/admin', formData);
                toast.success('Banner created successfully');
            }

            setShowModal(false);
            resetForm();
            fetchBanners();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save banner');
        }
    };

    const handleEdit = (banner) => {
        setEditingId(banner.id);
        setTitle(banner.title);
        setSubtitle(banner.subtitle || '');
        setButtonText(banner.button_text || '');
        setButtonLink(banner.button_link || '');
        setPriority(banner.priority || 0);
        setIsActive(banner.is_active);

        // Handle full static image path retrieval if stored relative
        const fullImageUrl = banner.image_url?.startsWith('http')
            ? banner.image_url
            : `http://localhost:5000${banner.image_url}`;

        setCroppedImageUrlPreview(fullImageUrl);
        setCroppedImageFile(null); // Reset file so it doesn't re-upload old unless changed
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this banner?')) return;
        try {
            await api.delete(`/banners/admin/${id}`);
            toast.success('Banner deleted');
            fetchBanners();
        } catch (err) {
            toast.error('Failed to delete banner');
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setTitle('');
        setSubtitle('');
        setButtonText('');
        setButtonLink('');
        setPriority(0);
        setIsActive(true);
        setImageSrc(null);
        setCroppedImageFile(null);
        setCroppedImageUrlPreview('');
    };

    if (loading) {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <Spinner animation="border" variant="primary" />
            </Container>
        );
    }

    return (
        <Container fluid className="py-4">
            <Toaster position="top-right" />

            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold text-dark mb-1">Banner Management</h2>
                    <p className="text-muted small mb-0">Control hero banners displayed on the storefront homepage.</p>
                </div>
                <Button variant="primary" className="rounded-pill px-4 fw-semibold shadow-sm" onClick={() => { resetForm(); setShowModal(true); }}>
                    <i className="bi bi-plus-lg me-2"></i> Add New Banner
                </Button>
            </div>

            <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
                <Table hover responsive className="mb-0 align-middle">
                    <thead className="bg-light">
                        <tr>
                            <th className="py-3 px-4">Image</th>
                            <th className="py-3">Title / Subtitle</th>
                            <th className="py-3">Priority</th>
                            <th className="py-3">Status</th>
                            <th className="py-3 px-4 text-end">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {banners.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="text-center py-5 text-muted">No banners found. Create one to get started.</td>
                            </tr>
                        ) : (
                            banners.map(b => {
                                const displayImg = b.image_url?.startsWith('http') ? b.image_url : `http://localhost:5000${b.image_url}`;
                                return (
                                    <tr key={b.id}>
                                        <td className="py-3 px-4">
                                            <img src={displayImg} alt={b.title} className="rounded-3 shadow-sm" style={{ width: '100px', height: '45px', objectFit: 'cover' }} />
                                        </td>
                                        <td className="py-3">
                                            <h6 className="fw-bold mb-0 text-dark">{b.title}</h6>
                                            <small className="text-muted text-truncate d-block" style={{ maxWidth: '250px' }}>{b.subtitle}</small>
                                        </td>
                                        <td className="py-3 fw-semibold">{b.priority}</td>
                                        <td className="py-3">
                                            {b.is_active ? <Badge bg="success" className="bg-opacity-10 text-success border border-success border-opacity-25 px-3 py-2 rounded-pill">Active</Badge> : <Badge bg="secondary" className="px-3 py-2 rounded-pill">Inactive</Badge>}
                                        </td>
                                        <td className="py-3 px-4 text-end">
                                            <Button variant="light" size="sm" className="border shadow-sm me-2 rounded-circle" onClick={() => handleEdit(b)} title="Edit">
                                                <i className="bi bi-pencil text-primary"></i>
                                            </Button>
                                            <Button variant="light" size="sm" className="border shadow-sm rounded-circle" onClick={() => handleDelete(b.id)} title="Delete">
                                                <i className="bi bi-trash text-danger"></i>
                                            </Button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </Table>
            </Card>

            {/* Create/Edit Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg">
                <Modal.Header closeButton className="border-bottom-0 pb-0">
                    <Modal.Title className="fw-bold">{editingId ? 'Edit Banner' : 'Create New Banner'}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <Form onSubmit={handleSaveBanner}>
                        <Row className="g-3">
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold small">Banner Image (Aspect Ratio 16:9 Recommended)</Form.Label>
                                    <Form.Control type="file" accept="image/*" onChange={handleFileChange} />
                                    {croppedImageUrlPreview && (
                                        <div className="mt-3">
                                            <img src={croppedImageUrlPreview} alt="Preview" className="rounded-3 shadow-sm border" style={{ maxHeight: '120px', width: '100%', objectFit: 'cover' }} />
                                        </div>
                                    )}
                                </Form.Group>
                            </Col>
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold small">Title</Form.Label>
                                    <Form.Control type="text" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g., Spring Super Sale" />
                                </Form.Group>
                            </Col>
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold small">Subtitle</Form.Label>
                                    <Form.Control as="textarea" rows={2} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="e.g., Get up to 50% off on electronics" />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold small">Button Text</Form.Label>
                                    <Form.Control type="text" value={buttonText} onChange={(e) => setButtonText(e.target.value)} placeholder="e.g., Shop Now" />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold small">Button Link URL</Form.Label>
                                    <Form.Control type="text" value={buttonLink} onChange={(e) => setButtonLink(e.target.value)} placeholder="e.g., /shop" />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="fw-semibold small">Priority Order (Lower = First)</Form.Label>
                                    <Form.Control type="number" value={priority} onChange={(e) => setPriority(e.target.value)} />
                                </Form.Group>
                            </Col>
                            <Col md={6} className="d-flex align-items-center pt-4">
                                <Form.Check type="switch" id="active-switch" label="Is Active" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="fw-semibold" />
                            </Col>
                        </Row>
                        <div className="d-flex justify-content-end gap-2 mt-4">
                            <Button variant="light" className="border rounded-pill px-4" onClick={() => setShowModal(false)}>Cancel</Button>
                            <Button variant="primary" type="submit" className="rounded-pill px-4 fw-semibold shadow-sm">Save Banner</Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>

            {/* Image Cropper Modal */}
            <Modal show={showCropperModal} onHide={() => setShowCropperModal(false)} centered size="lg">
                <Modal.Header closeButton className="border-bottom-0 pb-0">
                    <Modal.Title className="fw-bold">Crop Banner Image</Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <div className="position-relative bg-dark rounded-3 overflow-hidden mb-3" style={{ height: '350px' }}>
                        {imageSrc && (
                            <Cropper
                                image={imageSrc}
                                crop={crop}
                                zoom={zoom}
                                aspect={16 / 9}
                                onCropChange={setCrop}
                                onZoomChange={setZoom}
                                onCropComplete={onCropComplete}
                            />
                        )}
                    </div>
                    <div className="d-flex justify-content-end gap-2">
                        <Button variant="light" className="border rounded-pill px-4" onClick={() => setShowCropperModal(false)}>Cancel</Button>
                        <Button variant="primary" className="rounded-pill px-4 fw-semibold shadow-sm" onClick={handleCropSave}>Apply Crop</Button>
                    </div>
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default Banners;