export function describeAuthError(
  code: string | undefined,
  status: number,
): string {
  if (status === 429) return "Too many tries. Wait a minute and try again.";
  if (status >= 500) {
    return "Jinx isn't answering right now. Wait a minute and try again.";
  }
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "That email and password don't match.";
    case "INVALID_PASSWORD":
      return "That isn't your current password.";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "You already have an account with this email. Sign in instead.";
    case "PASSWORD_TOO_SHORT":
    case "PASSWORD_TOO_WEAK":
      return "The password still needs the parts that aren't ticked.";
    case "PASSWORD_COMPROMISED":
      return "That password has turned up in a leak. Pick a different one.";
    case "PASSWORD_HAS_EMAIL":
      return "Don't put your email name in the password.";
    case "INVALID_TOKEN":
      return "That link has run out. Ask for a new one.";
    case "PASSWORD_NEEDED":
      return "Type your password first.";
    case "SESSION_EXPIRED":
      return "Sign out and in again first, so we know it's you.";
    case "NAME_NOT_ALLOWED":
      return "Use a name of 1 to 40 letters.";
    case "INVALID_EMAIL":
      return "That email doesn't look right.";
    default:
      return "That didn't work. Please try again.";
  }
}
