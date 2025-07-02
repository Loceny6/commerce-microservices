import { Request, Response, NextFunction } from 'express'

export  function corsMiddleware(req: Request, res: Response, next: NextFunction) {
    const origin = req.headers.origin

    if (origin) {
        console.log(`[CORS BLOCKED] Requête refusée depuis l'origine : ${origin}`)
         res.status(403).json({
            message: 'Accès interdit : cette origine est bloquée par la politique CORS.',
        })
    }

    // Pas d'en-tête Origin → requête serveur à serveur ou outil local (curl/Postman)
    next()
}
