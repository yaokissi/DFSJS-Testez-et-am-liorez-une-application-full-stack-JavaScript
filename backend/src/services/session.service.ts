import { sessionRepository, SessionRepository } from '../repositories/session.repository';
import { userRepository, UserRepository } from '../repositories/user.repository';
import { teacherRepository, TeacherRepository } from '../repositories/teacher.repository';
import { CustomError } from '../errors/custom-error';

export interface CreateSessionDto {
  name?: string;
  date?: string;
  description?: string;
  teacherId?: string | number;
}

export interface UpdateSessionDto {
  name?: string;
  date?: string;
  description?: string;
  teacherId?: string | number;
}

// Le Service Session : gère toute la logique métier des sessions et participations.
export class SessionService {
  constructor(
    private sessionRepo: SessionRepository = sessionRepository,
    private userRepo: UserRepository = userRepository,
    private teacherRepo: TeacherRepository = teacherRepository
  ) {}

  private async verifyAdmin(userId?: number) {
    if (!userId) {
      throw new CustomError('Admin access required', 403);
    }
    const user = await this.userRepo.findById(userId);
    if (!user || !user.admin) {
      throw new CustomError('Admin access required', 403);
    }
  }

  async getAllSessions() {
    const sessions = await this.sessionRepo.findAll();
    return sessions.map((session) => ({
      id: session.id,
      name: session.name,
      date: session.date,
      description: session.description,
      teacher: {
        id: session.teacher.id,
        firstName: session.teacher.firstName,
        lastName: session.teacher.lastName,
      },
      users: session.participants.map((p) => p.user.id),
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    }));
  }

  async getSessionById(idString: string) {
    if (!idString) {
      throw new CustomError('Session ID is required', 400);
    }

    const sessionId = parseInt(idString, 10);
    if (isNaN(sessionId)) {
      throw new CustomError('Invalid session ID', 400);
    }

    const session = await this.sessionRepo.findById(sessionId);
    if (!session) {
      throw new CustomError('Session not found', 404);
    }

    return {
      id: session.id,
      name: session.name,
      date: session.date,
      description: session.description,
      teacher: {
        id: session.teacher.id,
        firstName: session.teacher.firstName,
        lastName: session.teacher.lastName,
      },
      users: session.participants.map((p) => p.user.id),
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    };
  }

  async createSession(data: CreateSessionDto, requestingUserId?: number) {
    await this.verifyAdmin(requestingUserId);

    const { name, date, description, teacherId } = data;

    if (!name) throw new CustomError('Name is required', 400);
    if (!date) throw new CustomError('Date is required', 400);
    if (!description) throw new CustomError('Description is required', 400);
    if (!teacherId) throw new CustomError('Teacher ID is required', 400);

    const parsedTeacherId = typeof teacherId === 'string' ? parseInt(teacherId, 10) : teacherId;
    if (isNaN(parsedTeacherId)) {
      throw new CustomError('Invalid teacher ID', 400);
    }

    const teacher = await this.teacherRepo.findById(parsedTeacherId);
    if (!teacher) {
      throw new CustomError('Teacher not found', 404);
    }

    const session = await this.sessionRepo.create({
      name,
      date: new Date(date),
      description,
      teacherId: parsedTeacherId,
    });

    return {
      id: session.id,
      name: session.name,
      date: session.date,
      description: session.description,
      teacher: {
        id: session.teacher.id,
        firstName: session.teacher.firstName,
        lastName: session.teacher.lastName,
      },
      users: [],
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    };
  }

  async updateSession(idString: string, data: UpdateSessionDto, requestingUserId?: number) {
    if (!idString) throw new CustomError('Session ID is required', 400);

    const sessionId = parseInt(idString, 10);
    if (isNaN(sessionId)) throw new CustomError('Invalid session ID', 400);

    await this.verifyAdmin(requestingUserId);

    const existingSession = await this.sessionRepo.findById(sessionId);
    if (!existingSession) {
      throw new CustomError('Session not found', 404);
    }

    const updateData: { name?: string; date?: Date; description?: string; teacherId?: number } = {};
    if (data.name) updateData.name = data.name;
    if (data.date) updateData.date = new Date(data.date);
    if (data.description) updateData.description = data.description;
    if (data.teacherId) {
      const parsedTeacherId = typeof data.teacherId === 'string' ? parseInt(data.teacherId, 10) : data.teacherId;
      if (isNaN(parsedTeacherId)) {
        throw new CustomError('Invalid teacher ID', 400);
      }
      const teacher = await this.teacherRepo.findById(parsedTeacherId);
      if (!teacher) {
        throw new CustomError('Teacher not found', 404);
      }
      updateData.teacherId = parsedTeacherId;
    }

    const session = await this.sessionRepo.update(sessionId, updateData);

    return {
      id: session.id,
      name: session.name,
      date: session.date,
      description: session.description,
      teacher: {
        id: session.teacher.id,
        firstName: session.teacher.firstName,
        lastName: session.teacher.lastName,
      },
      users: session.participants.map((p) => p.user.id),
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    };
  }

  async deleteSession(idString: string, requestingUserId?: number) {
    if (!idString) throw new CustomError('Session ID is required', 400);

    const sessionId = parseInt(idString, 10);
    if (isNaN(sessionId)) throw new CustomError('Invalid session ID', 400);

    await this.verifyAdmin(requestingUserId);

    const existingSession = await this.sessionRepo.findById(sessionId);
    if (!existingSession) {
      throw new CustomError('Session not found', 404);
    }

    await this.sessionRepo.delete(sessionId);
    return { message: 'Session deleted successfully' };
  }

  async participate(idString: string, userIdString: string) {
    if (!idString) throw new CustomError('Session ID is required', 400);
    if (!userIdString) throw new CustomError('User ID is required', 400);

    const sessionId = parseInt(idString, 10);
    const participantUserId = parseInt(userIdString, 10);

    if (isNaN(sessionId)) throw new CustomError('Invalid session ID', 400);
    if (isNaN(participantUserId)) throw new CustomError('Invalid user ID', 400);

    const session = await this.sessionRepo.findById(sessionId);
    if (!session) {
      throw new CustomError('Session not found', 404);
    }

    const user = await this.userRepo.findById(participantUserId);
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    const existingParticipation = await this.sessionRepo.findParticipation(sessionId, participantUserId);
    if (existingParticipation) {
      throw new CustomError('User already participating in this session', 400);
    }

    await this.sessionRepo.addParticipant(sessionId, participantUserId);
    return { message: 'Successfully joined the session' };
  }

  async unparticipate(idString: string, userIdString: string) {
    if (!idString) throw new CustomError('Session ID is required', 400);
    if (!userIdString) throw new CustomError('User ID is required', 400);

    const sessionId = parseInt(idString, 10);
    const participantUserId = parseInt(userIdString, 10);

    if (isNaN(sessionId)) throw new CustomError('Invalid session ID', 400);
    if (isNaN(participantUserId)) throw new CustomError('Invalid user ID', 400);

    const participation = await this.sessionRepo.findParticipation(sessionId, participantUserId);
    if (!participation) {
      throw new CustomError('Participation not found', 404);
    }

    await this.sessionRepo.removeParticipant(sessionId, participantUserId);
    return { message: 'Successfully left the session' };
  }
}

export const sessionService = new SessionService();
