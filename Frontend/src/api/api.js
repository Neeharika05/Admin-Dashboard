import axios from "axios"

const API = axios.create({
  baseURL: "http://localhost:8000/api/v1/users",
  withCredentials: true,
})

/* AUTH */
export const registerUser = (formData) =>
  API.post("/register", formData)

export const loginUser = (data) =>
  API.post("/login", data)

export const logoutUser = () =>
  API.post("/logout")

export const refreshToken = () =>
  API.post("/refresh-token")

/* USER */
export const getCurrentUser = () =>
  API.post("/current-user")

export const changePassword = (data) =>
  API.post("/change-password", data)

export const updateUser = (data) =>
  API.patch("/update-user", data)

export const getAllUsers = () =>
  API.get("/all-users")

export const deleteUser = (userId) =>
  API.delete(`/admin/users/${userId}`)

export const updateUserByAdmin = (userId, data) =>
  API.put(`/update-role/${userId}`, data)

export default API
