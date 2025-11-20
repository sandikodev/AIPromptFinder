import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileImage, FileVideo, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Language } from "@/components/language-toggle";
import { useTranslation } from "@/lib/translations";

interface FileUploadZoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onClearFile: () => void;
  language: Language;
  disabled?: boolean;
}

const ACCEPTED_FILES = {
  "image/*": [".jpg", ".jpeg", ".png"],
  "video/*": [".mp4", ".mov"],
  "application/pdf": [".pdf"],
};

const MAX_FILE_SIZE = 50 * 1024 * 1024;

export function FileUploadZone({
  onFileSelect,
  selectedFile,
  onClearFile,
  language,
  disabled = false,
}: FileUploadZoneProps) {
  const t = useTranslation(language);
  const [error, setError] = useState<string>("");

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setError("");
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.size > MAX_FILE_SIZE) {
          setError(t.errors.invalidFile);
          return;
        }
        onFileSelect(file);
      }
    },
    [onFileSelect, t]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILES,
    maxFiles: 1,
    disabled,
  });

  const getFileIcon = (file: File) => {
    if (file.type.startsWith("image/")) return FileImage;
    if (file.type.startsWith("video/")) return FileVideo;
    if (file.type === "application/pdf") return FileText;
    return FileText;
  };

  const getFileTypeLabel = (file: File) => {
    if (file.type.startsWith("image/")) return t.fileTypes.image;
    if (file.type.startsWith("video/")) return t.fileTypes.video;
    if (file.type === "application/pdf") return t.fileTypes.pdf;
    return "File";
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  if (selectedFile) {
    const FileIcon = getFileIcon(selectedFile);
    return (
      <Card className="p-6 relative hover-elevate">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2"
          onClick={onClearFile}
          data-testid="button-clear-file"
          disabled={disabled}
        >
          <X className="h-4 w-4" />
        </Button>
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-md bg-primary/10">
            <FileIcon className="h-8 w-8 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3
                className="font-medium text-base truncate"
                data-testid="text-filename"
              >
                {selectedFile.name}
              </h3>
              <Badge variant="secondary" className="shrink-0">
                {getFileTypeLabel(selectedFile)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground" data-testid="text-filesize">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all duration-300 min-h-64 flex flex-col items-center justify-center gap-4",
          isDragActive
            ? "border-primary bg-primary/5 scale-105"
            : "border-border hover:border-primary/50 hover:bg-accent/30",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        data-testid="dropzone-upload"
      >
        <input {...getInputProps()} />
        <div
          className={cn(
            "p-4 rounded-full bg-primary/10 transition-transform duration-300",
            isDragActive && "scale-110"
          )}
        >
          <Upload className="h-12 w-12 text-primary" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">
            {isDragActive ? t.dropzoneActive : t.uploadTitle}
          </h3>
          <p className="text-muted-foreground">{t.uploadSubtitle}</p>
          <p className="text-sm text-muted-foreground">{t.uploadFormats}</p>
        </div>
      </div>
      {error && (
        <p className="text-sm text-destructive mt-2" data-testid="text-error">
          {error}
        </p>
      )}
    </div>
  );
}
