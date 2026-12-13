"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { getCategories } from "@/lib/apiCalls/categories/getCategories.apiCall";
import { getSubCategories } from "@/lib/apiCalls/categories/getSubCategories.apiCall";
import { uploadVideoToCloudinary } from "@/lib/apiCalls/cloudinary/uploadVideoToCloudinary";

export function useCourseCategoriesLoader() {
  const [categories, setCategories] = useState([]);
  const [allSubCategories, setAllSubCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState(null);

  const fetchCategoriesAndSubCategories = useCallback(async () => {
    try {
      setCategoriesLoading(true);
      setCategoriesError(null);
      const [categoriesResponse, subCategoriesResponse] = await Promise.all([
        getCategories(),
        getSubCategories(),
      ]);
      setCategories(categoriesResponse?.data || []);
      setAllSubCategories(subCategoriesResponse?.data || []);
    } catch (error) {
      setCategoriesError(error?.message || "Failed to load categories");
      toast.error("Failed to load categories. Please try again.");
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategoriesAndSubCategories();
  }, [fetchCategoriesAndSubCategories]);

  return {
    categories,
    allSubCategories,
    categoriesLoading,
    categoriesError,
    fetchCategoriesAndSubCategories,
  };
}

export function useIntroVideoUploader({ courseData, onVideoUploaded }) {
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(
    courseData?.intro_video_url || null
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState("");
  const [uploadComplete, setUploadComplete] = useState(false);

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      toast.error("Please select a video file");
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      toast.error("Video file size must be less than 100MB");
      return;
    }
    setVideoFile(file);
    setVideoPreview(URL.createObjectURL(file));
    setUploadComplete(false);
  }, []);

  const handleUpload = useCallback(async () => {
    if (!videoFile) return;
    try {
      setIsUploading(true);
      setUploadProgress(0);
      setUploadStage("Preparing upload...");

      const result = await uploadVideoToCloudinary(videoFile, (progress) => {
        setUploadProgress(progress.progress || 0);
        setUploadStage(progress.message || "Uploading...");
      });

      if (onVideoUploaded) {
        onVideoUploaded({
          intro_video_url: result.secure_url,
          intro_video_public_id: result.public_id,
          intro_video_hls_url: result.hls_url,
          intro_video_duration: result.duration,
        });
      }

      setUploadComplete(true);
      setUploadStage("Upload complete!");
    } catch (error) {
      toast.error(error?.message || "Failed to upload video");
    } finally {
      setIsUploading(false);
    }
  }, [onVideoUploaded, videoFile]);

  const handleRemove = useCallback(() => {
    setVideoFile(null);
    setVideoPreview(null);
    setUploadProgress(0);
    setUploadStage("");
    setUploadComplete(false);

    if (onVideoUploaded) {
      onVideoUploaded({
        intro_video_url: null,
        intro_video_public_id: null,
        intro_video_hls_url: null,
        intro_video_duration: 0,
      });
    }
  }, [onVideoUploaded]);

  return {
    videoFile,
    videoPreview,
    isUploading,
    uploadProgress,
    uploadStage,
    uploadComplete,
    handleFileSelect,
    handleUpload,
    handleRemove,
  };
}
