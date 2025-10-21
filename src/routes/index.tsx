import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { ImageSlot } from "../components/upload/ImageSlot";
import { useApp } from "../contexts/AppContext";
import { Button } from "../components/ui/button";
import type { UploadedImage } from "../types";

export const Route = createFileRoute("/")({ component: UploadStep });

const MAX_IMAGES = 6;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function UploadStep() {
  const { images, addImage, removeImage, replaceImage } = useApp();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): string | null => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return "Only JPEG, PNG, and WebP images are supported.";
    }
    if (file.size > MAX_FILE_SIZE) {
      return "Image exceeds 5MB limit. Please choose a smaller file.";
    }
    return null;
  };

  const fileToUploadedImage = async (file: File): Promise<UploadedImage> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const data = reader.result as string;
        resolve({
          id: `${Date.now()}-${Math.random()}`,
          data,
          mimeType: file.type,
          file,
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleAddImage = useCallback(
    async (file: File) => {
      setError(null);

      if (images.length >= MAX_IMAGES) {
        setError("Maximum 6 images allowed.");
        return;
      }

      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      try {
        const uploadedImage = await fileToUploadedImage(file);
        addImage(uploadedImage);
      } catch (err) {
        setError("Failed to load image. Please try again.");
      }
    },
    [images.length, addImage]
  );

  const handleReplaceImage = useCallback(
    async (id: string, file: File) => {
      setError(null);

      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      try {
        const uploadedImage = await fileToUploadedImage(file);
        replaceImage(id, uploadedImage);
      } catch (err) {
        setError("Failed to load image. Please try again.");
      }
    },
    [replaceImage]
  );

  const handleRemoveImage = useCallback(
    (id: string) => {
      removeImage(id);
      setError(null);
    },
    [removeImage]
  );

  const handleAnalyze = () => {
    navigate({ to: "/review" });
  };

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files);

      for (const file of files) {
        if (images.length >= MAX_IMAGES) {
          setError("Maximum 6 images allowed.");
          break;
        }
        await handleAddImage(file);
      }
    },
    [images.length, handleAddImage]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const slots = Array.from({ length: MAX_IMAGES }, (_, i) => {
    const image = images[i] || null;
    return (
      <ImageSlot
        key={i}
        image={image}
        onRemove={image ? () => handleRemoveImage(image.id) : undefined}
        onReplace={
          image ? (file) => handleReplaceImage(image.id, file) : undefined
        }
        onAdd={!image && images.length < MAX_IMAGES ? handleAddImage : undefined}
      />
    );
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Upload Product Images
          </h1>
          <p className="text-gray-400">
            Upload up to 6 images of your item to get AI-generated listing
            details
          </p>
        </div>

        <div
          className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <div className="grid grid-cols-3 gap-4 mb-6">{slots}</div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="text-center">
            <Button
              onClick={handleAnalyze}
              disabled={images.length === 0}
              size="lg"
              className="bg-cyan-500 hover:bg-cyan-600 text-white px-8"
            >
              Analyze Images
            </Button>
            <p className="text-gray-500 text-sm mt-4">
              {images.length} of {MAX_IMAGES} images uploaded
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
