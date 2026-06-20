const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: "college-community/images", allowed_formats: ["jpg", "jpeg", "png", "webp"] },
});

const fileStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: "college-community/resources", allowed_formats: ["pdf", "doc", "docx", "ppt", "pptx"], resource_type: "raw" },
});

const uploadImage = multer({ storage: imageStorage });
const uploadFile = multer({ storage: fileStorage });

module.exports = { cloudinary, uploadImage, uploadFile };
