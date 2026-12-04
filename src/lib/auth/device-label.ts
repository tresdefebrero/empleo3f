export function deviceLabel(agent: string | null) {
  if (!agent) return "Dispositivo sin identificar";
  const browser = /Edg(?:A|iOS)?\//i.test(agent)
    ? "Edge"
    : /(?:OPR|Opera)\//i.test(agent)
      ? "Opera"
      : /(?:Firefox|FxiOS)\//i.test(agent)
        ? "Firefox"
        : /(?:Chrome|CriOS)\//i.test(agent)
          ? "Chrome"
          : /Safari\//i.test(agent)
            ? "Safari"
            : "Navegador sin identificar";
  const os = /iPad/i.test(agent)
    ? "iPadOS"
    : /iPhone|iPod/i.test(agent)
      ? "iOS"
      : /Android/i.test(agent)
        ? "Android"
        : /CrOS/i.test(agent)
          ? "ChromeOS"
          : /Windows/i.test(agent)
            ? "Windows"
            : /Mac OS X|Macintosh/i.test(agent)
              ? "macOS"
              : /Linux/i.test(agent)
                ? "Linux"
                : null;
  return os ? browser + " · " + os : browser;
}
