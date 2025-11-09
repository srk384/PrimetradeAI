import { useState } from "react";
import { deletePost } from "../api/posts";
import { toast } from "react-toastify";
import { Heart, MessageCircle, Edit2, Trash2 } from 'lucide-react';

const PostCard = ({ post, onEdit, onDelete }) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this post?")) {
            return;
        }

        setIsDeleting(true);
        try {
            await deletePost(post._id);
            toast.success("Post deleted successfully!");
            onDelete(post._id);
        } catch (error) {
            toast.error(error.message || "Failed to delete post");
        } finally {
            setIsDeleting(false);
        }
    };

    const getImageUrl = (image) => {
        if (!image) return null;
        if (image.startsWith("http")) return image;
        const cleanPath = image.startsWith("/") ? image.slice(1) : image;
        return `http://localhost:3000/${cleanPath}`;
    };

    const imageUrl = getImageUrl(post.image);

    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
            <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-semibold text-sm">
                                {post.author?.name?.[0]?.toUpperCase() || 'U'}
                            </span>
                        </div>
                        <div>
                            <p className="font-semibold text-gray-900">
                                {post.author?.name || 'Unknown User'}
                            </p>
                            <p className="text-xs text-gray-500">
                                {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    </div>

                    {(
                        <div className="flex space-x-2">
                            <button
                                onClick={() => onEdit(post)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                title="Edit post"
                            >
                                <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => handleDelete(post.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="Delete post"
                                disabled={isDeleting}
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="aspect-square bg-gray-100">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={post.caption || "Post"}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? "opacity-100" : "opacity-0"
                            }`}
                        onLoad={() => setImageLoaded(true)}
                        onError={(e) => {
                            e.target.src =
                                "https://via.placeholder.com/600x600?text=Image+Not+Found";
                            setImageLoaded(true);
                        }}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg
                            className="w-16 h-16"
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
                )}
            </div>

            <div className="p-4">
                <div className="flex items-center space-x-4 mb-3">
                    <button className="flex items-center space-x-1 text-gray-600 hover:text-red-500 transition">
                        <Heart className="w-6 h-6" />
                    </button>
                    <button className="flex items-center space-x-1 text-gray-600 hover:text-blue-500 transition">
                        <MessageCircle className="w-6 h-6" />
                    </button>
                </div>

                {post.caption && (
                    <div className="text-sm">
                        <span className="font-semibold text-gray-900">
                            {post.author?.name}{' '}
                        </span>
                        <span className="text-gray-700">{post.caption}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PostCard;
