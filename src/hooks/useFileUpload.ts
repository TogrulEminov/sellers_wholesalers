"use client";

import { useState, useCallback, useEffect } from "react";
import { antdMessage as message } from "@/utils/antdFeedback";
import { fileService, MAX_FILE_SIZE_BYTES } from "@/services/fileService";
import type { UploadedFile } from "@/shared/api/types";

export interface PreviewFileItem {
  id: string;
  url: string;
  name: string;
  isUploaded?: boolean;
  file?: File;
}

interface UseFileUploadOptions {
  onSuccess?: (fileInfo: UploadedFile) => void;
  onError?: (error: unknown) => void;
  maxSizeBytes?: number;
}

export function useFileUpload(options: UseFileUploadOptions = {}) {
  const { maxSizeBytes = MAX_FILE_SIZE_BYTES, onSuccess, onError } = options;

  const [previewItems, setPreviewItems] = useState<PreviewFileItem[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  useEffect(() => {
    return () => {
      previewItems.forEach((item) => {
        if (item.url.startsWith("blob:")) {
          URL.revokeObjectURL(item.url);
        }
      });
    };
  }, [previewItems]);

  const uploadSingle = useCallback(
    async (file: File): Promise<UploadedFile | null> => {
      if (file.size > maxSizeBytes) {
        message.error(
          `Fayl ölçüsü ${Math.round(maxSizeBytes / (1024 * 1024))} MB limitini keçir`,
        );
        return null;
      }

      const tempId = `temp_${Date.now()}`;
      const blobUrl = URL.createObjectURL(file);

      setPreviewItems((prev) => [
        ...prev,
        { id: tempId, url: blobUrl, name: file.name, isUploaded: false, file },
      ]);
      setIsUploading(true);
      setProgress(10);

      try {
        const result = await fileService.uploadSingle(file, (percent) => {
          setProgress(percent);
        });

        setPreviewItems((prev) =>
          prev.map((item) =>
            item.id === tempId
              ? { ...item, id: result.id, url: result.url, isUploaded: true }
              : item,
          ),
        );

        onSuccess?.(result);
        return result;
      } catch (err) {
        message.error("Fayl yüklənərkən xəta baş verdi");
        setPreviewItems((prev) => prev.filter((item) => item.id !== tempId));
        onError?.(err);
        return null;
      } finally {
        setIsUploading(false);
      }
    },
    [maxSizeBytes, onSuccess, onError],
  );

  const uploadMultiple = useCallback(
    async (files: File[]): Promise<UploadedFile[]> => {
      const results: UploadedFile[] = [];
      for (const f of files) {
        const res = await uploadSingle(f);
        if (res) results.push(res);
      }
      return results;
    },
    [uploadSingle],
  );

  const setInitialPreviews = useCallback((items: PreviewFileItem[]) => {
    setPreviewItems(items);
  }, []);

  const removePreviewById = useCallback((id: string) => {
    setPreviewItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.url.startsWith("blob:")) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const clearPreviews = useCallback(() => {
    setPreviewItems((prev) => {
      prev.forEach((item) => {
        if (item.url.startsWith("blob:")) {
          URL.revokeObjectURL(item.url);
        }
      });
      return [];
    });
    setProgress(0);
    setIsUploading(false);
  }, []);

  return {
    isUploading,
    progress,
    previewItems,
    uploadSingle,
    uploadMultiple,
    setInitialPreviews,
    removePreviewById,
    clearPreviews,
  };
}

export default useFileUpload;
