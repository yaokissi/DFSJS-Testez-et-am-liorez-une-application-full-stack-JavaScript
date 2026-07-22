import { Request, Response, NextFunction } from 'express';

export type AsyncControllerFn = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<unknown>;

// helper qui entoure nos fonctions de contrôleurs asynchrones.
// Si une erreur survient dans la fonction, il fait automatiquement .catch(next)
// pour la transmettre au middleware d'erreur global d'Express.
export const asyncHandler = (fn: AsyncControllerFn) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
};
