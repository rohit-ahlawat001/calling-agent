import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import loginImage from "../assets/login-subject.png";

const Login = () => {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const isAuth = localStorage.getItem("isAuthenticated");
    console.log("isAuth:", isAuth);

    if (isAuth === "true") {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);
  async function loginFun(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, firstName, lastName }),
      });

      if (response.ok) {
        localStorage.setItem("isAuthenticated", "true");
        localStorage.setItem("setFirstName", firstName);
        localStorage.setItem("setLastName", lastName);
        navigate("/dashboard");
      } else {
        const data = await response.json();
        setError(data.detail || "Invalid email or password");
      }
    } catch (err) {
      setError("Failed to connect to the backend server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-between bg-gray-100 loginWrapper">
      <div className="loginWrapper--left">
        <div className="top-content">
          <h1 className="mb-6 text-left text-3xl font-bold text-gray-90">
            Hello, I am <span className="mainName">Sona</span> <br></br>Your
            Personal Calling Agent
          </h1>
        </div>
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg columns-xl">
          <h1 className="mb-6 text-left text-2xl font-bold text-gray-900 max-w-xs">
            Login
          </h1>
          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={loginFun} className="space-y-4">
            <div className="form-names mb-4">
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First Name"
                required
                className="mb-4 w-full rounded-md border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last Name"
                required
                className="w-full rounded-md border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail"
              required
              className="w-full rounded-md border border-gray-300 p-3 outline-none focus:border-blue-500"
            />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              className="w-full rounded-md border border-gray-300 p-3 outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-md bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:bg-blue-300"
              style={{ background: "#920cfe" }}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
      <div className="columns-lg loginWrapper-right p-0">
        <img src={loginImage} alt="loginImage" />
      </div>
    </div>
  );
};

export default Login;
