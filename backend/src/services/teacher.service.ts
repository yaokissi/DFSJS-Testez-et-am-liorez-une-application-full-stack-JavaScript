import { teacherRepository, TeacherRepository } from '../repositories/teacher.repository';
import { CustomError } from '../errors/custom-error';

// Le Service Enseignant : gère la logique de consultation des enseignants.
export class TeacherService {
  constructor(private teacherRepo: TeacherRepository = teacherRepository) {}

  async getAllTeachers() {
    const teachers = await this.teacherRepo.findAll();
    return teachers.map((teacher) => ({
      id: teacher.id,
      firstName: teacher.firstName,
      lastName: teacher.lastName,
      createdAt: teacher.createdAt,
      updatedAt: teacher.updatedAt,
    }));
  }

  async getTeacherById(idString: string) {
    if (!idString) {
      throw new CustomError('Teacher ID is required', 400);
    }

    const teacherId = parseInt(idString, 10);
    if (isNaN(teacherId)) {
      throw new CustomError('Invalid teacher ID', 400);
    }

    const teacher = await this.teacherRepo.findById(teacherId);
    if (!teacher) {
      throw new CustomError('Teacher not found', 404);
    }

    return {
      id: teacher.id,
      firstName: teacher.firstName,
      lastName: teacher.lastName,
      createdAt: teacher.createdAt,
      updatedAt: teacher.updatedAt,
    };
  }
}

export const teacherService = new TeacherService();
