import { requestBackend } from "../../../../lib/server-api";

export async function POST(_request: Request, context: { params: Promise<{ attachmentId: string }> }) {
  const { attachmentId } = await context.params;
  return requestBackend(`/api/attachments/${encodeURIComponent(attachmentId)}/ocr-retry`, { method: "POST" });
}
