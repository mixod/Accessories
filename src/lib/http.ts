export function success<T>(data: T, status = 200) {
  return Response.json({ success: true, data }, { status });
}

export function failure(message: string, status = 400) {
  return Response.json({ success: false, error: message }, { status });
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}
