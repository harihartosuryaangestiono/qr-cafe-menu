const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();

// Konfigurasi penyimpanan
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'public/images/');
  },
  filename: function(req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  }
});

// Contoh penggunaan di frontend dengan axios
const formData = new FormData();
formData.append('image', fileObject); // fileObject dari input type="file"

axios.post('http://localhost:5000/api/upload', formData, {
  headers: {
    'Content-Type': 'multipart/form-data'
  }
})
.then(response => {
  // response.data.imagePath berisi path gambar yang bisa disimpan di database
  console.log(response.data.imagePath); // contoh: /images/image-1621234567890.jpg
})
.catch(error => console.error(error));

// Filter file (hanya gambar)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Hanya file gambar yang diperbolehkan!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 1024 * 1024 * 5 } // 5MB max
});

// Route untuk upload gambar
router.post('/', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Tidak ada file yang diupload' });
  }
  
  // Path gambar yang akan disimpan di database
  const imagePath = `/images/${req.file.filename}`;
  
  res.status(200).json({
    message: 'File berhasil diupload',
    imagePath: imagePath
  });
});

module.exports = router;