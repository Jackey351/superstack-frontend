/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Download, X } from 'lucide-react';
import { NoahStep, useNoahStep } from '../store';

export default function Upload() {
  const [, setNoahStep] = useNoahStep();
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      setUploadedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleClickUpload = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleReupload = () => {
    handleRemoveFile();
    handleClickUpload();
  };

  const handleNext = () => {
    if (uploadedFile) {
      setNoahStep(NoahStep.LIVENESS_CHECK);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      {!uploadedFile ? (
        // Upload area
        <div
          className={`flex h-80 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
            dragOver
              ? 'border-brand-primary bg-brand-primary/10'
              : 'border-dark-700 bg-dark-800 hover:bg-dark-700'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClickUpload}
        >
          <Download className="mb-2 h-8 w-8 text-slate-500" />
          <p className="text-center text-base text-slate-500">
            Drop a file or click here to select one
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            className="hidden"
          />
        </div>
      ) : (
        // Preview area
        <div className="flex flex-col gap-4">
          <div className="relative">
            <img
              src={previewUrl || ''}
              alt="Uploaded document"
              className="bg-dark-800 h-80 w-full rounded-lg object-contain"
            />
            <Button
              variant="ghost"
              size="icon"
              className="bg-dark-900/80 hover:bg-dark-800 absolute top-2 right-2 text-white"
              onClick={handleRemoveFile}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <p className="text-center text-sm text-slate-400">
            Make sure the text in the picture is clear and readable
          </p>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="h-12 flex-1"
              onClick={handleReupload}
            >
              Reupload
            </Button>
            <Button
              variant="default"
              className="h-12 flex-1"
              onClick={handleNext}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
