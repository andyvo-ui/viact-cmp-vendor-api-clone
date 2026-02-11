# RabbitMQ Task Queue

This document summarizes how task messages are received, acknowledged, retried, and dead-lettered in this project.

## Overview

- **Main queue:** `cmp_insert_queue` (name from `RABBITMQ_QUEUE`, default `cmp_insert_queue`).
- **Main exchange:** `viact.cmp` (topic). Producers publish by **pattern** (routing key); consumers subscribe via `@MessagePattern`.
- **Insert workers** use DLX + TTL for retries (up to N attempts with a delay); **pull workers** do not retry (ack on failure; cron re-emits later).

## Topology

```mermaid
flowchart LR
  subgraph publish [Publish]
    Producer[Producer]
  end
  subgraph main [Main flow]
    MainEx[viact.cmp topic]
    MainQ[cmp_insert_queue]
    Consumer[Consumer]
  end
  subgraph retry [Retry flow]
    RetryEx[viact.cmp.retry direct]
    DelayQ[cmp_insert_queue.delay TTL]
  end
  subgraph dlq [Parking lot]
    DLQEx[viact.cmp.dlq direct]
    ParkingQ[cmp_insert_queue.dlq]
  end

  Producer -->|pattern| MainEx
  MainEx -->|pattern + queue name| MainQ
  MainQ --> Consumer
  Consumer -->|nack requeue false| RetryEx
  RetryEx --> DelayQ
  DelayQ -->|after TTL DLX| MainEx
  Consumer -->|retries exhausted publish| DLQEx
  DLQEx --> ParkingQ
```

- **Main queue** has `x-dead-letter-exchange` = retry exchange and `x-dead-letter-routing-key` = queue name.
- **Delay queue** has `x-message-ttl` and `x-dead-letter-exchange` back to main exchange so expired messages return to the main queue.
- **Parking-lot queue** is bound to the DLQ exchange; exhausted messages are published there by the consumer.

## Flow: Receive → Ack / Nack → Retry → DLQ

| Step | What happens |
|------|----------------|
| **Receive** | NestJS RMQ consumes from the main queue. Handlers receive `RmqContext` (channel, message, pattern). |
| **Ack** | On success, the handler (or `executeWithRetry`) calls `channel.ack(originalMsg)`. |
| **Nack (retry)** | On failure, if `canRetry` (x-death count < max): `channel.nack(originalMsg, false, false)`. The message goes to the main queue’s DLX (retry exchange) → delay queue. |
| **Delay** | The delay queue has `x-message-ttl` and `x-dead-letter-exchange` back to the main exchange with routing key = queue name. After TTL, the message is republished to the main exchange and redelivered to the main queue. |
| **Retry count** | Taken from RabbitMQ `x-death` header (count per queue name) in `rabbitmq-retry.util.ts`. |
| **Parking lot (DLQ)** | When retry count ≥ max, the handler publishes the message to the DLQ exchange (preserving headers/body), then `channel.ack(originalMsg)` so it is not redelivered. |

## Config (env)

Configuration is in [src/config/rabbitmq.config.ts](../config/rabbitmq.config.ts). Relevant env vars (with defaults):

- `RABBITMQ_QUEUE` – main queue name (default `cmp_insert_queue`)
- `RABBITMQ_EXCHANGE` – main exchange (default `viact.cmp`)
- `RABBITMQ_MAX_RETRY_COUNT` – max retries before DLQ (default `3`)
- `RABBITMQ_RETRY_DELAY_MS` – TTL on delay queue in ms (default `5000`)
- Suffixes for retry/DLQ exchange and queue names are also overridable via env.

**Quorum queues:** Using `x-queue-type: quorum` on the main queue is optional. Classic queues work with the same DLX/retry flow. Use quorum when you need replication and stronger delivery guarantees; omit for simpler setups.

## Who uses retry vs no retry

| Worker type | Retry | Behavior |
|-------------|--------|----------|
| **Insert workers** | Yes | Business logic wrapped in `executeWithRetry`. On failure: nack → DLX → delay → redelivery; after max retries → publish to DLQ and ack. |
| **Pull workers** | No | On failure: log and `channel.ack(originalMsg)`. Cron (or scheduler) will emit a new task soon. |

## Key files

| File | Role |
|------|------|
| [src/config/rabbitmq.config.ts](../config/rabbitmq.config.ts) | Queue/exchange names, retry config, `getRabbitMqOptions` / `getRabbitMqMicroserviceConfig` / `getRabbitMqClientConfig` |
| [src/common/messaging/rabbitmq-broker.ts](rabbitmq-broker.ts) | Topology init (main exchange/queue + binding for retry redelivery, retry exchange, delay queue, DLQ exchange/queue); producer `publish()` |
| [src/common/messaging/rabbitmq-consumer-retry.handler.ts](rabbitmq-consumer-retry.handler.ts) | `executeWithRetry`: ack on success; on failure either nack (retry) or publish to DLQ + ack |
| [src/common/messaging/rabbitmq-retry.util.ts](rabbitmq-retry.util.ts) | `getRetryCount` (from x-death), `canRetry`, `publishToParkingLotQueue` |
