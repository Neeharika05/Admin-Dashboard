import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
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
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { isAdmin } from "../middlewares/isAdmin.middleware.js";

const router = Router();

router.post(
    "/register",
    upload.fields([
        { name: "coverImage", maxCount: 1 }
    ]),
    registerUser
);
router.route("/login").post(loginUser)

// secured routes 
router.route("/logout").post(verifyJWT, logoutUser)

router.route("/refresh-token").post(refreshAccessToken)
router.route("/change-password").post(verifyJWT,changeCurrentPassword)
router.route("/current-user").post(verifyJWT,getCurretUser)
router.patch(
  "/update-user",
  verifyJWT,
  upload.single("coverImage"),
  updateUserDetails
)
router.route("/coverImage").patch(verifyJWT, upload.single("coverImage"), updateUserCoverImage)

router.route("/all-users").get(verifyJWT, isAdmin, getAllUsers)
router.route("/update-role/:userId").put(verifyJWT, isAdmin, updateUserByAdmin)
router.delete(
  "/admin/users/:userId",
  verifyJWT,
  isAdmin,
  deleteUser
)



export default router;
