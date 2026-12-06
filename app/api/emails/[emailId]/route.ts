import { requestBackend } from "../../../lib/server-api";

export async function GET(_request: Request, context: { params: Promise<{ emailId: string }> }) {
  const { emailId } = await context.params;
  return requestBackend(`/api/emails/${encodeURIComponent(emailId)}`);
}
