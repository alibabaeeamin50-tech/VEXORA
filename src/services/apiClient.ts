const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8787"
).replace(/\/$/, "");

function isAbortError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    error.name === "AbortError"
  );
}

async function readErrorMessage(
  response: Response,
): Promise<string> {
  const fallback = `خطا در دریافت داده (HTTP ${response.status})`;

  try {
    const body = (await response.json()) as {
      message?: string;
    };

    return body?.message || fallback;
  } catch {
    return fallback;
  }
}

/**
 * درخواست GET مشترک به سرور VEXORA با مدیریت خطای یکپارچه.
 */
export async function getJson<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal,
    });
  } catch (error) {
    if (isAbortError(error)) throw error;

    throw new Error(
      "ارتباط با سرور VEXORA برقرار نشد.",
    );
  }

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return (await response.json()) as T;
}
