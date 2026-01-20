import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiRespose.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js"
import jwt from "jsonwebtoken";



const generateAccessAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })
        return { accessToken, refreshToken }
    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating access and refresh token")
    }
}

const registerUser = asyncHandler(async (req, res) => {
    // get user deatils from frontend
    // validation - not empty
    // check if user already exists: userName, email
    // check for images, check for avatar
    // upload them on cloudinary, avatar
    // create user object - create entry in db
    // remove password and refresh token field from response 
    // check for user creation
    // return response


    const { userName, fullName, email, password } = req.body || {};

    // console.log("fullName: ", userName)

    // console.log("REQ BODY:", req.body);
    // console.log("REQ FILES:", req.files);
    // console.log("HEADERS:", req.headers["content-type"]);



    if ([fullName, userName, email, password].some(
        (field) => typeof field !== "string" || field.trim() === ""
    )) {
        throw new ApiError(400, "all fields are required")
    }


    const existedUser = await User.findOne({
        $or: [{ userName }, { email }]
    })
    // console.log("validation getting from existedUser", existedUser)

    if (existedUser) {
        throw new ApiError(409, "User with this email or userName is already exist")
    }

    // const avatarLocalPath = req.files?.avatar[0]?.path;
    const coverImageLocalPath = req.files?.coverImage[0]?.path;

    // console.log("avatar localpath from multer", avatarLocalPath)

    if (!coverImageLocalPath) {
        throw new ApiError(400, "Cover Image Local Path is missing")
    }

    // const avatar = await uploadOnCloudinary(avatarLocalPath)
    // console.log("url from cloudinary", avatar)
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!coverImage) {
        throw new ApiError(402, "Cover Image file is required")
    }

    const user = await User.create({
        fullName,
        coverImage: coverImage?.url || "",
        email,
        password,
        userName: userName.toLowerCase()
    })
    // console.log("user created from mongoDB", user)

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id)
    const options = {
        httpOnly: true,
        secure: true
    }

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    // console.log("createdUser after removing password and refreshToken", createdUser)

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user")
    }

    return res.status(201)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(200, createdUser, "user registerd successfully")
        )

})

const loginUser = asyncHandler(async (req, res) => {
    // req body -> data
    // userName or email
    // find the user
    //check the password
    //access and refresh token
    //send cookie

    const { userName, email, password } = req.body
    // console.log("login req body", req.body)
    if (!userName && !email) {
        throw new ApiError(400, "userName or email is required")
    }

    const user = await User.findOne({
        $or: [{ userName }, { email }]
    })

    if (!user) {
        throw new ApiError(404, "User does not exist")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if (!isPasswordValid) {
        throw new ApiError(401, "password is incorrect")
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id)

    const loggedUser = await User.findById(user._id).select("-password -refreshToken")

    const options = {
        httpOnly: true,
        secure: true
    }
    // console.log("loggedUser", loggedUser)
    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedUser, accessToken, refreshToken
                },
                "User logged in successfully"
            )
        )
})

const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: undefined
            }
        },
        {
            new: true
        }

    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, {}, "User logged Out"))
})

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookie.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized request")
    }

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)

        const user = await User.findById(decodedToken?._id)

        if (!user) {
            throw new ApiError(401, "Invalid refresh Tokem ")
        }

        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh token is used or expired")
        }
        const options = {
            httpOnly: true,
            secure: true
        }

        const { accessToken, newrefreshToken } = generateAccessAndRefreshToken(user._id)

        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", newrefreshTokenrefreshToken, options)
            .json(
                new ApiResponse(
                    200,
                    { accessToken, refreshToken: newrefreshToken },
                    "Access token refreshed"
                )
            )
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid refresh Token")
    }
})

const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body
    const user = await User.findById(req.user?._id)
    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

    if (!isPasswordCorrect) {
        throw new ApiError(400, "Invalid Old Password")
    }

    user.password = newPassword
    await user.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(
            new ApiResponse(200, {}, "Password Changed successfully")
        )
})

const getCurretUser = asyncHandler(async (req, res) => {
    // console.log("req.user in getCurrentUser", req.user)
    return res
        .status(200)
        .json(
            new ApiResponse(200, req.user, "Current user fetched successfully ")
        )
})

const updateUserDetails = asyncHandler(async (req, res) => {
    const { userName, fullName } = req.body

    if (!fullName || !userName) {
        throw new ApiError(400, "Full name and username are required")
    }

    const user = await User.findById(req.user?._id)
    if (!user) {
        throw new ApiError(404, "User not found")
    }

    // If new image is uploaded
    if (req.file?.path) {
        const uploadedImage = await uploadOnCloudinary(req.file.path)

        if (!uploadedImage?.url) {
            throw new ApiError(400, "Error while uploading cover image")
        }

        user.coverImage = uploadedImage.url
    }
    // else → keep existing coverImage (DO NOTHING)

    user.fullName = fullName
    user.userName = userName

    await user.save({ validateBeforeSave: false })

    const updatedUser = await User.findById(user._id).select("-password")

    return res.status(200).json(
        new ApiResponse(
            200,
            updatedUser,
            "Account details updated successfully"
        )
    )
})



const updateUserCoverImage = asyncHandler(async (req, res) => {
    const coverImageLocalPath = req.file?.path

    if (!coverImageLocalPath) {
        throw new ApiError(400, "coverImage file is missing")
    }

    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!coverImage.url) {
        throw new ApiError(400, "Error while uploading coverImage on cloudinary")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                coverImage: coverImage.url
            }
        },
        { new: true }
    ).select("-password")

    return res
        .status(200)
        .json(new ApiResponse(200, user, "coverImage Updated successfully"))
})

const getAllUsers = asyncHandler(async (req, res) => {

    const users = await User.find().select(
        "userName fullName email coverImage role"
    )

    if (!users || users.length === 0) {
        return res.status(200).json(
            new ApiResponse(
                200,
                [],
                "No Users Found"
            )
        )
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            users,
            "All users fetched successfully"
        )
    )
})

const updateUserByAdmin = asyncHandler(async (req, res) => {
    const { userId } = req.params
    const { fullName, userName, email, role } = req.body || {}

    if (!userId) {
        throw new ApiError(400, "User ID is required")
    }

    const user = await User.findById(userId)
    if (!user) {
        throw new ApiError(404, "User not found")
    }

    // ❌ Prevent admin from changing own role
    if (
        role &&
        req.user._id.toString() === userId &&
        role !== user.role
    ) {
        throw new ApiError(400, "You cannot change your own role")
    }

    // Validate role
    if (role && !["admin", "user"].includes(role)) {
        throw new ApiError(400, "Invalid role value")
    }

    // Check unique username
    if (userName && userName !== user.userName) {
        const exists = await User.findOne({ userName })
        if (exists) {
            throw new ApiError(400, "Username already in use")
        }
        user.userName = userName
    }

    // Check unique email
    if (email && email !== user.email) {
        const exists = await User.findOne({ email })
        if (exists) {
            throw new ApiError(400, "Email already in use")
        }
        user.email = email
    }

    if (fullName) {
        user.fullName = fullName
    }

    if (role) {
        user.role = role
    }

    await user.save({ validateBeforeSave: false })

    const updatedUser = await User.findById(userId).select(
        "userName fullName email coverImage role"
    )

    return res.status(200).json(
        new ApiResponse(
            200,
            updatedUser,
            "User updated successfully"
        )
    )
})


const deleteUser = asyncHandler(async (req, res) => {
    const { userId } = req.params

    if (!userId) {
        throw new ApiError(400, "User ID is required")
    }

    if (req.user._id.toString() === userId) {
        throw new ApiError(400, "Admin cannot delete own account")
    }

    const user = await User.findById(userId)

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    // 🔥 Invalidate tokens
    user.refreshToken = undefined
    await user.save({ validateBeforeSave: false })

    await User.findByIdAndDelete(userId)

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "User deleted and sessions revoked"
        )
    )
})


export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    changeCurrentPassword,
    getCurretUser,
    updateUserDetails,
    updateUserCoverImage,
    getAllUsers,
    updateUserByAdmin,
    deleteUser
}