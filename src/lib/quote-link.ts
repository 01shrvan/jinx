export function linkToQuote(url: string, quote: string): string {
  const text = encodeURIComponent(quote).replace(/-/g, "%2D");
  return `${url.split("#")[0]}#:~:text=${text}`;
}
