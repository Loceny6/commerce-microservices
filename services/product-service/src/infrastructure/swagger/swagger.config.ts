import swaggerJsdoc from 'swagger-jsdoc'
export const swaggerOptions: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API pour le product service',
            version: '1.0.0',
            description: 'API pour la gestion des produits',
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        },
        security: [{ bearerAuth: [] }],
        servers: [
            {
                url: 'http://localhost:5004/api/v1',
                description: 'Serveur local de développement pour le product service',
            },
        ],
    },
    apis: ['./docs/swagger/**/*.yml'],
}

export const swaggerSpec = swaggerJsdoc(swaggerOptions)
