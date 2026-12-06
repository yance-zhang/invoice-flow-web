import { requestBackend } from "../../lib/server-api";

export async function GET(request: Request) {
  const search = new URL(request.url).search;
  return requestBackend(`/api/attachments${search || "?limit=10&offset=0"}`);
}
