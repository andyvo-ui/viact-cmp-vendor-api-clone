---
name: rabbitmq-task-handling
description: Use when implementing or changing RabbitMQ task consumers, retries, DLX, or dead-letter queues. Covers ack/nack, retry with delay, DLX+TTL topology, parking-lot DLQ, and logging. Apply when working on message handlers, retry logic, or debugging delivery and redelivery.
---

# RabbitMQ Task Queue Best Practices

## When to use this skill

- Adding or modifying RabbitMQ consumers, retry behavior, DLX, or DLQ.
- Debugging delivery, redelivery, or "message never retried" issues.
- Designing or documenting task-queue flows (receive, ack, nack, retry, DLQ).

## Core practices

### 1. Ack/nack

- Always ack or nack every message; never leave unacked.
- Use `requeue: false` when using DLX so failed messages go to the retry path (DLX → delay queue), not back to the same queue immediately.

### 2. Retry with delay

- Use DLX → delay queue (`x-message-ttl`) → DLX back to main exchange so messages are delayed before redelivery.
- Ensure the delay queue has `x-dead-letter-exchange` and `x-dead-letter-routing-key` pointing back to the main exchange and a routing key that delivers to the main queue.

### 3. Retry count

- Use RabbitMQ `x-death` header (count per queue) or a custom header to track attempts.
- Cap retries (e.g. max 3); after max, send to a parking-lot DLQ and ack the original message so it is not redelivered.

### 4. Main queue binding for redelivery

- If the main queue is bound only by pattern (e.g. NestJS RMQ pattern bindings), add an explicit binding with routing key = queue name so messages coming back from the delay queue are routable to the main queue. Otherwise redelivered messages can be dropped as unroutable.

### 5. Idempotency

- Design handlers to be idempotent; retries can deliver the same message more than once.

### 6. Logging

- Log queue name, pattern, retry count, and error on failure.
- Log when scheduling a retry and when sending to DLQ (e.g. "retry limit reached, moving to parking lot").

### 7. Pull/cron vs insert

- For cron-driven pull tasks, ack on failure and rely on the next cron run; avoid retry/DLX for those if the next run is soon.

### 8. Quorum queues optional

- `x-queue-type: quorum` is optional. Use quorum when you need replication and stronger delivery guarantees; classic queues are fine for the same ack/nack/DLX/retry topology.

## Quick reference

| Action | Use |
|--------|-----|
| Success | `channel.ack(msg)` |
| Failure, retry | `channel.nack(msg, false, false)` with main queue DLX → delay queue |
| Failure, no retry / exhausted | Publish to DLQ exchange, then `channel.ack(msg)` |

## Additional resources

- For AMQP/DLX/TTL and NestJS RMQ details, see [reference.md](reference.md).
