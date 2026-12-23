from fastapi import FastAPI, HTTPException, status
from pydantic import Field, BaseModel
from schema import voiceAgent
from knowledge import retrieve_answer
from llm import generate_response
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# @app.get("/working_query")
# async def read_root():
#     return {"Hello": "World"}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/chat")
def chat(request: voiceAgent):
    answer = retrieve_answer(request.question)
    if answer == "Sorry, I could not find an answer to your question.":
        answer = generate_response(request.question)
    return {
        "question": request.question,
        "answer": answer
    }
# VALID_EMAIL = "rohit.admtechnologies@gmail.com"
VALID_EMAIL = "rohitahlawt160@gmail.com"
VALID_PASSWORD = "123456"
VALID_FIRST_NAME = "Rohit"
VALID_LAST_NAME = "Kumar"

class userLogin(BaseModel):
    email: str
    password:  str = Field( ..., min_length=6,)
    firstName: str
    lastName: str

@app.post("/login")
def login(request: userLogin):
    if request.email == VALID_EMAIL and request.password == VALID_PASSWORD and request.firstName == VALID_FIRST_NAME and request.lastName == VALID_LAST_NAME:
            return {"message": "Login successful", "email": request.email}
    
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid Details"
    )