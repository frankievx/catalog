import { X, Upload } from "lucide-react";
import type { UploadedImage } from "../../types";

interface ImageSlotProps {
  image: UploadedImage | null;
  onRemove?: () => void;
  onReplace?: (file: File) => void;
  onAdd?: (file: File) => void;
}

export function ImageSlot({ image, onRemove, onReplace, onAdd }: ImageSlotProps) {
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (image && onReplace) {
      onReplace(file);
    } else if (!image && onAdd) {
      onAdd(file);
    }
  };

  if (image) {
    return (
      <div className="relative group aspect-square rounded-lg overflow-hidden border-2 border-gray-700 bg-gray-800">
        <img
          src={image.data}
          alt="Upload preview"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button
            onClick={onRemove}
            className="p-2 bg-red-500 hover:bg-red-600 rounded-full text-white transition-colors"
            aria-label="Remove image"
          >
            <X className="w-5 h-5" />
          </button>
          <label className="p-2 bg-blue-500 hover:bg-blue-600 rounded-full text-white transition-colors cursor-pointer">
            <Upload className="w-5 h-5" />
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <label className="aspect-square rounded-lg border-2 border-dashed border-gray-600 bg-gray-800/50 hover:border-cyan-500 hover:bg-gray-800 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-cyan-400">
      <Upload className="w-8 h-8" />
      <span className="text-sm">Upload Image</span>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />
    </label>
  );
}
