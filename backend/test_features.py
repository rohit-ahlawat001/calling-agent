from features import speak, listen

speak("Hello! Please ask your question.")

question = listen()

if question:
    print("Recognized text:", question)
    speak("I heard you say: " + question)
else:
    speak("Sorry, I could not understand your question.")