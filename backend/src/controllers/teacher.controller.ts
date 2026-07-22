import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { teacherService } from '../services/teacher.service';
import { asyncHandler } from '../utils/async-handler';

// Le Contrôleur Enseignant : délégué à teacherService et entouré par asyncHandler.
export class TeacherController {
  getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
    const teachers = await teacherService.getAllTeachers();
    return res.status(200).json(teachers);
  });

  getById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const teacher = await teacherService.getTeacherById(id);
    return res.status(200).json(teacher);
  });
}
