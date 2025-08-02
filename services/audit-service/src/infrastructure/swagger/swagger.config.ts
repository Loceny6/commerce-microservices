import swaggerJsdoc from 'swagger-jsdoc'
export const swaggerOptions: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Audit Service API',
            description: 'API pour la gestion du panier client',
            version: '1.0.0',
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
                url: 'http://localhost:5001/api/v1',
                description: "Serveur local de Audit Service",
            },
        ],
    },
    apis: ['./docs/swagger/**/*.yml'],
}

export const swaggerSpec = swaggerJsdoc(swaggerOptions)
