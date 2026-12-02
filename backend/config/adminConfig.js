const DEFAULT_ADMIN_USERNAME = "SukhailAhamed";
const DEFAULT_ADMIN_PASSWORD_HASH =
  "$2b$10$zcMdJUNuSnOjEbDiryDB8.gcE5QxedX1lx.V0pjo0ywHNWHqugkt.";

export function getAdminConfig() {
  return {
    username: (process.env.ADMIN_USERNAME || DEFAULT_ADMIN_USERNAME).trim(),
    passwordHash: (
      process.env.ADMIN_PASSWORD_HASH || DEFAULT_ADMIN_PASSWORD_HASH
    ).trim(),
  };
}
