import { PrismaClient } from '@prisma/client';

//  instance unique de PrismaClient réutilisable dans toute l'application.
export const prisma = new PrismaClient();
