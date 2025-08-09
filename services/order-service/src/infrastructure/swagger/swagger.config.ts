import swaggerJsdoc from 'swagger-jsdoc'
export const swaggerOptions: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Cart Service API',
            description: 'API pour la gestion du panier client',
            version: '1.0.0',
        },
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                },
                ApiKeyAuth: {
                    type: 'apiKey',
                    in: 'header',
                    name: 'apikey'
                }
            },
            security: [{ bearerAuth: [] }, { ApiKeyAuth: [] }],
            servers: [
                {
                    url: 'http://localhost:5002/api/v1',
                    description: "Serveur local de Cart Service",
                },
            ],
        },
    },
    apis: ['./docs/swagger/**/*.yml'],
}


export const swaggerSpec = swaggerJsdoc(swaggerOptions)
