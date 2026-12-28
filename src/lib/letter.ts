import { BRAND } from "./brand";
import type { Colors } from "./colors";
import { SITE_URL } from "./site-url";

type LetterItem = { name: string; url: string; quote?: string | null };

export type Letter = {
  title: string;
  intro: string;
  items?: LetterItem[];
  button: { label: string; url: string };
  note: string;
};

const FONT = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function writeItem({ name, url, quote }: LetterItem, colors: Colors): string {
  const words = quote
    ? `<p style="margin:6px 0 0;font-size:14px;line-height:21px;color:${colors.hairline}">&ldquo;${escapeHtml(quote)}&rdquo;</p>`
    : "";
  return `<tr><td style="padding:16px 0;border-top:1px solid ${colors.graphite};${FONT}">
<a href="${escapeHtml(url)}" style="font-size:16px;font-weight:600;color:${colors.eye};text-decoration:none">${escapeHtml(name)}</a>${words}
</td></tr>`;
}

export function writeText({
  title,
  intro,
  items = [],
  button,
  note,
}: Letter): string {
  const list = items.map(({ name, url, quote }) =>
    [name, url, quote && `"${quote}"`].filter(Boolean).join("\n"),
  );
  return [title, intro, ...list, `${button.label}:\n${button.url}`, note].join(
    "\n\n",
  );
}

export function writeHtml(letter: Letter, colors: Colors): string {
  const { title, intro, items = [], button, note } = letter;
  const { ink, sheet, cream, moss, eye, hairline } = colors;
  const list = items.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px">${items.map((item) => writeItem(item, colors)).join("")}</table>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light dark">
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:${cream}">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(intro)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${cream}">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${ink}" style="max-width:520px;border-radius:14px;overflow:hidden;background:${ink}">
<tr><td align="center" bgcolor="${moss}" style="border-radius:14px 14px 0 0;font-size:44px;font-weight:700;color:${sheet};${FONT}">
<img src="${SITE_URL}/mail.jpg" width="520" alt="${BRAND}" style="display:block;width:100%;height:auto;border:0;border-radius:14px 14px 0 0">
</td></tr>
<tr><td style="padding:28px 28px 30px;color:${sheet};${FONT}">
<h1 style="margin:0 0 10px;font-size:25px;line-height:31px;font-weight:700;color:${sheet}">${escapeHtml(title)}</h1>
<p style="margin:0 0 24px;font-size:16px;line-height:24px;color:${hairline}">${escapeHtml(intro)}</p>
${list}<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center" bgcolor="${eye}" style="border-radius:9px">
<a href="${escapeHtml(button.url)}" style="display:block;padding:15px 20px;font-size:16px;line-height:20px;font-weight:700;color:${ink};text-decoration:none;${FONT}">${escapeHtml(button.label)}</a>
</td></tr>
</table>
<p style="margin:22px 0 0;font-size:13px;line-height:20px;color:${hairline}">${escapeHtml(note)}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
