import dotenv from 'dotenv'

dotenv.config()

import {Request, Response, NextFunction} from 'express'
import {errorResponse} from "../utils/api-response.utils.ts";

const VALID_TOKEN = process.env.API_TOKEN

export default function authenticateToken(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers['authorization']
    const token = authHeader?.split(' ')[1]

    if (!token || token !== VALID_TOKEN) {
        return res.status(401).json(errorResponse(req.originalUrl, "Vous devez avoir un token valide pour exécuté cette requête",
            401, "Non autorisé : Token invalide ou manquant."))
    }

    next()
}
