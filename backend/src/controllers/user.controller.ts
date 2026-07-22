import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { userService } from '../services/user.service';
import { asyncHandler } from '../utils/async-handler';

// Le Contrôleur Utilisateur : délégué à userService et entouré par asyncHandler.
export class UserController {
  getById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const user = await userService.getUserById(id);
    return res.status(200).json(user);
  });

  delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const result = await userService.deleteUser(id, req.userId);
    return res.status(200).json(result);
  });

  promoteSelfToAdmin = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await userService.promoteSelfToAdmin(req.userId);
    return res.status(200).json(result);
  });
}
