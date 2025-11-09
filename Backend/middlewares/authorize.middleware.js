import Post from "../models/post.model.js";

// Middleware to check if post belongs to authenticated user
export const authorizePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Check if post author matches authenticated user
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to perform this action" });
    }

    // Attach post to request for use in controller
    req.post = post;
    next();
  } catch (error) {
    res.status(500).json({ message: "Error authorizing post", error: error.message });
  }
};

