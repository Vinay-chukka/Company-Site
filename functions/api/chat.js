import { handleChat } from '../../server/chat.js';

export async function onRequestPost({ request, env }) {
  return handleChat(request, env);
}
