from knowledge import retrieve_answer


question = input("Enter your question: ")

# for question in questions:
answer = retrieve_answer(question)

print("Question:", question)
print("Answer:", answer)