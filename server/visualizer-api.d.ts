import type { IncomingMessage, ServerResponse } from 'http';

export function handleVisualizerApiRequest(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean>;
