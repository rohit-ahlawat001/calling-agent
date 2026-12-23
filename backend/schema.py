from pydantic import BaseModel, Field

class voiceAgent(BaseModel):
    question: str = Field(min_length=1, max_length=1000, description="The question to ask the voice agent.")