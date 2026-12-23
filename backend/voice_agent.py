
import requests
from features import listen, speak


API_URL = "http://127.0.0.1:8000/chat"


def run_voice_agent():
    speak("Im Sona Calling from ADM Technologies")
    while True:
    # Step 1: Listen to the user's question
        question = listen(recording_seconds=3)
        if question.lower() == "quit":
            speak("Goodbye Have a Great Day!")
            break;
        if not question:
            speak("Im waiting for your Response")
            # return

        print("Question:", question)

        try:
            # Step 2: Send the question to FastAPI
            response = requests.post(
                API_URL,
                json={"question": question},
                timeout=30
            )

            response.raise_for_status()
            data = response.json()

            # Step 3: Get the answer from the API
            answer = data.get("answer", "Sorry, no answer was returned.")

            print("Answer:", answer)

            # Step 4: Speak the answer
            speak(answer)

        except requests.exceptions.ConnectionError:
            print("Could not connect to FastAPI. Is the server running?")
            speak("Sorry, the server is not available right now.")

        except requests.exceptions.RequestException as error:
            print("API error:", error)
            speak("Sorry, something went wrong while getting the answer.")
      

if __name__ == "__main__":
    run_voice_agent()
