import { requestBackend } from "../../../../lib/server-api";

export async function PATCH(request: Request, context: { params: Promise<{ attachmentId: string }> }) {
  const { attachmentId } = await context.params;
  const body = await request.text();
  return requestBackend(`/api/attachments/${encodeURIComponent(attachmentId)}/ocr-result`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body,
  });
}
