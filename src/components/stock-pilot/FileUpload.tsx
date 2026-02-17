"use client";

import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Upload, File, X } from 'lucide-react';

interface FileUploadProps {
  label: string;
  file: File | null;
  onFileSelect: (file: File) => void;
  onClear: () => void;
}

export function FileUpload({ label, file, onFileSelect, onClear }: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onFileSelect(event.target.files[0]);
    }
  };

  return (
    <div className="space-y-2">
      <Label className="font-semibold">{label}</Label>
      {!file ? (
        <div 
          className="relative flex flex-col items-center justify-center w-full p-4 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/10 transition-colors"
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="w-8 h-8 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="font-semibold text-accent">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-muted-foreground">Excel file (.xlsx, .xls)</p>
          <Input 
            ref={inputRef}
            type="file" 
            className="hidden" 
            accept=".xlsx, .xls"
            onChange={handleFileChange}
          />
        </div>
      ) : (
        <div className="flex items-center justify-between p-3 border rounded-lg bg-secondary/50">
          <div className="flex items-center gap-2 overflow-hidden">
            <File className="h-5 w-5 text-primary flex-shrink-0" />
            <span className="text-sm font-medium truncate" title={file.name}>{file.name}</span>
          </div>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClear}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
