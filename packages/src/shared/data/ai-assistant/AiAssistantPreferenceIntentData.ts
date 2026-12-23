import { AccountAccentColorOptions } from "@gr8books/frontend/platform/constants/account/AccountConstants";
import type { AccountAccentColor, AccountTheme } from "@gr8books/frontend/platform/types/account/AccountTypes";

/** A personal display preference the assistant can apply on the client, without the backend. */
export type AiAssistantPreferenceIntent = {
  /** "toggle" flips between classic-light and midnight-dark based on the current theme. */
  theme?: AccountTheme | "toggle";
  accentColor?: AccountAccentColor;
  /** The user asked for an accent color that is not one of the supported options. */
  unknownColor?: string;
};

const ThemeWords = /\b(dark|light|night|day|system|default)\s*(mode|theme)\b|\b(mode|theme)\b/;
const ColorWords = /\b(colou?r|accent|theme)\b/;
const ColorAliases: Array<[RegExp, AccountAccentColor]> = [
  [/\bsky\s*blue\b|\blight\s*blue\b|\bskyblue\b/, "#57c4e5"],
  [/\bnavy(\s*blue)?\b|\bdark\s*blue\b/, "#031a4c"],
  [/\bblue\b/, "#3b82f6"],
  [/\bteal\b|\bturquoise\b/, "#14b8a6"],
  [/\bgreen\b/, "#22c55e"],
  [/\bcoral\b|\bred\b|\bpink\b/, "#f97068"],
  [/\bamber\b|\borange\b|\byellow\b/, "#f59e0b"],
  [/\bpurple\b|\bviolet\b/, "#a855f7"],
];

export const AiAssistantAccentColorNames = AccountAccentColorOptions.map((option) => option.label);

export function getAiAssistantAccentColorLabel(color: AccountAccentColor) {
  return AccountAccentColorOptions.find((option) => option.value === color)?.label ?? color;
}

/**
 * Recognises requests such as "turn on dark mode", "switch to light mode", "use the system theme",
 * "change the color to teal" or "make the accent purple". Returns null for anything else so the
 * message goes to the backend assistant as usual.
 */
export function parseAiAssistantPreferenceIntent(message: string): AiAssistantPreferenceIntent | null {
  const text = message.toLowerCase().replace(/\s+/g, " ").trim();
  if (!text) return null;

  const intent: AiAssistantPreferenceIntent = {};
  const mentionsDark = /\b(dark|night)\s*(mode|theme)?\b/.test(text);
  const mentionsLight = /\b(light|day)\s*(mode|theme)\b/.test(text) || /\b(classic)\s*(light|theme)\b/.test(text);
  const mentionsSystem = /\b(system|automatic|auto)\s*(mode|theme)\b/.test(text);
  const mentionsDefault = /\bdefault\s*(mode|theme)\b/.test(text);
  const turnsOff = /\b(turn|switch)\s*(it\s*)?off\b|\bdisable\b|\bdeactivate\b|\bno more\b|\bstop\b/.test(text);
  const toggles = /\btoggle\b/.test(text);

  if (mentionsSystem) {
    intent.theme = "system";
  } else if (mentionsDark && /\b(mode|theme)\b|\bdark\b/.test(text) && ThemeWords.test(text)) {
    intent.theme = toggles ? "toggle" : turnsOff ? "classic-light" : "midnight-dark";
  } else if (mentionsLight) {
    intent.theme = toggles ? "toggle" : turnsOff ? "midnight-dark" : "classic-light";
  } else if (mentionsDefault) {
    intent.theme = "classic-light";
  }

  if (ColorWords.test(text)) {
    // Ignore the theme words so "dark mode" / "light mode" are not read as colors.
    const colorText = text.replace(/\b(dark|light|night|day)\s*(mode|theme)\b/g, " ");
    const match = ColorAliases.find(([pattern]) => pattern.test(colorText));
    if (match) {
      intent.accentColor = match[1];
    } else {
      const asked = /\b(?:colou?r|accent)(?:\s+(?:to|into|as|=))?\s+([a-z][a-z ]{1,20}?)(?:[.!?,]|$)/.exec(colorText)?.[1]?.trim();
      const genericWords = new Set(["the", "my", "a", "of", "please", "settings", "scheme"]);
      if (asked && !genericWords.has(asked) && !intent.theme) intent.unknownColor = asked;
    }
  }

  return intent.theme || intent.accentColor || intent.unknownColor ? intent : null;
}
