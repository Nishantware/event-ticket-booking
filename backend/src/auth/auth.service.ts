import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../http/errors.js';
import type { User, UserRepository } from '../users/user.repository.js';

const HASH_ROUNDS = 10;
const TOKEN_LIFETIME = '8h';

export type PublicUser = Pick<User, 'id' | 'name' | 'email' | 'role'>;

export interface Session {
  token: string;
  user: PublicUser;
}

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwtSecret: string,
  ) {}

  async register(name: string, email: string, password: string): Promise<Session> {
    const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
    // Checked after hashing so no await separates the check from the insert.
    if (this.users.findByEmail(email)) throw new AppError(409, 'That email is already registered');
    return this.startSession(this.users.create({ name, email, passwordHash, role: 'user' }));
  }

  async login(email: string, password: string): Promise<Session> {
    const user = this.users.findByEmail(email);
    const valid = user && (await bcrypt.compare(password, user.passwordHash));
    // One message for both cases so accounts cannot be enumerated.
    if (!user || !valid) throw new AppError(401, 'Invalid email or password');
    return this.startSession(user);
  }

  /** Resolves a bearer token to a user, reading the role from the database. */
  authenticate(token: string): User {
    try {
      const payload = jwt.verify(token, this.jwtSecret, { algorithms: ['HS256'] });
      const user = this.users.findById(Number((payload as jwt.JwtPayload).sub));
      if (user) return user;
    } catch {
      // Falls through to the single 401 below.
    }
    throw new AppError(401, 'Your session is invalid or has expired. Please log in again');
  }

  private startSession({ id, name, email, role }: User): Session {
    const token = jwt.sign({}, this.jwtSecret, { subject: String(id), expiresIn: TOKEN_LIFETIME });
    return { token, user: { id, name, email, role } };
  }
}
