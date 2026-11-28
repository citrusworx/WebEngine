export type AuthUser = {
  id: string;
  email: string;
  display_name: string;
  created_at: string;
};

/** What another person may see about an account. No email. */
export type PublicUser = {
  id: string;
  display_name: string;
  created_at: string;
};

export type Registration = {
  email: string;
  display_name: string;
  password: string;
  invite_code?: string;
};

export type Login = {
  email: string;
  password: string;
};

export class UserInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserInputError";
  }
}

const EMAIL_MAX = 254;
const NAME_MAX = 80;
const PASSWORD_MIN = 10;
const PASSWORD_MAX = 200;
const INVITE_MAX = 200;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function payloadRecord(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new UserInputError("Request body must be an object");
  }
  return body as Record<string, unknown>;
}

export function normalizeEmail(value: unknown): string {
  if (typeof value !== "string") {
    throw new UserInputError("email is required");
  }
  const email = value.trim().toLowerCase();
  if (!email) {
    throw new UserInputError("email is required");
  }
  if (email.length > EMAIL_MAX || !EMAIL_RE.test(email)) {
    throw new UserInputError("email must be a valid address");
  }
  return email;
}

export function displayName(value: unknown): string {
  if (typeof value !== "string") {
    throw new UserInputError("display_name is required");
  }
  const name = value.trim();
  if (!name) {
    throw new UserInputError("display_name is required");
  }
  if (name.length > NAME_MAX) {
    throw new UserInputError(`display_name must be ${NAME_MAX} characters or fewer`);
  }
  return name;
}

export function password(value: unknown): string {
  if (typeof value !== "string") {
    throw new UserInputError("password is required");
  }
  if (value.length < PASSWORD_MIN) {
    throw new UserInputError(`password must be at least ${PASSWORD_MIN} characters`);
  }
  if (value.length > PASSWORD_MAX) {
    throw new UserInputError(`password must be ${PASSWORD_MAX} characters or fewer`);
  }
  return value;
}

export function parseRegistration(body: unknown): Registration {
  const payload = payloadRecord(body);
  return {
    email: normalizeEmail(payload.email),
    display_name: displayName(payload.display_name),
    password: password(payload.password),
    invite_code: inviteCode(payload.invite_code),
  };
}

function inviteCode(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== "string") {
    throw new UserInputError("invite_code must be a string");
  }
  const text = value.trim();
  if (!text) {
    return undefined;
  }
  if (text.length > INVITE_MAX) {
    throw new UserInputError(`invite_code must be ${INVITE_MAX} characters or fewer`);
  }
  return text;
}

export function parseLogin(body: unknown): Login {
  const payload = payloadRecord(body);
  return {
    email: normalizeEmail(payload.email),
    password: typeof payload.password === "string" ? payload.password : "",
  };
}

export function userTimestamp(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  return new Date(0).toISOString();
}

export function authUserFromRow(row: Record<string, unknown>): AuthUser {
  return {
    id: String(row.id ?? ""),
    email: String(row.email ?? ""),
    display_name: String(row.display_name ?? ""),
    created_at: userTimestamp(row.created_at),
  };
}

export function publicUserFromRow(row: Record<string, unknown>): PublicUser {
  return {
    id: String(row.id ?? ""),
    display_name: String(row.display_name ?? ""),
    created_at: userTimestamp(row.created_at),
  };
}
