export async function jsonBody(req: Request): Promise<unknown> {
  if (
    req.headers.get("content-type")?.split(";")[0] !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    Number(req.headers.get("content-length")) > 2048
  )
    return null;
  const reader = req.body?.getReader();
  if (!reader) return null;
  const data = new Uint8Array(2048);
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.length > data.length) {
        await reader.cancel();
        return null;
      }
      data.set(value, size);
      size += value.length;
    }
    return JSON.parse(new TextDecoder().decode(data.subarray(0, size)));
  } catch {
    return null;
  }
}
