// Une classe d'erreur simple qui hérite de l'objet Error standard de JavaScript.
// Elle nous permet d'associer un message et un code statut HTTP (ex: 400, 401, 404, 500).
export class CustomError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}
