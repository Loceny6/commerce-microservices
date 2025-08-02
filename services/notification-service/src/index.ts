import app from "@/app";
async function bootstrap() {
    try {
        const port = process.env.PORT ?? 5011;
        app.listen(port, () => {
            console.log(`Notification Service running on port ${port}`)
        });
    }catch(err) {
        console.error("Échec du démarrage :", err)
        process.exit(1)
    }
}
bootstrap();