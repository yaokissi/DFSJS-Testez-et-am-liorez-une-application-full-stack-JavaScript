import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { sessionService } from '../services/session.service';
import { asyncHandler } from '../utils/async-handler';

// Le Contrôleur Session : délégué à sessionService et entouré par asyncHandler.
export class SessionController {
  getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
    const sessions = await sessionService.getAllSessions();
    return res.status(200).json(sessions);
  });

  getById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const session = await sessionService.getSessionById(id);
    return res.status(200).json(session);
  });

  create = asyncHandler(async (req: AuthRequest, res: Response) => {
    const session = await sessionService.createSession(req.body, req.userId);
    return res.status(201).json(session);
  });

  update = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const session = await sessionService.updateSession(id, req.body, req.userId);
    return res.status(200).json(session);
  });

  delete = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const result = await sessionService.deleteSession(id, req.userId);
    return res.status(200).json(result);
  });

  participate = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id, userId } = req.params as { id: string; userId: string };
    const result = await sessionService.participate(id, userId);
    return res.status(200).json(result);
  });

  unparticipate = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id, userId } = req.params as { id: string; userId: string };
    const result = await sessionService.unparticipate(id, userId);
    return res.status(200).json(result);
  });
}
