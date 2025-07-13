import swaggerJsdoc from 'swagger-jsdoc'
export const swaggerOptions: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Sale Service API',
            description: 'API pour la gestion des ventes',
            version: '1.0.0',
        },
        servers: [
            {
                url: 'http://localhost:5005/api/v1',
                description: 'Serveur local de développement',
            },
        ],
    },
    apis: ['./docs/swagger/**/*.yml'],
}

export const swaggerSpec = swaggerJsdoc(swaggerOptions)
