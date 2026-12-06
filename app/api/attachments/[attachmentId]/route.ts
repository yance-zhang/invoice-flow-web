import { requestBackend } from "../../../lib/server-api";

export async function GET(_request: Request, context: { params: Promise<{ attachmentId: string }> }) {
  const { attachmentId } = await context.params;
  return requestBackend(`/api/attachments/${encodeURIComponent(attachmentId)}`);
}
