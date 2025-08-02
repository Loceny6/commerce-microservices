import { nats } from "@/infrastructure/nats/nats";
import { NATS_SUBJECTS } from "../types/events";

export class CorePubSub {
    
    subscribeToEvents(): void {
        for (const subject in NATS_SUBJECTS) {
            nats.subscribe(subject, (event: Event) => {

            });
        }
        console.log("[CorePubSub] Registered subscribers for core events");
    }
}