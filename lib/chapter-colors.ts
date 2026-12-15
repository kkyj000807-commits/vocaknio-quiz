// v1.7.4 tablet contents pp. 2 & 5: final print accents (not raw SECTION_COLORS); extra idioms use the
// supplementary palette. Keep the print colour on markers, not small text.
const chapterColors = {
  V101: ["#00776E", "#E6F7F4", "#00645B", "#74DFCF"],
  V201: ["#2E6AAD", "#EAF2FB", "#205797", "#91C4FF"],
  V301: ["#7555B2", "#F1ECFA", "#60409D", "#C5A8FF"],
  V401: ["#A74962", "#FBECEF", "#96334F", "#FFA6BC"],
  V501: ["#8E620F", "#FAF3E2", "#795003", "#F4C66A"],
  V502: ["#A24E34", "#FCEDE8", "#983F23", "#FFA689"],
  V601: ["#3D6E8B", "#EAF3F8", "#305D78", "#9DCEE8"],
  부록: ["#44764C", "#EBF6ED", "#31693B", "#96D89F"],
  숙어: ["#0085A0", "#E6F6F9", "#006077", "#6ED9EF"],
  "추가 숙어": ["#BA287B", "#FCECF5", "#982065", "#FFA2DB"],
} as const;

export function chapterTone(section: string | undefined, background: string) {
  if (!section) return;
  const key = section === "APPENDIX" ? "부록" : /^\d{3}$/.test(section) ? "V" + section : section;
  if (!Object.prototype.hasOwnProperty.call(chapterColors, key)) return;
  const [accent, tint, ink, lightInk] = chapterColors[key as keyof typeof chapterColors];
  const dark = parseInt(background?.slice(1, 3), 16) < 128;
  return { accent, ink: dark ? lightInk : ink, tint: dark ? accent + "30" : tint };
}
