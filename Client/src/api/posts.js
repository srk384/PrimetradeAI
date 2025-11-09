import axiosInstance from "../utils/axiosInstance";

// Get all posts
export const getPosts = async () => {
  try {
    const response = await axiosInstance.get("/api/posts");
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Create a new post
export const createPost = async (postData) => {
  try {
    const formData = new FormData();
    formData.append("image", postData.image);
    formData.append("caption", postData.caption);

    const response = await axiosInstance.post("/api/posts", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Update a post
export const updatePost = async (postId, postData) => {
  try {
    const formData = new FormData();
    if (postData.image) {
      formData.append("image", postData.image);
    }
    formData.append("caption", postData.caption);

    const response = await axiosInstance.put(`/api/posts/${postId}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

// Delete a post
export const deletePost = async (postId) => {
  try {
    const response = await axiosInstance.delete(`/api/posts/${postId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

