import { useNavigate } from "react-router-dom"
import { useState } from "react"
import { loginUser, getCurrentUser } from "../api/api"

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      // 1️⃣ Login (sets cookies)
      const response = await loginUser({ email, password })

      if (response?.data?.success) {
        // 2️⃣ Get logged-in user
        const userRes = await getCurrentUser()
        const user = userRes?.data?.data

        // 3️⃣ Role-based redirect
        if (user.role === "admin") {
          navigate("/admin-dashboard")
        } else {
          navigate("/profile")
        }
      }
    } catch (error) {
      alert(
        error?.response?.data?.message || "Invalid email or password"
      )
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-md w-full max-w-md space-y-4"
      >
        <h2 className="text-2xl font-bold text-center">Login</h2>

        <input
          type="email"
          placeholder="Email"
          className="input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button className="w-full bg-black text-white py-2 rounded">
          Login
        </button>

        <p className="text-center text-sm text-gray-600 pt-2">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/")}
            className="text-black font-semibold cursor-pointer hover:underline"
          >
            Register
          </span>
        </p>
      </form>
    </div>
  )
}
