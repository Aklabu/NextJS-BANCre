import { Source_Sans_3, Source_Serif_4 } from "next/font/google";

const bodyFont = Source_Sans_3({ subsets: ["latin"] });

const headingFont = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-memorandum-heading",
});

/** Put on a wrapper: body font for everything inside, serif for h1–h6. */
export const memorandumFontClass = `${bodyFont.className} ${headingFont.variable} [&_:is(h1,h2,h3,h4,h5,h6)]:font-[family-name:var(--font-memorandum-heading)]`;
