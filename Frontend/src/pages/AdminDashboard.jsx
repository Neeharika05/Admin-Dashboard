import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  getAllUsers,
  deleteUser,
  updateUserByAdmin,
  logoutUser
} from "../api/api"

export default function AdminDashboard() {
  const navigate = useNavigate()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  const [editingUserId, setEditingUserId] = useState(null)
  const [editData, setEditData] = useState({})

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await getAllUsers()
        setUsers(res.data.data)
      } catch (error) {
        alert(error.message || "Unauthorized")
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  /* ======================
     HEADER ACTIONS
  ====================== */

  const handleLogout = async () => {
    try {
      await logoutUser()
      navigate("/login")
    } catch {
      alert("Logout failed")
    }
  }

  /* ======================
     EDIT USER
  ====================== */

  const startEdit = (user) => {
    setEditingUserId(user._id)
    setEditData({
      fullName: user.fullName,
      userName: user.userName,
      email: user.email,
      role: user.role
    })
  }

  const cancelEdit = () => {
    setEditingUserId(null)
    setEditData({})
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setEditData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = async (userId) => {
    try {
      const res = await updateUserByAdmin(userId, editData)

      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId ? res.data.data : u
        )
      )

      cancelEdit()
      alert("User updated successfully.")
    } catch (error) {
      const backendMessage = error?.response?.data?.message

      if (backendMessage === "Username already in use") {
        alert("That username is already taken. Please choose another one.")
        return
      }

      if (backendMessage === "Email already in use") {
        alert("That email is already registered. Please use a different email.")
        return
      }

      if (backendMessage === "You cannot change your own role") {
        alert("You cannot change your own admin role.")
        return
      }

      if (backendMessage === "Invalid role value") {
        alert("Invalid role selected.")
        return
      }

      alert(backendMessage || "Failed to update user.")
    }
  }

  /* ======================
     DELETE USER
  ====================== */

  const handleDeleteUser = async (userId, userName) => {
    const confirmDelete = window.confirm(
      `This will permanently delete "${userName}". Continue?`
    )

    if (!confirmDelete) return

    try {
      await deleteUser(userId)
      setUsers((prev) =>
        prev.filter((u) => u._id !== userId)
      )
      alert("User deleted successfully.")
    } catch (error) {
      alert(error.message || "Delete failed")
    }
  }

  if (loading) {
    return <p className="text-center mt-10">Loading...</p>
  }

  return (
    <div className="p-6">

      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>

        <div className="flex gap-4">
          <button
            onClick={() => navigate("/profile")}
            className="border px-4 py-1 rounded hover:bg-gray-100"
          >
            Profile
          </button>

          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <table className="w-full border">
        <thead className="bg-gray-200">
          <tr>
            <th className="p-2">Image</th>
            <th className="p-2">Username</th>
            <th className="p-2">Full Name</th>
            <th className="p-2">Email</th>
            <th className="p-2">Role</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => {
            const isEditing = editingUserId === user._id

            return (
              <tr key={user._id} className="border-t text-center">
                <td className="p-2">
                  {user.coverImage && (
                    <img
                      src={user.coverImage}
                      className="w-10 h-10 rounded-full mx-auto"
                    />
                  )}
                </td>

                <td className="p-2">
                  {isEditing ? (
                    <input
                      name="userName"
                      value={editData.userName}
                      onChange={handleChange}
                      className="border px-2 py-1"
                    />
                  ) : (
                    user.userName
                  )}
                </td>

                <td className="p-2">
                  {isEditing ? (
                    <input
                      name="fullName"
                      value={editData.fullName}
                      onChange={handleChange}
                      className="border px-2 py-1"
                    />
                  ) : (
                    user.fullName
                  )}
                </td>

                <td className="p-2">
                  {isEditing ? (
                    <input
                      name="email"
                      value={editData.email}
                      onChange={handleChange}
                      className="border px-2 py-1"
                    />
                  ) : (
                    user.email
                  )}
                </td>

                <td className="p-2">
                  {isEditing ? (
                    <select
                      name="role"
                      value={editData.role}
                      onChange={handleChange}
                      className="border px-2 py-1"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    user.role
                  )}
                </td>

                <td className="p-2 space-x-2">
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => handleSave(user._id)}
                        className="bg-green-600 text-white px-3 py-1 rounded"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="border px-3 py-1 rounded"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEdit(user)}
                        className="bg-blue-600 text-white px-3 py-1 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          handleDeleteUser(user._id, user.userName)
                        }
                        className="bg-red-600 text-white px-3 py-1 rounded"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
