import { S3_BUCKET_NAME } from "../config/s3.js";

/**
 * Extract S3 key from S3 URL
 * Handles different S3 URL formats:
 * - https://bucket-name.s3.region.amazonaws.com/key
 * - https://s3.region.amazonaws.com/bucket-name/key
 * - https://bucket-name.s3.amazonaws.com/key
 */
export const extractS3Key = (s3Url) => {
  if (!s3Url) return null;

  try {
    // Remove query parameters if any
    const urlWithoutParams = s3Url.split("?")[0];

    // Check for standard S3 URL formats
    if (urlWithoutParams.includes(".amazonaws.com/")) {
      const parts = urlWithoutParams.split(".amazonaws.com/");
      if (parts.length > 1) {
        return parts[1];
      }
    }

    // Check for bucket name in URL path
    if (urlWithoutParams.includes(`/${S3_BUCKET_NAME}/`)) {
      const parts = urlWithoutParams.split(`/${S3_BUCKET_NAME}/`);
      if (parts.length > 1) {
        return parts[1];
      }
    }

    // If URL is just a key (relative path)
    if (urlWithoutParams.startsWith("posts/")) {
      return urlWithoutParams;
    }

    return null;
  } catch (error) {
    console.error("Error extracting S3 key:", error);
    return null;
  }
};

