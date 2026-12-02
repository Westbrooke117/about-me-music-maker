// Parse "#rgb" or "#rrggbb" into [r, g, b] (0-255), or null if it isn't a valid hex colour
function parseHex(color) {
    if (typeof color !== "string") return null;
    let hex = color.trim().replace(/^#/, "");
    if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

// WCAG relative luminance: 0 for black, 1 for white
function relativeLuminance([r, g, b]) {
    const [R, G, B] = [r, g, b].map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Whether a background is dark enough that light UI on top of it reads better than dark UI.
 * Compares the WCAG contrast of white vs black against the colour and picks the higher.
 * Returns null for an invalid colour (e.g. while the user is still typing a hex code).
 */
export function isDarkColor(color) {
    const rgb = parseHex(color);
    if (!rgb) return null;
    const L = relativeLuminance(rgb);
    const contrastWithWhite = 1.05 / (L + 0.05);
    const contrastWithBlack = (L + 0.05) / 0.05;
    return contrastWithWhite > contrastWithBlack;
}
