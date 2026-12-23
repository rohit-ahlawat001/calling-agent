
import pyttsx3
import speech_recognition as sr
import sounddevice as sd
# import numpy as np


def speak(text):
    engine = pyttsx3.init()
    engine.setProperty('rate', 129)
    voices = engine.getProperty('voices')
    if len(voices) > 1:
        engine.setProperty('voice', voices[1].id)
    engine.say(text)
    engine.runAndWait()
    engine.stop()


def listen(recording_seconds=3):
    recognizer = sr.Recognizer()
    sample_rate = 16000

    try:
        print(f"Speak now (recording for {recording_seconds} seconds)...")

        recording = sd.rec(
            int(recording_seconds * sample_rate),
            samplerate=sample_rate,
            channels=1,
            dtype="int16"
        )

        sd.wait()

        # Convert audio into bytes for SpeechRecognition
        audio_bytes = recording.tobytes()

        audio = sr.AudioData(
            audio_bytes,
            sample_rate,
            2
        )

        question = recognizer.recognize_google(
            audio,
            language="en-US"
        )

        print("You said:", question)
        return question.lower()

    except sr.UnknownValueError:
        print("I could not understand the audio. Please try again.")

    except sr.RequestError:
        print("Speech recognition service is unavailable. Check your internet.")

    except sd.PortAudioError as error:
        print("Microphone recording failed:", error)

    except Exception as error:
        print("Unexpected error:", error)

    return ""
