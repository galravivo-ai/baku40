import he500 from '@fontsource/rubik/files/rubik-hebrew-500-normal.woff2?url';
import he700 from '@fontsource/rubik/files/rubik-hebrew-700-normal.woff2?url';
import he900 from '@fontsource/rubik/files/rubik-hebrew-900-normal.woff2?url';
import la500 from '@fontsource/rubik/files/rubik-latin-500-normal.woff2?url';
import la700 from '@fontsource/rubik/files/rubik-latin-700-normal.woff2?url';
import la900 from '@fontsource/rubik/files/rubik-latin-900-normal.woff2?url';

const HE = 'U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F';
const LA = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2122, U+2212, U+FEFF';

export const FONT = 'Rubik, Arial, sans-serif';

export async function loadFonts() {
  const defs: [string, string, string][] = [
    [he500, '500', HE], [he700, '700', HE], [he900, '900', HE],
    [la500, '500', LA], [la700, '700', LA], [la900, '900', LA],
  ];
  await Promise.all(defs.map(async ([url, weight, range]) => {
    try {
      const f = new FontFace('Rubik', `url(${url})`, { weight, unicodeRange: range });
      document.fonts.add(f);
      await f.load();
    } catch { /* fall back to system font */ }
  }));
}
