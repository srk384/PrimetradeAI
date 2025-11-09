import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import { authorizePost } from "../middlewares/authorize.middleware.js";
import { uploadSingle, uploadSingleOptional } from "../middlewares/upload.middleware.js";
import {
  getPosts,
  createPost,
  updatePost,
  deletePost,
} from "../controllers/post.controller.js";

const router = express.Router();

// All routes are protected
router.use(protect);

// Get all posts for authenticated user
router.get("/", getPosts);

// Create a new post (requires image upload)
router.post("/", ...uploadSingle, createPost);

// Update a post (optional image upload, requires authorization)
router.put("/:id", authorizePost, ...uploadSingleOptional, updatePost);

// Delete a post (requires authorization)
router.delete("/:id", authorizePost, deletePost);

export default router;

