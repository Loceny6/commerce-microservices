import swaggerJsdoc from 'swagger-jsdoc'
export const swaggerOptions: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API Multi-Magasins',
            version: '1.0.0',
            description: 'Documentation Swagger de l’API REST pour la gestion multi-magasins.',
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
                url: 'http://localhost:5000',
                description: 'Serveur local de développement',
            },
        ],
    },
    apis: ['./docs/swagger/**/*.yaml'],
}

export const swaggerSpec = swaggerJsdoc(swaggerOptions)
