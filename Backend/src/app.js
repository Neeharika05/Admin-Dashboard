import express from "express";
import cors from "cors"
import cookieParser from "cookie-parser";


const app = express()

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, true) // allow all origins
    },
    credentials: true,
  })
)

app.use(express.json({
    limit: "16kb"
}))
app.use(express.urlencoded({
    extended: true,
    limit: "16kb"
}))
app.use(express.static("public"))
app.use(cookieParser())


// routes import 
import userRouter from "./routes/user.routes.js"

// routes declaration 
app.use("/api/v1/users",userRouter)

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500

  res.status(statusCode).json({
    success: false,
    message: err.message || "Something went wrong",
  })
})



export {app}