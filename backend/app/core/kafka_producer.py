import os
from confluent_kafka import Producer

USE_KAFKA = os.getenv("USE_KAFKA", "false").lower() == "true"
KAFKA_BOOTSTRAP_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")

producer = None

if USE_KAFKA:
    try:
        print("🟢 Initializing Kafka producer...")
        producer = Producer({"bootstrap.servers": KAFKA_BOOTSTRAP_SERVERS})
        print(f"✅ Kafka producer ready at {KAFKA_BOOTSTRAP_SERVERS}")
    except Exception as e:
        print(f"❌ Failed to initialize Kafka producer: {e}")
        producer = None


def send_kafka_message(topic: str, message: str):
    """
    Send a message to a Kafka topic if Kafka is enabled and producer is available.
    """
    if not USE_KAFKA or not producer:
        print("⚠️ Kafka not enabled or producer unavailable. Skipping message.")
        return

    try:
        print(f"📤 Sending message to Kafka topic: {topic}")
        producer.produce(topic, message.encode("utf-8"))
        producer.flush()
        print(f"✅ Kafka message sent to '{topic}': {message}")
    except Exception as e:
        print(f"❌ Kafka send failed: {e}")
