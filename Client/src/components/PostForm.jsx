import { useState, useEffect, useRef } from "react";
import { createPost, updatePost } from "../api/posts";
import { toast } from "react-toastify";

const PostForm = ({ post, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    caption: "",
    image: null,
  });
  const [preview, setPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState({});
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const dragCounter = useRef(0);

  useEffect(() => {
    if (post) {
      setFormData({
        caption: post.caption || "",
        image: null,
      });
      const getImageUrl = (image) => {
        if (!image) return null;
        if (image.startsWith("http")) return image;
        const cleanPath = image.startsWith("/") ? image.slice(1) : image;
        return `http://localhost:3000/${cleanPath}`;
      };
      setPreview(getImageUrl(post.image));
    } else {
      setFormData({ caption: "", image: null });
      setPreview(null);
    }
  }, [post]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError({ ...error, [name]: "" });
  };

  const processFile = (file) => {
    if (!file.type.startsWith("image/")) {
      setError({ ...error, image: "Please select an image file" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError({ ...error, image: "Image size should be less than 5MB" });
      return;
    }

    setFormData({ ...formData, image: file });
    setError({ ...error, image: "" });

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounter.current = 0;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError({});
    setIsSubmitting(true);

    if (!formData.caption.trim()) {
      setError({ caption: "Caption is required" });
      setIsSubmitting(false);
      return;
    }

    if (!post && !formData.image) {
      setError({ image: "Please select an image" });
      setIsSubmitting(false);
      return;
    }

    try {
      if (post) {
        await updatePost(post._id, formData);
        toast.success("Post updated successfully!");
      } else {
        await createPost(formData);
        toast.success("Post created successfully!");
      }

      setFormData({ caption: "", image: null });
      setPreview(null);
      onSuccess();
    } catch (error) {
      toast.error(error.message || "Failed to save post");
      console.error("Post save error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4 mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          {post ? "Edit Post" : "Create New Post"}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload Area */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Photo {!post && <span className="text-red-500">*</span>}
          </label>

          {/* Drag and Drop Area */}
          {!preview ? (
            <div
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? "border-blue-500 bg-blue-50 scale-105"
                  : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              <div className="space-y-4">
                <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-gray-700 font-medium">
                    {isDragging ? "Drop your image here" : "Click to upload or drag and drop"}
                  </p>
                  <p className="text-gray-500 text-sm mt-1">
                    PNG, JPG, GIF up to 5MB
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative group">
              <div className="relative rounded-xl overflow-hidden border-2 border-gray-200">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-96 object-cover"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-200 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setPreview(null);
                      setFormData({ ...formData, image: null });
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="opacity-0 group-hover:opacity-100 px-4 py-2 bg-white/90 hover:bg-white text-gray-800 rounded-lg font-medium transition-all duration-200 transform translate-y-2 group-hover:translate-y-0"
                  >
                    Change Image
                  </button>
                </div>
              </div>
            </div>
          )}

          {error.image && (
            <p className="text-red-500 text-sm mt-2 animate-shake">{error.image}</p>
          )}
        </div>

        {/* Caption */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Caption <span className="text-red-500">*</span>
          </label>
          <textarea
            name="caption"
            value={formData.caption}
            onChange={handleChange}
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200"
            placeholder="Write a caption..."
          />
          <div className="flex justify-between items-center mt-2">
            {error.caption && (
              <p className="text-red-500 text-sm animate-shake">{error.caption}</p>
            )}
            <p className="text-gray-400 text-sm ml-auto">
              {formData.caption.length} characters
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2.5 text-gray-700 font-medium rounded-xl hover:bg-gray-100 transition-all duration-200"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
          >
            {isSubmitting
              ? post
                ? "Updating..."
                : "Creating..."
              : post
              ? "Update Post"
              : "Share Post"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostForm;
