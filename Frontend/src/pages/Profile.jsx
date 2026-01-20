import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getCurrentUser, updateUser, logoutUser } from "../api/api"

export default function Profile() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)

  const [formData, setFormData] = useState({
    userName: "",
    fullName: "",
  })

  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)

  const fileInputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await getCurrentUser()
        const userData = res.data.data

        setUser(userData)
        setFormData({
          userName: userData.userName || "",
          fullName: userData.fullName || "",
        })
        setPreview(userData.coverImage || null)
      } catch {
        navigate("/login")
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleUpdate = async () => {
    try {
      const payload = new FormData()
      payload.append("fullName", formData.fullName)
      payload.append("userName", formData.userName)

      if (imageFile) {
        payload.append("coverImage", imageFile)
      }

      const res = await updateUser(payload)
      setUser(res.data.data)

      setIsEditing(false)
      setImageFile(null)
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to update profile")
    }
  }

  const handleLogout = async () => {
    try {
      await logoutUser()
      setUser(null)
      navigate("/login")
    } catch {
      alert("Logout failed")
    }
  }

  if (loading) return <p className="text-center mt-10">Loading...</p>
  if (!user) return <p className="text-center mt-10">Unauthorized</p>

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-md space-y-5 relative">

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="absolute top-4 right-4 text-sm text-red-600 hover:underline"
        >
          Logout
        </button>

        {/* Profile Image Preview */}
        {preview && (
          <img
            src={preview}
            alt="Profile"
            className="w-32 h-32 rounded-full object-cover mx-auto border"
          />
        )}

        {!isEditing ? (
          <>
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-semibold">{user.fullName}</h2>
              <p className="text-gray-600">@{user.userName}</p>
              <p className="text-gray-500 text-sm">{user.email}</p>

              <p className="text-sm font-semibold mt-2">
                Role:{" "}
                <span
                  className={
                    user.role === "admin"
                      ? "text-red-600"
                      : "text-green-600"
                  }
                >
                  {user.role.toUpperCase()}
                </span>
              </p>
            </div>

            <button
              onClick={() => setIsEditing(true)}
              className="w-full border border-black py-2 rounded hover:bg-gray-100"
            >
              Edit Profile ✏️
            </button>

            {user.role === "admin" && (
              <button
                onClick={() => navigate("/admin-dashboard")}
                className="w-full bg-black text-white py-2 rounded hover:bg-gray-800"
              >
                Go to Dashboard
              </button>
            )}
          </>
        ) : (
          <>
            <div className="space-y-3">
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Full Name"
                className="w-full border px-3 py-2 rounded"
              />

              <input
                type="text"
                name="userName"
                value={formData.userName}
                onChange={handleChange}
                placeholder="Username"
                className="w-full border px-3 py-2 rounded"
              />

              {/* Hidden file input */}
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageChange}
                className="hidden"
              />

              {/* Change Image Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="w-full border py-2 rounded hover:bg-gray-100"
              >
                Change Cover Image 🖼️
              </button>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleUpdate}
                className="flex-1 bg-black text-white py-2 rounded hover:bg-gray-800"
              >
                Save
              </button>

              <button
                onClick={() => {
                  setIsEditing(false)
                  setImageFile(null)
                  setPreview(user.coverImage || null)
                }}
                className="flex-1 border py-2 rounded hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
