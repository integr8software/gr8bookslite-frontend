import { spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const rawArgs = process.argv.slice(2);
const cleanFlags = new Set(["-c", "--clean"]);
const shouldClean = rawArgs.some((arg) => cleanFlags.has(arg));
const forwardedArgs = rawArgs.filter((arg) => !cleanFlags.has(arg));

if (shouldClean) {
  const nextDir = resolve(process.cwd(), ".next");
  if (existsSync(nextDir)) {
    console.log("🧹 Cleaning .next directory...");
    rmSync(nextDir, { recursive: true, force: true });
  }
}

const nextArgs = ["dev"];

const hasBundlerFlag = forwardedArgs.some((arg) => ["--turbo", "--turbopack", "--webpack"].includes(arg));
if (!hasBundlerFlag) {
  nextArgs.push("--turbopack");
}

const hasPortFlag = forwardedArgs.some(
  (arg, index) => arg === "-p" || arg === "--port" || arg.startsWith("-p=") || arg.startsWith("--port="),
);
if (!hasPortFlag) {
  nextArgs.push("--port", "3001");
}

nextArgs.push(...forwardedArgs);

const child = spawn("next", nextArgs, {
  stdio: "inherit",
  shell: true,
});

const forwardSignal = (signal) => {
  if (child.pid) {
    child.kill(signal);
  }
};

process.on("SIGINT", () => forwardSignal("SIGINT"));
process.on("SIGTERM", () => forwardSignal("SIGTERM"));

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 0);
  }
});
