import { RateLimiterMemory } from "rate-limiter-flexible";

const limiter = new RateLimiterMemory({
  points: 20,  // events
  duration: 60 // per minute per IP
});

export async function enforce(ip: string) {
  await limiter.consume(ip || "global");
}
