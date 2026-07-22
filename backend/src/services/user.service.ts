import { userRepository, UserRepository } from '../repositories/user.repository';
import { CustomError } from '../errors/custom-error';

// Le Service Utilisateur : contient la logique métier du profil et des comptes.
export class UserService {
  constructor(private userRepo: UserRepository = userRepository) {}

  async getUserById(idString: string) {
    if (!idString) {
      throw new CustomError('User ID is required', 400);
    }

    const userId = parseInt(idString, 10);
    if (isNaN(userId)) {
      throw new CustomError('Invalid user ID', 400);
    }

    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      admin: user.admin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async deleteUser(idString: string, requestingUserId?: number) {
    if (!idString) {
      throw new CustomError('User ID is required', 400);
    }

    const userId = parseInt(idString, 10);
    if (isNaN(userId)) {
      throw new CustomError('Invalid user ID', 400);
    }

    if (requestingUserId !== userId) {
      throw new CustomError('You can only delete your own account', 403);
    }

    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    await this.userRepo.delete(userId);
    return { message: 'User deleted successfully' };
  }

  async promoteSelfToAdmin(requestingUserId?: number) {
    const isDev = (process.env.NODE_ENV || 'development') === 'development';
    if (!isDev) {
      throw new CustomError('Admin self-promotion is only available in development', 403);
    }

    if (!requestingUserId) {
      throw new CustomError('Unauthorized', 401);
    }

    const user = await this.userRepo.findById(requestingUserId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    if (user.admin) {
      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        admin: user.admin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };
    }

    const updatedUser = await this.userRepo.update(user.id, { admin: true });

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      admin: updatedUser.admin,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    };
  }
}

export const userService = new UserService();
