export function makeHeaders(serviceName: string): Record<string, string> {
    const token = process.env[`${serviceName.toUpperCase()}_SERVICE_TOKEN`];
    const apikey = process.env.KONG_API_KEY;

    if (!token) {
        throw new Error(`Missing token for service: ${serviceName}`);
    }

    return {
        'Content-Type': 'application/json',
        apikey: apikey ?? '',
        Authorization: `Bearer ${token}`,
    };
}