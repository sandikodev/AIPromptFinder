import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Film } from "lucide-react";

interface FilePreviewProps {
  file: File;
}

export function FilePreview({ file }: FilePreviewProps) {
  const [preview, setPreview] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        setLoading(false);
      };
      reader.readAsDataURL(file);
    } else if (file.type.startsWith("video/")) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      setLoading(false);
      return () => URL.revokeObjectURL(url);
    } else {
      setLoading(false);
    }
  }, [file]);

  if (loading) {
    return (
      <Card className="p-4">
        <Skeleton className="w-full aspect-video rounded-md" />
      </Card>
    );
  }

  if (file.type.startsWith("image/")) {
    return (
      <Card className="p-4 overflow-hidden">
        <img
          src={preview}
          alt="Preview"
          className="w-full h-auto rounded-md object-contain max-h-96"
          data-testid="img-preview"
        />
      </Card>
    );
  }

  if (file.type.startsWith("video/")) {
    return (
      <Card className="p-4 overflow-hidden">
        <video
          src={preview}
          controls
          className="w-full h-auto rounded-md max-h-96"
          data-testid="video-preview"
        />
      </Card>
    );
  }

  if (file.type === "application/pdf") {
    return (
      <Card className="p-12 flex flex-col items-center justify-center gap-4 min-h-64">
        <div className="p-4 rounded-full bg-primary/10">
          <FileText className="h-16 w-16 text-primary" />
        </div>
        <div className="text-center">
          <h3 className="font-medium text-lg" data-testid="text-pdf-name">
            {file.name}
          </h3>
          <p className="text-sm text-muted-foreground">PDF Document</p>
        </div>
      </Card>
    );
  }

  return null;
}
