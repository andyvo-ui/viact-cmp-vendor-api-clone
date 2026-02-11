# RabbitMQ Task Handling – Reference

## DLX (Dead Letter Exchange)

- When a message is nack'd or rejected with `requeue: false`, or when it expires (TTL) or is dropped (queue length), RabbitMQ can republish it to another exchange: the **dead-letter exchange** (DLX).
- The main queue declares `x-dead-letter-exchange` and optionally `x-dead-letter-routing-key`. Rejected messages are published to that exchange with the given routing key (or the original routing key if not set).
- Use a dedicated DLX for retries (e.g. `exchange.retry`) and a separate one for the final parking lot (e.g. `exchange.dlq`).

## TTL (Time to Live)

- **Queue TTL (`x-message-ttl`):** Messages in the queue expire after that many ms and can be dead-lettered (if the queue has DLX set). Used for delay queues: message enters delay queue → waits TTL → is republished to main exchange.
- **Per-message TTL:** Can be set on publish; messages may be dropped or dead-lettered when they expire. Queue TTL is simpler for a fixed delay.

## Quorum vs classic queues

- **Classic queues:** Default. No replication; single node. Same ack/nack/DLX/retry semantics.
- **Quorum queues (`x-queue-type: quorum`):** Replicated; better durability and delivery guarantees. Optional; use when you need replication. Same DLX/retry topology applies.

## NestJS RMQ bindings

- NestJS microservice (server-rmq) creates the main queue and binds it to the exchange with **one routing key per registered pattern** (from `@MessagePattern`). It does not bind the queue name as a routing key.
- When the delay queue republishes to the main exchange with routing key = queue name, the message must match a binding. Add an explicit binding: main queue bound to main exchange with routing key = queue name so redelivered messages are delivered to the main queue.

## Parking lot (DLQ)

- After max retries, publish the message to a dedicated DLQ exchange (and queue) so it is stored for inspection, replay, or discard. Then ack the original message so RabbitMQ does not redeliver it. Do not nack again or the message would loop.
