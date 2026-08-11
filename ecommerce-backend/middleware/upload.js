const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ensureDirectoryExists = (dirPath) => {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let subFolder = ''; // Empty string means they go directly into the root 'uploads/' folder

        if (req.baseUrl.includes('banners') || req.path.includes('banner')) {
            subFolder = 'banners';
        } else if (req.baseUrl.includes('categories') || req.path.includes('category')) {
            subFolder = 'categories';
        }
        // Notice we removed the 'products' condition, so product images will no longer go to a 'products' folder!

        const uploadDir = subFolder ? path.join(__dirname, `../uploads/${subFolder}`) : path.join(__dirname, '../uploads');
        ensureDirectoryExists(uploadDir);

        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Only images (jpeg, jpg, png, webp) are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: fileFilter
});

module.exports = upload;