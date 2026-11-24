import assert from "node:assert/strict";
import test from "node:test";
import { parseAiAssistantPreferenceIntent } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantPreferenceIntentData";

test("dark mode on and off", () => {
  assert.deepEqual(parseAiAssistantPreferenceIntent("Turn on dark mode"), { theme: "midnight-dark" });
  assert.deepEqual(parseAiAssistantPreferenceIntent("please turn off dark mode"), { theme: "classic-light" });
  assert.deepEqual(parseAiAssistantPreferenceIntent("switch to light mode"), { theme: "classic-light" });
  assert.deepEqual(parseAiAssistantPreferenceIntent("use the system theme"), { theme: "system" });
  assert.deepEqual(parseAiAssistantPreferenceIntent("toggle dark mode"), { theme: "toggle" });
});

test("accent colors by name", () => {
  assert.deepEqual(parseAiAssistantPreferenceIntent("change the color to teal"), { accentColor: "#14b8a6" });
  assert.deepEqual(parseAiAssistantPreferenceIntent("make the accent sky blue"), { accentColor: "#57c4e5" });
  assert.deepEqual(parseAiAssistantPreferenceIntent("change color to navy"), { accentColor: "#031a4c" });
  assert.deepEqual(parseAiAssistantPreferenceIntent("dark mode and purple accent"), { theme: "midnight-dark", accentColor: "#a855f7" });
});

test("unknown color is reported, unrelated messages are ignored", () => {
  assert.deepEqual(parseAiAssistantPreferenceIntent("change the color to magenta"), { unknownColor: "magenta" });
  assert.equal(parseAiAssistantPreferenceIntent("create a purchase request for 5 laptops"), null);
  assert.equal(parseAiAssistantPreferenceIntent("open disbursement voucher"), null);
});
