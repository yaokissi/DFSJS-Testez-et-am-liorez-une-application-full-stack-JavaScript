import { Request, Response, NextFunction } from 'express';
import { CustomError } from '../errors/custom-error';

// Le middleware d'erreur global d'Express.
// Il possède obligatoirement 4 paramètres : (err, req, res, next).
export const errorMiddleware = (
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): Response => {
  // Si c'est une erreur que nous avons personnalisée avec CustomError
  if (err instanceof CustomError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  // Sinon, c'est une erreur inattendue (ex: problème de connexion BDD)
  console.error('Erreur non gérée :', err);
  return res.status(500).json({ message: 'Internal server error' });
};
