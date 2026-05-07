export const fixUTF8 = (text) => {
  if (typeof text !== "string") return text ?? "";

  if (!/[ÃÂ]/.test(text)) return text;

  try {
    const bytes = Uint8Array.from(text, (char) => char.codePointAt(0) ?? 0);
    return new TextDecoder("utf-8").decode(bytes);
  } catch {
    return text;
  }
};
