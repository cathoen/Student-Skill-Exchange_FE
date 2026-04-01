import { useState } from "react";
import { useNavigate } from "react-router-dom";
import homebg from "../assets/bghome.webp";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Email is required");
      return;
    }

    if (!password) {
      setError("Password is required");
      return;
    }

    if (!validateEmail(email)) {
      setError("Invalid email format");
      return;
    }

    setLoading(true);

    try {
      const baseUrl = import.meta.env.VITE_BASE_URL;
      const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Invalid email or password");
      }

      const data = await response.json();

      if (data.id) localStorage.setItem("userId", data.id);
      if (data.token) localStorage.setItem("token", data.token);

      // redirect to home page
      navigate("/home");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-screen grid h-screen place-items-center bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url(${homebg})`, }}>
      <div className="absolute inset-0 bg-black opacity-50"></div>

      <div className="relative mx-auto w-[325px] md:w-[500px] px-12 py-16 shadow rounded-2xl bg-white bg-opacity-50">
        <h1 className="text-2xl md:text-4xl font-bold mb-2 text-center text-cyan-800">Login</h1>

        <form onSubmit={handleSubmit}>
          <span className="font-bold text-xs md:text-sm pl-1 text-cyan-700">Email</span>
          <input
            type="text"
            name="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className={`w-full rounded-md border p-2 mb-2 text-xs md:text-sm text-cyan-600 placeholder:text-slate-400 ${
              error.includes("Email") ? "border-red-500" : "border-gray-300"
            }`}
          />

          <span className="font-bold text-xs md:text-sm pl-1 text-cyan-700">Password</span>
          <input
            type="password"
            name="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className={`w-full rounded-md border p-2 mb-2 text-xs md:text-sm text-cyan-600 placeholder:text-slate-400 ${
              error.includes("Password") ? "border-red-500" : "border-gray-300"
            }`}
          />

          {error && (
            <p className="text-red-600 text-sm mb-2 text-center">{error}</p>
          )}

          <button
            type="submit"
            className="block w-1/2 text-white bg-[#50808E] text-sm md:text-base mx-auto mt-4 rounded-md p-2 font-medium"
            disabled={loading}
          >
            {loading ? "Loading..." : "Login"}
          </button>
        </form>
        <p className="text-xs md:text-sm text-center mt-4">Don't have an account? <a href="/register" className="text-cyan-800 font-semibold">Register</a></p>
      </div>
    </div>
  );
}

export default Login;
