import { useRef, useState, useCallback } from "react";
import { Upload, X, Video, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface VideoUploaderProps {
  value: string | null;
  onChange: (url: string | null) => void;
}

export function VideoUploader({ value, onChange }: VideoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const uploadFile = useCallback(async (file: File) => {
    const allowed = ["video/mp4", "video/quicktime", "video/webm", "video/x-msvideo", "video/mpeg"];
    if (!allowed.includes(file.type)) {
      toast.error("Unsupported format. Use MP4, MOV, WEBM, or AVI.");
      return;
    }

    if (file.size > 200 * 1024 * 1024) {
      toast.error("Video must be under 200 MB");
      return;
    }

    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = window.localStorage.getItem("omkar_admin_token");

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/admin/upload/video");
        if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);

        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText);
            onChange(data.url);
            toast.success("Video uploaded");
            resolve();
          } else {
            const err = JSON.parse(xhr.responseText || "{}");
            toast.error(err.error ?? "Upload failed");
            reject();
          }
        };

        xhr.onerror = () => {
          toast.error("Upload failed — check your connection");
          reject();
        };

        xhr.send(formData);
      });
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [onChange]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    uploadFile(files[0]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-4">
      {value ? (
        <div className="relative border border-border bg-black overflow-hidden">
          <video
            src={value}
            controls
            className="w-full max-h-64 object-contain"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-1 hover:bg-destructive transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <span className="absolute bottom-2 left-2 text-[10px] bg-primary text-primary-foreground px-2 py-0.5 uppercase tracking-wider">
            Property Video
          </span>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-none transition-colors p-8 flex flex-col items-center justify-center gap-3 cursor-pointer
            ${dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}
            ${uploading ? "pointer-events-none opacity-70" : ""}`}
          onClick={() => !uploading && fileInputRef.current?.click()}
        >
          {uploading ? (
            <>
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <div className="text-center">
                <p className="text-sm text-foreground font-medium">Uploading video…</p>
                <p className="text-xs text-muted-foreground mt-1">{progress}%</p>
              </div>
              <div className="w-48 h-1.5 bg-muted rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <Video className="w-8 h-8 text-muted-foreground" />
              <div className="text-center">
                <p className="text-sm text-foreground font-medium">Drag & drop a video here</p>
                <p className="text-xs text-muted-foreground mt-1">MP4, MOV, WEBM · Max 200 MB</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-none mt-1 pointer-events-none"
              >
                <Upload className="w-4 h-4 mr-2" />
                Browse Video
              </Button>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/webm,video/x-msvideo,video/mpeg"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
