import React, { useCallback, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AudioUpload({
  onFileSelect,
}: {
  onFileSelect: (file: File | null) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile && droppedFile.type.startsWith("audio/")) {
        setFile(droppedFile);
        onFileSelect(droppedFile);
      }
    },
    [onFileSelect]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    if (selectedFile && selectedFile.type.startsWith("audio/")) {
      setFile(selectedFile);
      onFileSelect(selectedFile);
    }
  };

  const clearFile = () => {
    setFile(null);
    onFileSelect(null);
  };

  return (
    <Card
      className={cn(
        "p-8 border-2 border-dashed rounded-2xl transition-all text-center cursor-pointer",
        isDragging
          ? "border-primary bg-primary/5 scale-[1.01]"
          : "border-muted-foreground/30 hover:border-primary/60"
      )}
      onDrop={handleDrop}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
    >
      {!file ? (
        <label className="flex flex-col items-center justify-center space-y-3">
          <Upload className="w-10 h-10 text-primary" />
          <span className="text-sm text-muted-foreground">
            Drag & drop your audio file here, or{" "}
            <span className="text-primary font-medium">click to upload</span>
          </span>
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      ) : (
        <div className="flex items-center justify-between">
          <div className="flex flex-col text-left">
            <p className="font-medium text-primary">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={clearFile}
            className="rounded-full hover:bg-destructive/10"
          >
            <X className="w-4 h-4 text-destructive" />
          </Button>
        </div>
      )}
    </Card>
  );
}
