export function makeHeaders(serviceName: string): Record<string, string> {
    const token = process.env[`${serviceName.toUpperCase()}_SERVICE_TOKEN`];
    const apikey = process.env.KONG_API_KEY;

    if (!token || !apikey) {
        throw new Error(`Missing token or API key for service: ${serviceName}`);
    }

    return {
        'Content-Type': 'application/json',
        apikey: apikey ?? '',
        Authorization: `Bearer ${token}`,
    };
}