import { useRef, useState, useCallback } from "react";
import { Upload, X, Link as LinkIcon, Loader2, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface ImageUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
}

export function ImageUploader({ value, onChange }: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState("");

  const uploadFile = useCallback(async (file: File) => {
    const tempId = `${file.name}-${Date.now()}`;
    setUploading(prev => [...prev, tempId]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = window.localStorage.getItem("omkar_admin_token");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 503) {
          toast.error("Image upload not configured — add Cloudinary credentials in settings");
        } else {
          toast.error(err.error ?? "Upload failed");
        }
        return;
      }

      const data = await res.json();
      onChange([...value, data.url]);
      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed — check your connection");
    } finally {
      setUploading(prev => prev.filter(id => id !== tempId));
    }
  }, [value, onChange]);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not an image`);
        return;
      }
      uploadFile(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const addUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("http")) {
      toast.error("Please enter a valid URL starting with http");
      return;
    }
    if (value.includes(trimmed)) {
      toast.error("This URL is already added");
      return;
    }
    onChange([...value, trimmed]);
    setUrlInput("");
  };

  const removeImage = (idx: number) => {
    onChange(value.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-none transition-colors p-8 flex flex-col items-center justify-center gap-3 cursor-pointer
          ${dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
        onClick={() => fileInputRef.current?.click()}
      >
        <ImagePlus className="w-8 h-8 text-muted-foreground" />
        <div className="text-center">
          <p className="text-sm text-foreground font-medium">Drag & drop images here</p>
          <p className="text-xs text-muted-foreground mt-1">or click to browse from your device</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-none mt-1 pointer-events-none"
        >
          <Upload className="w-4 h-4 mr-2" />
          Browse Files
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={e => handleFiles(e.target.files)}
          onClick={e => e.stopPropagation()}
        />
      </div>

      {/* Uploading indicators */}
      {uploading.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          Uploading {uploading.length} image{uploading.length > 1 ? "s" : ""}…
        </div>
      )}

      {/* Image thumbnails */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {value.map((url, idx) => (
            <div key={idx} className="relative group aspect-square bg-muted overflow-hidden border border-border">
              <img
                src={url}
                alt={`Image ${idx + 1}`}
                className="w-full h-full object-cover"
                onError={e => {
                  (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='1'%3E%3Crect x='3' y='3' width='18' height='18' rx='2'/%3E%3Ccircle cx='9' cy='9' r='2'/%3E%3Cpath d='m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21'/%3E%3C/svg%3E";
                }}
              />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"
              >
                <X className="w-3 h-3" />
              </button>
              {idx === 0 && (
                <span className="absolute bottom-1 left-1 text-[10px] bg-primary text-primary-foreground px-1 uppercase tracking-wider">Cover</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* URL fallback */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="url"
            placeholder="Or paste an image URL directly…"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addUrl())}
            className="rounded-none bg-background pl-9"
          />
        </div>
        <Button type="button" variant="outline" className="rounded-none shrink-0" onClick={addUrl}>
          Add URL
        </Button>
      </div>

      {value.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {value.length} image{value.length > 1 ? "s" : ""} added · First image is used as cover
        </p>
      )}
    </div>
  );
}
