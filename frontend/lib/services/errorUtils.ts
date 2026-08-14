import { AxiosError } from "axios";

export const getApiErrorMessage = (err: unknown): string => {
  if (err instanceof AxiosError) {
    const data = err.response?.data as
      | { message?: string; detail?: string | Record<string, string> }
      | undefined;
    const detail = data?.detail;
    if (typeof detail === "object" && detail) {
      const joined = Object.values(detail).join(", ");
      if (joined) return joined;
    }
    if (data?.message) return data.message;
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong. Please try again.";
};