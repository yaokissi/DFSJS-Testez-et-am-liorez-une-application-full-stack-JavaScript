import { Teacher } from '@prisma/client';
import { prisma } from '../config/prisma';

// Repository Enseignant : requêtes sur la table Teacher
export class TeacherRepository {
  async findAll(): Promise<Teacher[]> {
    return prisma.teacher.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findById(id: number): Promise<Teacher | null> {
    return prisma.teacher.findUnique({
      where: { id },
    });
  }
}

export const teacherRepository = new TeacherRepository();
