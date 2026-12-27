export const PASSWORD_RULES = [
  {
    text: "10+ characters",
    isMet: (value: string) => value.length >= 10,
  },
  { text: "A capital letter", isMet: (value: string) => /\p{Lu}/u.test(value) },
  { text: "A small letter", isMet: (value: string) => /\p{Ll}/u.test(value) },
  { text: "A number", isMet: (value: string) => /\d/.test(value) },
  {
    text: "A symbol like @ or #",
    isMet: (value: string) => /[^\p{L}\d\s]/u.test(value),
  },
];

export function isStrongPassword(value: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.isMet(value));
}

export function hasEmailInside(password: string, email: string): boolean {
  const name = email.split("@")[0]?.toLowerCase() ?? "";
  return name.length >= 4 && password.toLowerCase().includes(name);
}
