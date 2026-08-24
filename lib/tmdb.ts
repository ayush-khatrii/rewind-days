import { spawn } from "node:child_process";

type TmdbResponse<T> = { ok: boolean; status: number; data: T };

function escapeCurlConfig(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

async function requestWithCurl<T>(url: string, token: string): Promise<TmdbResponse<T>> {
  return new Promise((resolve, reject) => {
    const process = spawn("curl.exe", ["--silent", "--show-error", "--fail-with-body", "--config", "-"], { stdio: ["pipe", "pipe", "pipe"] });
    const output: Buffer[] = [];
    const errors: Buffer[] = [];
    process.stdout.on("data", (chunk: Buffer) => output.push(chunk));
    process.stderr.on("data", (chunk: Buffer) => errors.push(chunk));
    process.on("error", reject);
    process.on("close", (code) => {
      const body = Buffer.concat(output).toString("utf8");
      try {
        const data = JSON.parse(body) as T;
        resolve({ ok: code === 0, status: code === 0 ? 200 : 502, data });
      } catch {
        reject(new Error(Buffer.concat(errors).toString("utf8") || "TMDB cURL fallback failed"));
      }
    });
    process.stdin.end(`url = "${escapeCurlConfig(url)}"\nheader = "accept: application/json"\nheader = "Authorization: Bearer ${escapeCurlConfig(token)}"\n`);
  });
}

export async function getTmdbJson<T>(url: string, token: string): Promise<TmdbResponse<T>> {
  try {
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, accept: "application/json" }, next: { revalidate: 3600 } });
    return { ok: response.ok, status: response.status, data: (await response.json()) as T };
  } catch (error) {
    // Some local Windows networks reset Node HTTPS while system cURL remains available.
    if (process.platform !== "win32") throw error;
    return requestWithCurl<T>(url, token);
  }
}
