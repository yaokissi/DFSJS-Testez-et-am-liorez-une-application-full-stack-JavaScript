import * as bcrypt from 'bcrypt';
import { userRepository, UserRepository } from '../repositories/user.repository';
import { generateToken } from '../utils/jwt.util';
import { CustomError } from '../errors/custom-error';

export interface LoginDto {
  email?: string;
  password?: string;
}

export interface RegisterDto {
  email?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
}

// contient toute la logique métier de login et register.
export class AuthService {
  constructor(private userRepo: UserRepository = userRepository) {}

  async login(credentials: LoginDto) {
    const { email, password } = credentials;

    if (!email) {
      throw new CustomError('Email is required', 400);
    }
    if (!password) {
      throw new CustomError('Password is required', 400);
    }
    if (typeof email !== 'string') {
      throw new CustomError('Email must be a string', 400);
    }
    if (typeof password !== 'string') {
      throw new CustomError('Password must be a string', 400);
    }

    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      throw new CustomError('Invalid credentials', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new CustomError('Invalid credentials', 401);
    }

    const token = generateToken(user.id);

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      admin: user.admin,
      token,
    };
  }

  async register(data: RegisterDto) {
    const { email, password, firstName, lastName } = data;

    if (!email) {
      throw new CustomError('Email is required', 400);
    }
    if (!password) {
      throw new CustomError('Password is required', 400);
    }
    if (!firstName) {
      throw new CustomError('First name is required', 400);
    }
    if (!lastName) {
      throw new CustomError('Last name is required', 400);
    }
    if (password.length < 8) {
      throw new CustomError('Password must be at least 8 characters', 400);
    }

    const existingUser = await this.userRepo.findByEmail(email);
    if (existingUser) {
      throw new CustomError('Email already exists', 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userRepo.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      admin: false,
    });

    const token = generateToken(user.id);

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      admin: user.admin,
      token,
    };
  }
}

export const authService = new AuthService();
