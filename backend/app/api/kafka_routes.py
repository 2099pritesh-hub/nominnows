from fastapi import APIRouter
from app.core.kafka_producer import send_kafka_message

router = APIRouter()

@router.post("/send-kafka")
def publish_message():
    send_kafka_message("test-topic", "Message from FastAPI Kafka producer!")
    return {"status": "Kafka message sent"}
