export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch('/api'+path, {
    ...options,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    cache: 'no-store',
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error || 'Request failed. Please try again.');
  return result as T;
}
