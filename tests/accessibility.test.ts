import { describe, expect, it } from "vitest";
import { palette } from "../tailwind.config";

function channels(hex: string) {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16));
}

function toHex(values: number[]) {
  return `#${values.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
}

function blend(foreground: string, background: string, alpha: number) {
  const front = channels(foreground);
  const back = channels(background);
  return toHex(front.map((value, index) => value * alpha + back[index] * (1 - alpha)));
}

function luminance(hex: string) {
  const values = channels(hex).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}

function contrast(foreground: string, background: string) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

const inkSecondary = blend(palette.ink, palette.cream, 0.7);
const creamSecondary = blend(palette.cream, palette.ink, 0.7);
const wineSoft = blend(palette.wine, palette.cream, 0.05);
const inkSoft = blend(palette.ink, palette.cream, 0.05);
const navActive = blend(palette.cream, palette.ink, 0.1);

const combinations = [
  ["texto principal", palette.ink, palette.cream],
  ["texto secundário", inkSecondary, palette.cream],
  ["texto secundário sobre laranja suave", inkSecondary, wineSoft],
  ["texto secundário sobre castanho suave", inkSecondary, inkSoft],
  ["laranja escuro sobre fundo claro", palette["wine-dark"], palette.cream],
  ["laranja escuro sobre laranja suave", palette["wine-dark"], wineSoft],
  ["texto secundário sobre castanho", creamSecondary, palette.ink],
  ["texto secundário na navegação ativa", creamSecondary, navActive],
  ["laranja sobre castanho", palette.wine, palette.ink],
  ["castanho sobre laranja", palette.ink, palette.wine],
] as const;

describe("accessible color palette", () => {
  it.each(combinations)("%s cumpre o contraste AA para texto normal", (_label, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });
});
