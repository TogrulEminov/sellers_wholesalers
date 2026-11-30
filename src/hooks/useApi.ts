"use client";

import {
  useQuery,
  useMutation,
  type UseQueryOptions,
  type UseMutationOptions,
  type QueryKey,
} from "@tanstack/react-query";
import type { UseFormSetError, FieldValues, Path } from "react-hook-form";
import type { AxiosRequestConfig } from "axios";
import { apiClient } from "@/shared/api/axios";
import type { ApiResponse, ParsedApiError } from "@/shared/api/types";

export function applyServerErrorsToForm<TFieldValues extends FieldValues>(
  fieldErrors: Record<string, string>,
  setFormError?: UseFormSetError<TFieldValues>,
): void {
  if (!setFormError || !fieldErrors) return;

  Object.entries(fieldErrors).forEach(([field, errorMessage]) => {
    try {
      setFormError(field as Path<TFieldValues>, {
        type: "server",
        message: errorMessage,
      });
    } catch {
      // Dinamik sahə xətaları üçün səssiz keç
    }
  });
}

export function useGetData<TData = unknown, TError = ParsedApiError>(
  queryKey: QueryKey,
  url: string,
  params?: Record<string, unknown>,
  options?: Omit<UseQueryOptions<TData, TError, TData, QueryKey>, "queryKey" | "queryFn">,
  config?: AxiosRequestConfig,
) {
  return useQuery<TData, TError>({
    queryKey,
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<TData> | TData>(url, {
        params,
        ...config,
      });
      const resData = response.data;
      if (resData && typeof resData === "object" && "data" in resData) {
        return (resData as ApiResponse<TData>).data;
      }
      return resData as TData;
    },
    ...options,
  });
}

export function usePostData<
  TData = unknown,
  TVariables = unknown,
  TFieldValues extends FieldValues = FieldValues,
>(
  url: string,
  options?: UseMutationOptions<TData, ParsedApiError, TVariables>,
  setFormError?: UseFormSetError<TFieldValues>,
  config?: AxiosRequestConfig,
) {
  const { onError, onSuccess, ...restOptions } = options ?? {};

  return useMutation<TData, ParsedApiError, TVariables>({
    ...restOptions,
    mutationFn: async (variables: TVariables) => {
      const response = await apiClient.post<ApiResponse<TData> | TData>(
        url,
        variables,
        config,
      );
      const resData = response.data;
      if (resData && typeof resData === "object" && "data" in resData) {
        return (resData as ApiResponse<TData>).data;
      }
      return resData as TData;
    },
    onError: (error, variables, onMutateResult, context) => {
      if (error?.fieldErrors && setFormError) {
        applyServerErrorsToForm(error.fieldErrors, setFormError);
      }
      onError?.(error, variables, onMutateResult, context);
    },
    onSuccess: (data, variables, onMutateResult, context) => {
      onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function usePutData<
  TData = unknown,
  TVariables = unknown,
  TFieldValues extends FieldValues = FieldValues,
>(
  url: string,
  options?: UseMutationOptions<TData, ParsedApiError, TVariables>,
  setFormError?: UseFormSetError<TFieldValues>,
  config?: AxiosRequestConfig,
) {
  const { onError, onSuccess, ...restOptions } = options ?? {};

  return useMutation<TData, ParsedApiError, TVariables>({
    ...restOptions,
    mutationFn: async (variables: TVariables) => {
      const response = await apiClient.put<ApiResponse<TData> | TData>(
        url,
        variables,
        config,
      );
      const resData = response.data;
      if (resData && typeof resData === "object" && "data" in resData) {
        return (resData as ApiResponse<TData>).data;
      }
      return resData as TData;
    },
    onError: (error, variables, onMutateResult, context) => {
      if (error?.fieldErrors && setFormError) {
        applyServerErrorsToForm(error.fieldErrors, setFormError);
      }
      onError?.(error, variables, onMutateResult, context);
    },
    onSuccess: (data, variables, onMutateResult, context) => {
      onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function usePatchData<
  TData = unknown,
  TVariables = unknown,
  TFieldValues extends FieldValues = FieldValues,
>(
  url: string,
  options?: UseMutationOptions<TData, ParsedApiError, TVariables>,
  setFormError?: UseFormSetError<TFieldValues>,
  config?: AxiosRequestConfig,
) {
  const { onError, onSuccess, ...restOptions } = options ?? {};

  return useMutation<TData, ParsedApiError, TVariables>({
    ...restOptions,
    mutationFn: async (variables: TVariables) => {
      const response = await apiClient.patch<ApiResponse<TData> | TData>(
        url,
        variables,
        config,
      );
      const resData = response.data;
      if (resData && typeof resData === "object" && "data" in resData) {
        return (resData as ApiResponse<TData>).data;
      }
      return resData as TData;
    },
    onError: (error, variables, onMutateResult, context) => {
      if (error?.fieldErrors && setFormError) {
        applyServerErrorsToForm(error.fieldErrors, setFormError);
      }
      onError?.(error, variables, onMutateResult, context);
    },
    onSuccess: (data, variables, onMutateResult, context) => {
      onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useDeleteData<TData = unknown, TVariables = unknown>(
  url: string | ((id: string | number) => string),
  options?: UseMutationOptions<TData, ParsedApiError, TVariables>,
  config?: AxiosRequestConfig,
) {
  return useMutation<TData, ParsedApiError, TVariables>({
    ...options,
    mutationFn: async (variables: TVariables) => {
      const finalUrl =
        typeof url === "function"
          ? url(
              (variables as { id?: string | number })?.id ??
                (variables as string | number),
            )
          : url;
      const response = await apiClient.delete<ApiResponse<TData> | TData>(
        finalUrl,
        config,
      );
      const resData = response.data;
      if (resData && typeof resData === "object" && "data" in resData) {
        return (resData as ApiResponse<TData>).data;
      }
      return resData as TData;
    },
  });
}
