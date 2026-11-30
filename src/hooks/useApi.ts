"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UseFormSetError, FieldValues, Path } from "react-hook-form";
import type { AxiosRequestConfig } from "axios";
import { apiClient } from "@/shared/api/axios";
import type { ApiResponse, ParsedApiError } from "@/shared/api/types";

function unwrapApiData<T>(resData: ApiResponse<T> | T): T {
  if (resData && typeof resData === "object" && "data" in resData) {
    return (resData as ApiResponse<T>).data;
  }
  return resData as T;
}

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

export interface AsyncQueryResult<TData> {
  data: TData | undefined;
  isLoading: boolean;
  isError: boolean;
  error: ParsedApiError | null;
  refetch: () => Promise<TData | undefined>;
}

/**
 * Custom async query hook (QueryClientProvider olmadan)
 * Race-condition-dan qorunur, `enabled` və `refetch` dəstəkləyir.
 */
export function useAsyncQuery<TData>(
  fetcher: () => Promise<TData>,
  depsKey: string,
  options?: { enabled?: boolean },
): AsyncQueryResult<TData> {
  const enabled = options?.enabled ?? true;
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const [data, setData] = useState<TData | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<ParsedApiError | null>(null);
  const requestIdRef = useRef(0);

  const run = useCallback(async (): Promise<TData | undefined> => {
    const id = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current();
      if (id === requestIdRef.current) {
        setData(result);
        setIsLoading(false);
      }
      return result;
    } catch (err) {
      if (id === requestIdRef.current) {
        setError(err as ParsedApiError);
        setIsLoading(false);
      }
      return undefined;
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let active = true;
    const id = ++requestIdRef.current;

    fetcherRef
      .current()
      .then((result) => {
        if (active && id === requestIdRef.current) {
          setData(result);
          setError(null);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (active && id === requestIdRef.current) {
          setError(err as ParsedApiError);
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [depsKey, enabled]);

  return {
    data,
    isLoading: enabled ? isLoading : false,
    isError: Boolean(error),
    error,
    refetch: run,
  };
}

/**
 * Custom Axios GET hook-u
 */
export function useGetData<TData = unknown>(
  url: string,
  params?: Record<string, unknown>,
  options?: { enabled?: boolean; config?: AxiosRequestConfig },
): AsyncQueryResult<TData> {
  const depsKey = `${url}:${JSON.stringify(params ?? {})}`;

  return useAsyncQuery<TData>(
    async () => {
      const response = await apiClient.get<ApiResponse<TData> | TData>(url, {
        params,
        ...options?.config,
      });
      return unwrapApiData(response.data);
    },
    depsKey,
    { enabled: options?.enabled },
  );
}

interface MutationOptions<TData, TVariables> {
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: ParsedApiError, variables: TVariables) => void;
}

function useAxiosMutation<
  TData = unknown,
  TVariables = unknown,
  TFieldValues extends FieldValues = FieldValues,
>(
  method: "post" | "put" | "patch" | "delete",
  url: string | ((variables: TVariables) => string),
  options?: MutationOptions<TData, TVariables>,
  setFormError?: UseFormSetError<TFieldValues>,
  config?: AxiosRequestConfig,
) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<ParsedApiError | null>(null);
  const [data, setData] = useState<TData | undefined>(undefined);

  const mutateAsync = useCallback(
    async (variables: TVariables): Promise<TData> => {
      setIsPending(true);
      setError(null);
      try {
        const finalUrl = typeof url === "function" ? url(variables) : url;
        const response =
          method === "delete"
            ? await apiClient.delete<ApiResponse<TData> | TData>(finalUrl, config)
            : await apiClient[method]<ApiResponse<TData> | TData>(
                finalUrl,
                variables,
                config,
              );

        const unwrapped = unwrapApiData(response.data);
        setData(unwrapped);
        options?.onSuccess?.(unwrapped, variables);
        return unwrapped;
      } catch (err) {
        const parsed = err as ParsedApiError;
        setError(parsed);
        if (parsed?.fieldErrors && setFormError) {
          applyServerErrorsToForm(parsed.fieldErrors, setFormError);
        }
        options?.onError?.(parsed, variables);
        throw parsed;
      } finally {
        setIsPending(false);
      }
    },
    [method, url, options, setFormError, config],
  );

  const mutate = useCallback(
    (variables: TVariables) => {
      mutateAsync(variables).catch(() => {});
    },
    [mutateAsync],
  );

  return { mutate, mutateAsync, isPending, error, data };
}

export function usePostData<
  TData = unknown,
  TVariables = unknown,
  TFieldValues extends FieldValues = FieldValues,
>(
  url: string,
  options?: MutationOptions<TData, TVariables>,
  setFormError?: UseFormSetError<TFieldValues>,
  config?: AxiosRequestConfig,
) {
  return useAxiosMutation<TData, TVariables, TFieldValues>(
    "post",
    url,
    options,
    setFormError,
    config,
  );
}

export function usePutData<
  TData = unknown,
  TVariables = unknown,
  TFieldValues extends FieldValues = FieldValues,
>(
  url: string,
  options?: MutationOptions<TData, TVariables>,
  setFormError?: UseFormSetError<TFieldValues>,
  config?: AxiosRequestConfig,
) {
  return useAxiosMutation<TData, TVariables, TFieldValues>(
    "put",
    url,
    options,
    setFormError,
    config,
  );
}

export function usePatchData<
  TData = unknown,
  TVariables = unknown,
  TFieldValues extends FieldValues = FieldValues,
>(
  url: string,
  options?: MutationOptions<TData, TVariables>,
  setFormError?: UseFormSetError<TFieldValues>,
  config?: AxiosRequestConfig,
) {
  return useAxiosMutation<TData, TVariables, TFieldValues>(
    "patch",
    url,
    options,
    setFormError,
    config,
  );
}

export function useDeleteData<TData = unknown, TVariables = unknown>(
  url: string | ((id: string | number) => string),
  options?: MutationOptions<TData, TVariables>,
  config?: AxiosRequestConfig,
) {
  return useAxiosMutation<TData, TVariables>(
    "delete",
    (variables) =>
      typeof url === "function"
        ? url(
            (variables as { id?: string | number })?.id ??
              (variables as string | number),
          )
        : url,
    options,
    undefined,
    config,
  );
}
