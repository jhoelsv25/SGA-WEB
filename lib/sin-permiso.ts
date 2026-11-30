import { ApiClientError } from "@/lib/api-client";

/** La API contestó que el rol activo no puede ver o hacer lo pedido (403). */
export const esSinPermiso = (error: unknown): error is ApiClientError =>
  error instanceof ApiClientError && error.statusCode === 403;
