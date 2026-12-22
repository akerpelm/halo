/** What axios, `XMLHttpRequest` and similar clients report while bytes move. */
export type TransferEvent = {
  loaded: number;
  total?: number;
  /** Set by axios while sending. */
  upload?: boolean;
};

/** From 0 to 1, or undefined when the size is unknown, wrong, or everything is sent and the server is still working. */
export function transferred({ loaded, total, upload }: TransferEvent) {
  if (!total || loaded > total || (upload && loaded === total)) return undefined;
  return loaded / total;
}

/** The size of the body, when the header counts the same bytes the reader will see. */
function sizeOf({ headers }: Response) {
  return headers.get('content-encoding') ? undefined : Number(headers.get('content-length')) || undefined;
}

/** Throws on an error status, and otherwise returns the same response, reporting as its body is read. */
export function measured(response: Response, onTransfer: (event: TransferEvent) => void) {
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`, { cause: response });
  const total = sizeOf(response);
  if (!response.body || !total) return response;
  let loaded = 0;
  const counter = new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
    transform(chunk, controller) {
      loaded += chunk.byteLength;
      onTransfer({ loaded, total });
      controller.enqueue(chunk);
    },
  });
  const { status, statusText, headers } = response;
  return new Response(response.body.pipeThrough(counter), { status, statusText, headers });
}
