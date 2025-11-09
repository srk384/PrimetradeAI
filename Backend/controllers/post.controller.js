import Post from "../models/post.model.js";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import s3Client, { S3_BUCKET_NAME } from "../config/s3.js";
import { extractS3Key } from "../utils/s3Helpers.js";

// Get all posts for authenticated user
export const getPosts = async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user._id })
      .sort({ createdAt: -1 }) // Most recent first
      .populate("author", "name email");

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Error fetching posts", error: error.message });
  }
};

// Create a new post
export const createPost = async (req, res) => {
  try {
    const { caption } = req.body;

    if (!caption || !caption.trim()) {
      return res.status(400).json({ message: "Caption is required" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    // req.file.location contains the S3 URL
    const post = await Post.create({
      image: req.file.location,
      caption: caption.trim(),
      author: req.user._id,
    });

    // Populate author information
    await post.populate("author", "name email");

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: "Error creating post", error: error.message });
  }
};

// Update a post
export const updatePost = async (req, res) => {
  try {
    const { caption } = req.body;
    const post = req.post; // From authorize middleware

    const updateData = {};

    // Update caption if provided
    if (caption !== undefined) {
      if (!caption.trim()) {
        return res.status(400).json({ message: "Caption cannot be empty" });
      }
      updateData.caption = caption.trim();
    }

    // Update image if new image is uploaded
    if (req.file) {
      // Delete old image from S3
      const oldImageUrl = post.image;
      if (oldImageUrl) {
        try {
          const key = extractS3Key(oldImageUrl);
          if (key) {
            const deleteCommand = new DeleteObjectCommand({
              Bucket: S3_BUCKET_NAME,
              Key: key,
            });
            await s3Client.send(deleteCommand);
          }
        } catch (error) {
          console.error("Error deleting old image from S3:", error);
          // Continue even if deletion fails
        }
      }

      // Set new image URL
      updateData.image = req.file.location;
    }

    // Check if there's anything to update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    // Update post
    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate("author", "name email");

    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: "Error updating post", error: error.message });
  }
};

// Delete a post
export const deletePost = async (req, res) => {
  try {
    const post = req.post; // From authorize middleware

    // Delete image from S3
    const imageUrl = post.image;
    if (imageUrl) {
      try {
        const key = extractS3Key(imageUrl);
        if (key) {
          const deleteCommand = new DeleteObjectCommand({
            Bucket: S3_BUCKET_NAME,
            Key: key,
          });
          await s3Client.send(deleteCommand);
        }
      } catch (error) {
        console.error("Error deleting image from S3:", error);
        // Continue even if deletion fails
      }
    }

    // Delete post from database
    await Post.findByIdAndDelete(req.params.id);

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting post", error: error.message });
  }
};

