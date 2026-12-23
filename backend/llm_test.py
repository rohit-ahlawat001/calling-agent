from llm import generate_response

question = input("Enter Your Question: ")

answer = generate_response(question)

print("Question:", question)
print("Answer:", answer)