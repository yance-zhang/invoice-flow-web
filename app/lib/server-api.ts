export async function requestBackend(path: string, init: RequestInit = {}) {
  const baseUrl = process.env.INVOICEFLOW_API_URL?.replace(/\/$/, "");
  const token = process.env.INVOICEFLOW_API_TOKEN;
  if (!baseUrl || !token) {
    return Response.json({ message: "Backend API is not configured" }, { status: 503 });
  }

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { ...Object.fromEntries(new Headers(init.headers)), Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    return new Response(response.body, {
      status: response.status,
      headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" },
    });
  } catch {
    return Response.json({ message: "Could not reach the backend API" }, { status: 502 });
  }
}
