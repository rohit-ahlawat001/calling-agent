import re
from pathlib import Path


def load_knowledge_base() -> str:
    file_path = Path(__file__).parent / "company_services.txt"

    with open(file_path, "r", encoding="utf-8") as file:
        content = file.read().strip()

    if not content:
        raise ValueError("The knowledge base file is empty.")

    return content


def get_keywords(text):
    words = re.findall(r"\b[a-zA-Z0-9]+\b", text.lower())

    stop_words = {
        "what", "is", "the", "do", "you",
        "we", "a", "an", "and", "of",
        "for", "how", "can", "your", "are",
        "to", "in", "our", "does"
    }

    return {
        word for word in words
        if word not in stop_words
    }


def retrieve_answer(user_question):
    content = load_knowledge_base()
    lines = content.splitlines()

    stored_question = None
    question_answer_pairs = []

    # Read Q&A pairs from the TXT file
    for line in lines:
        line = line.strip()

        if line.startswith("Q:"):
            stored_question = line[2:].strip()

        elif line.startswith("A:") and stored_question is not None:
            answer = line[2:].strip()

            question_answer_pairs.append(
                (stored_question, answer)
            )

            stored_question = None

    # Extract meaningful keywords from the user question
    user_keywords = get_keywords(user_question)

    if not user_keywords:
        return "Sorry, I don't have enough information to answer that question."

    best_answer = None
    highest_score = 0
    has_tie = False

    # Compare the user question with stored questions
    for stored_question, answer in question_answer_pairs:
        stored_keywords = get_keywords(stored_question)

        score = len(user_keywords & stored_keywords)

        if score > highest_score:
            highest_score = score
            best_answer = answer
            has_tie = False

        elif score == highest_score and score > 0:
            if answer != best_answer:
                has_tie = True

    # Require at least two meaningful matching keywords
    if highest_score < 2 or has_tie:
        return "Sorry, I don't have enough information to answer that question."

    return best_answer