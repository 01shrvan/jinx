const ONE_YEAR = 60 * 60 * 24 * 365;

export function remember(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}
