import { createServer } from "node:http";
import worker from "../dist/server/index.js";
const port = Number(process.env.PORT || 3181);
createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const request = new Request("http://127.0.0.1:" + port + req.url, {
    method: req.method,
    body: chunks.length ? Buffer.concat(chunks) : undefined,
  });
  const response = await worker.fetch(request, {});
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, "127.0.0.1", () =>
  console.log("Preview ready on http://127.0.0.1:" + port),
);
