const API_URL = "http://localhost:8000/route_query";

export async function streamChatMessage(
  query: string,
  sessionId: string,
  onMessage: (chunk: string) => void
) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      session_id: sessionId,
    }),
  });

  if (!response.body) {
    throw new Error("No response body");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();

      if (!trimmed) continue;
      if (trimmed.toLowerCase().includes("[done]")) return;

      if (trimmed.startsWith("data:")) {
        const data = trimmed.replace("data:", "").trim();
        onMessage(data + " ");
      }
    }
  }
}
