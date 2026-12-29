// Run with node tutor-demo.mjs from the repository root. Ctrl+C closes the demo.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createConnection } from "node:net";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const site = "https://easytalk-theta.vercel.app";
const prefix = "/" + randomBytes(24).toString("hex");
const model = "qwen3:4b-instruct";
const ollama = "http://127.0.0.1:11434";
const pinggy = process.argv.includes("--pinggy");
const voicePort = pinggy ? "8012" : "8011";
const voices = "http://127.0.0.1:" + voicePort;
const linkFile = new URL("./.check-pinggy-link.log", import.meta.url);

async function showRunningDemo() {
  const busy = await new Promise((resolve, reject) => {
    const socket = createConnection(Number(voicePort), "127.0.0.1");
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", (err) =>
      err.code === "ECONNREFUSED" ? resolve(false) : reject(err),
    );
  });
  if (!busy) return;
  if (pinggy) {
    try {
      const link = readFileSync(linkFile, "utf8").trim();
      const base = new URL(link).searchParams.get("tunnel");
      if (
        link.startsWith(site + "/chat?tunnel=") &&
        /^https:\/\/[a-z0-9-]+\.free\.pinggy\.net\/[a-f0-9]{48}$/.test(base)
      ) {
        const response = await fetch(base + "/api/voice/health", {
          headers: { Origin: site, "X-Pinggy-No-Screen": "true" },
          signal: AbortSignal.timeout(8000),
          redirect: "error",
        });
        if (response.ok && (await response.json()).ok) {
          console.log("EasyTalk is already running. Share this link:");
          console.log(link);
          process.exit(0);
        }
      }
    } catch {
      // A busy port alone does not prove that the saved link still works.
    }
  }
  console.error(
    "Port " +
      voicePort +
      " is busy. No verified demo link yet. Check the original terminal and retry.",
  );
  process.exit(1);
}
await showRunningDemo();
const tags = await (await fetch(ollama + "/api/tags")).json();
if (!tags.models.some((m) => m.name === model))
  throw Error("Start Ollama with " + model);

const counts = new Map();
setInterval(() => counts.clear(), 60000).unref();
let active = 0;
const gateway = createServer(async (req, res) => {
  function end(code) {
    res.writeHead(code);
    res.end();
  }
  if (req.headers.origin !== site || !req.url.startsWith(prefix + "/api/"))
    return end(404);
  const route = req.url.slice(prefix.length);
  const chat = route === "/api/ollama/api/chat";
  const stt = route === "/api/voice/stt";
  const health = route === "/api/voice/health";
  if (!chat && !health && !stt && route !== "/api/voice/tts") return end(404);
  res.setHeader("Access-Control-Allow-Origin", site);
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, X-Pinggy-No-Screen",
  );
  res.setHeader("Access-Control-Max-Age", "600");
  res.setHeader("Cache-Control", "no-store, no-transform");
  if (req.method === "OPTIONS") return end(204);
  if (req.method !== (health ? "GET" : "POST")) return end(405);
  const ip = req.headers["cf-connecting-ip"] || "local";
  const count = (counts.get(ip) || 0) + 1;
  if (count > 90 || active >= 5) return end(429);
  counts.set(ip, count);
  active++;
  const controller = new AbortController();
  res.once("close", () => controller.abort());
  try {
    const type = req.headers["content-type"] || "";
    const limit = stt ? 4000000 : 48000;
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > limit) return end(413);
      chunks.push(chunk);
    }
    let body;
    if (stt) {
      if (!type.startsWith("multipart/form-data;")) return end(415);
      const form = await new Response(Buffer.concat(chunks), {
        headers: { "Content-Type": type },
      }).formData();
      const audio = form.get("audio");
      if (!(audio instanceof Blob) || !audio.size) return end(400);
      body = new FormData();
      body.append("audio", audio, "recording.webm");
      body.append("language", String(form.get("language") || "en").slice(0, 5));
    } else if (!health) {
      const data = JSON.parse(Buffer.concat(chunks).toString());
      if (chat) {
        const { messages, stream } = data;
        if (
          !Array.isArray(messages) ||
          !messages.length ||
          messages.length > 14 ||
          !messages.every(
            (m) =>
              ["user", "assistant", "system"].includes(m.role) &&
              typeof m.content === "string",
          )
        )
          return end(400);
        body = JSON.stringify({
          model,
          stream: stream === true,
          messages: messages.map(({ role, content }) => ({ role, content })),
          options: {
            num_ctx: 4096,
            num_predict: stream ? 200 : 100,
            temperature: stream ? 0.7 : 0.2,
          },
        });
      } else {
        if (
          typeof data.text !== "string" ||
          data.text.length > 900 ||
          !/^[a-z]{2}-[A-Z]{2}$/.test(data.locale)
        )
          return end(400);
        body = JSON.stringify({
          text: data.text,
          locale: data.locale,
          speed: Number(data.speed) || 1,
        });
      }
    }
    const upstream = await fetch(chat ? ollama + "/api/chat" : voices + route, {
      method: req.method,
      headers: stt || health ? {} : { "Content-Type": "application/json" },
      body,
      redirect: "error",
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(90000)]),
    });
    if (!upstream.ok) return end(502);
    res.setHeader(
      "Content-Type",
      upstream.headers.get("content-type") || "application/octet-stream",
    );
    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch (err) {
    if (!res.headersSent && !res.destroyed)
      end(err instanceof SyntaxError ? 400 : 502);
    else res.destroy();
  } finally {
    active--;
  }
});

const cwd = fileURLToPath(new URL("./backend/voice_server/", import.meta.url));
const voice = spawn(
  cwd + ".venv/Scripts/python.exe",
  [
    "-m",
    "uvicorn",
    "server:app",
    "--host",
    "127.0.0.1",
    "--port",
    voicePort,
    "--no-access-log",
  ],
  { cwd, windowsHide: true, stdio: "inherit" },
);
let tunnel;
function stop() {
  process.exit();
}
process.on("exit", () => {
  tunnel?.kill();
  voice.kill();
});
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
voice.once("exit", stop);
setTimeout(stop, 3 * 3600000);
gateway.listen(0, "127.0.0.1", () => {
  if (pinggy) {
    tunnel = spawn(
      "ssh",
      [
        "-F",
        "NUL",
        "-T",
        "-o",
        "BatchMode=yes",
        "-o",
        "IdentityAgent=none",
        "-o",
        "IdentitiesOnly=yes",
        "-i",
        ".check-ping-key",
        "-o",
        "StrictHostKeyChecking=yes",
        "-o",
        "UserKnownHostsFile=.check-demo-hosts.log",
        "-o",
        "ServerAliveInterval=30",
        "-o",
        "ExitOnForwardFailure=yes",
        "-p",
        "443",
        "-R0:127.0.0.1:" + gateway.address().port,
        "free@free.pinggy.io",
        "x:passpreflight",
      ],
      { windowsHide: true },
    );
    tunnel.once("exit", stop);
    tunnel.stderr.pipe(process.stderr);
    tunnel.stdout.on("data", (chunk) => {
      const url = chunk
        .toString()
        .match(/https:\/\/[a-z0-9.-]+\.pinggy\.net\b/i);
      if (url) {
        const link = site + "/chat?tunnel=" + url[0] + prefix;
        writeFileSync(linkFile, link, { mode: 0o600 });
        console.log(link);
      }
    });
    return;
  }
  if (process.argv.includes("--localhost-run")) {
    tunnel = spawn(
      "ssh",
      [
        "-F",
        "NUL",
        "-T",
        "-o",
        "BatchMode=yes",
        "-o",
        "IdentityAgent=none",
        "-o",
        "IdentitiesOnly=yes",
        "-o",
        "IdentityFile=none",
        "-o",
        "StrictHostKeyChecking=accept-new",
        "-o",
        "UserKnownHostsFile=.check-demo-hosts.log",
        "-o",
        "ServerAliveInterval=30",
        "-o",
        "ExitOnForwardFailure=yes",
        "-R",
        "80:127.0.0.1:" + gateway.address().port,
        "nokey@localhost.run",
      ],
      { windowsHide: true },
    );
    tunnel.once("exit", stop);
    tunnel.stderr.pipe(process.stderr);
    tunnel.stdout.on("data", (chunk) => {
      const url = chunk.toString().match(/https:\/\/[a-z0-9.-]+\.lhr\.life\b/i);
      if (url) console.log(site + "/chat?tunnel=" + url[0] + prefix);
    });
    return;
  }
  tunnel = spawn(
    "cloudflared",
    [
      "tunnel",
      "--protocol",
      "http2",
      "--edge-ip-version",
      "4",
      "--url",
      "http://127.0.0.1:" + gateway.address().port,
    ],
    { windowsHide: true },
  );
  tunnel.once("exit", stop);
  tunnel.stderr.on("data", (chunk) => {
    const url = chunk
      .toString()
      .match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
    if (url) console.log(site + "/chat?tunnel=" + url[0] + prefix);
    else if (chunk.toString().includes("ERR")) console.error(chunk.toString());
  });
});
