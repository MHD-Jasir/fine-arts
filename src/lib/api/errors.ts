export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: Record<string, string>;
  readonly requestId?: string;
  readonly duplicates?: { id: string; fullName: string; departmentName: string; year: string }[];

  constructor(options: {
    message: string;
    status: number;
    code: string;
    fieldErrors?: Record<string, string>;
    requestId?: string;
    duplicates?: ApiError["duplicates"];
  }) {
    super(options.message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors;
    this.requestId = options.requestId;
    this.duplicates = options.duplicates;
  }
}

export function errorText(error: unknown) {
  if (error instanceof ApiError) {
    return error.requestId ? `${error.message} (Ref ${error.requestId})` : error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong. Please try again.";
}
