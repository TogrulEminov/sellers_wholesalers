import { apiClient } from "@/shared/api/axios";
import { API_ROUTES } from "@/shared/api/apiRoutes";
import type { ApiResponse, UploadedFile } from "@/shared/api/types";

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;  
export const MAX_MULTIPLE_FILES_COUNT = 8;

export const fileService = {
  uploadSingle: async (
    file: File,
    onProgress?: (percent: number) => void,
  ): Promise<UploadedFile> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiClient.post<ApiResponse<UploadedFile> | UploadedFile>(
      API_ROUTES.files.uploadSingle,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total && onProgress) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percent);
          }
        },
      },
    );

    const resData = response.data;
    if (resData && typeof resData === "object" && "data" in resData) {
      return (resData as ApiResponse<UploadedFile>).data;
    }
    return resData as UploadedFile;
  },

  deleteFile: async (id: string): Promise<void> => {
    await apiClient.delete(API_ROUTES.files.delete(id));
  },
};
