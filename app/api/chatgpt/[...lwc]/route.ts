import { chatgptAuth, getAccountModels } from "@/lib/chatgpt-auth";

export const GET = (request: Request): Promise<Response> =>
  new URL(request.url).pathname === "/api/chatgpt/models" ? getAccountModels(request) : chatgptAuth.handler(request);

export const POST = (request: Request): Promise<Response> =>
  chatgptAuth.handler(request);
