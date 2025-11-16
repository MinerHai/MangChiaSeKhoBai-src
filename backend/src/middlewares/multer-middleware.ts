import multer from "multer";

// Sử dụng RAM thay vì ghi vào ổ đĩa → phù hợp Render
const storage = multer.memoryStorage();

// Chỉ cho phép ảnh + giới hạn dung lượng
const upload = multer({
  storage: storage,
  fileFilter(req, file, cb) {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"));
    }
  },
  limits: {
    fileSize: 3 * 1024 * 1024, // 3MB
    files: 5, // tối đa 5 file (phòng trường hợp array không được set)
  },
});

export default upload;
