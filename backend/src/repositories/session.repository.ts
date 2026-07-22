import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

// Repository Session : requêtes sur les tables Session et SessionParticipant
export class SessionRepository {
  async findAll() {
    return prisma.session.findMany({
      include: {
        teacher: true,
        participants: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async findById(id: number) {
    return prisma.session.findUnique({
      where: { id },
      include: {
        teacher: true,
        participants: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async create(data: { name: string; date: Date; description: string; teacherId: number }) {
    return prisma.session.create({
      data: {
        name: data.name,
        date: data.date,
        description: data.description,
        teacherId: data.teacherId,
      },
      include: {
        teacher: true,
      },
    });
  }

  async update(id: number, data: Prisma.SessionUpdateInput) {
    return prisma.session.update({
      where: { id },
      data,
      include: {
        teacher: true,
        participants: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async delete(id: number) {
    return prisma.session.delete({
      where: { id },
    });
  }

  async findParticipation(sessionId: number, userId: number) {
    return prisma.sessionParticipation.findUnique({
      where: {
        sessionId_userId: {
          sessionId,
          userId,
        },
      },
    });
  }

  async addParticipant(sessionId: number, userId: number) {
    return prisma.sessionParticipation.create({
      data: {
        sessionId,
        userId,
      },
    });
  }

  async removeParticipant(sessionId: number, userId: number) {
    return prisma.sessionParticipation.delete({
      where: {
        sessionId_userId: {
          sessionId,
          userId,
        },
      },
    });
  }
}

export const sessionRepository = new SessionRepository();
