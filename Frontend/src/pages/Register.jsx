import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { registerUser } from "../api/api"

export default function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: "",
    fullName: "",
    email: "",
    password: "",
    coverImage: null,
  })

  const handleChange = (e) => {
    const { name, value, files } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }))
  }

  // simple but effective email validation
  const isValidEmail = (email) => {
    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // 🔴 image validation
    if (!form.coverImage) {
      alert("Please upload a profile image.")
      return
    }

    // 🔴 email validation
    if (!isValidEmail(form.email)) {
      alert("Please enter a valid email address.")
      return
    }

    try {
      const formData = new FormData()

      formData.append("userName", form.username)
      formData.append("fullName", form.fullName)
      formData.append("email", form.email)
      formData.append("password", form.password)
      formData.append("coverImage", form.coverImage)

      const res = await registerUser(formData)

      if (res?.data?.success) {
        navigate("/profile")
      }
    } catch (error) {
      alert(
        error?.response?.data?.message || "Registration failed"
      )
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-md w-full max-w-md space-y-4"
      >
        <h2 className="text-2xl font-bold text-center">
          Register
        </h2>

        <input
          name="username"
          placeholder="Username"
          className="input"
          value={form.username}
          onChange={handleChange}
          required
        />

        <input
          name="fullName"
          placeholder="Full Name"
          className="input"
          value={form.fullName}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          className="input"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          className="input"
          value={form.password}
          onChange={handleChange}
          required
        />

        <input
          name="coverImage"
          type="file"
          accept="image/*"
          className="w-full"
          onChange={handleChange}
        />

        <button className="w-full bg-black text-white py-2 rounded">
          Register
        </button>

        <footer className="text-center text-sm">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-600 hover:underline"
          >
            Login
          </Link>
        </footer>
      </form>
    </div>
  )
}
