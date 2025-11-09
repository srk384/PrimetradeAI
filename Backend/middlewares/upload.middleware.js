import multer from "multer";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import s3Client, { S3_BUCKET_NAME } from "../config/s3.js";
import { v4 as uuidv4 } from "uuid";

// Configure multer to use memory storage
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Validate file type - only images
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"), false);
    }
  },
});

// Middleware to upload file to S3 after multer processes it
const uploadToS3 = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  try {
    const userId = req.user._id.toString();
    const uniqueName = `${uuidv4()}-${req.file.originalname}`;
    const key = `posts/${userId}/${uniqueName}`;

    // Upload to S3
    const uploadCommand = new PutObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: key,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
      // Note: ACL is deprecated in newer S3 buckets, use bucket policy instead
      // ACL: "public-read",
    });

    await s3Client.send(uploadCommand);

    // Construct S3 URL
    const s3Url = `https://${S3_BUCKET_NAME}.s3.${process.env.AWS_REGION || "us-east-1"}.amazonaws.com/${key}`;
    
    // Attach S3 URL to req.file.location (compatible with multer-s3 format)
    req.file.location = s3Url;
    req.file.key = key;

    next();
  } catch (error) {
    console.error("Error uploading to S3:", error);
    return res.status(500).json({ message: "Error uploading file to S3", error: error.message });
  }
};

// Middleware for single image upload (required)
export const uploadSingle = [
  (req, res, next) => {
    upload.single("image")(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ message: "File size too large. Maximum size is 5MB." });
          }
          return res.status(400).json({ message: err.message });
        }
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  uploadToS3,
];

// Middleware for optional single image upload
export const uploadSingleOptional = [
  (req, res, next) => {
    upload.single("image")(req, res, (err) => {
      // Allow request to continue if no file is provided (for optional uploads)
      // Multer doesn't throw an error if no file is provided, it just sets req.file to undefined
      // So we only need to handle actual errors
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ message: "File size too large. Maximum size is 5MB." });
          }
          return res.status(400).json({ message: err.message });
        }
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  uploadToS3,
];

// Error handling middleware
export const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "File size too large. Maximum size is 5MB." });
    }
    return res.status(400).json({ message: err.message });
  }
  if (err) {
    return res.status(400).json({ message: err.message });
  }
  next();
};

