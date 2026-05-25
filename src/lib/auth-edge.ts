import * as jose from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'change-this-secret-key-123456789'
);

export interface UserSession {
  userId: string;
  email: string;
  role: string;
  name: string;
}

export async function verifyEdgeToken(token: string): Promise<UserSession | null> {
  try {
    const { payload } = await jose.jwtVerify(token, JWT_SECRET);
    return payload as unknown as UserSession;
  } catch (error) {
    return null;
  }
}
