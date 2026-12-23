import { useState, type FormEvent } from "react";

type Message = {
  sender: "you" | "sona";
  text: string;
};

type ChatResponse = {
  answer: string;
};

const ChatScreen = () => {
  const [messages, setMessages] = useState<Message[]>([
    { sender: "sona", text: "Hi, I'm Sona. How can I help you today?" },
  ]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();

    if (!text || loading) return;

    setQuestion("");
    setError("");
    setMessages((oldMessages) => [...oldMessages, { sender: "you", text }]);
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });

      if (!response.ok) {
        throw new Error("Chat request failed.");
      }

      const data: ChatResponse = await response.json();
      setMessages((oldMessages) => [
        ...oldMessages,
        { sender: "sona", text: data.answer },
      ]);
    } catch {
      setError("Could not reach the chat server. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto flex h-[calc(100vh-2rem)] max-w-4xl flex-col rounded-xl border bg-white">
      <header className="border-b p-4">
        <h1 className="text-lg font-semibold">Chat with Sona</h1>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.sender === "you" ? "justify-end" : "justify-start"}`}
          >
            <p
              className={`max-w-[80%] rounded-xl px-4 py-3 ${
                message.sender === "you"
                  ? "bg-indigo-600 text-white"
                  : "border bg-white"
              }`}
            >
              {message.text}
            </p>
          </div>
        ))}
        {loading && <p className="text-sm text-gray-500">Sona is typing...</p>}
      </div>

      <form onSubmit={sendMessage} className="flex gap-2 border-t p-4">
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={1000}
          placeholder="Type your message..."
          className="min-w-0 flex-1 rounded-lg border px-3 py-2"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>

      {error && <p className="px-4 pb-3 text-sm text-red-600">{error}</p>}
    </section>
  );
};

export default ChatScreen;
