const { UserAuthController } = require("../http/controllers/auth.controller");
const expressAsyncHandler = require("express-async-handler");

const { uploadFile } = require("../utils/multer");
const { verifyAccessToken } = require("../http/middlewares/guard/authenticate.guard");
const { authorize } = require("../http/middlewares/guard/permission.guard");
const { ROLES } = require("../utils/constants");
const router = require("express").Router();

router.post("/signup", expressAsyncHandler(UserAuthController.signup));
router.post("/signin", expressAsyncHandler(UserAuthController.signin));
router.get(
  "/refresh-token",
  expressAsyncHandler(UserAuthController.refreshToken)
);
router.patch(
  "/update",
  verifyAccessToken,
  expressAsyncHandler(UserAuthController.updateProfile)
);
router.post(
  "/upload-avatar",
  verifyAccessToken,
  uploadFile.single("avatar"),
  expressAsyncHandler(UserAuthController.updateAvatar)
);
router.get(
  "/profile",
  verifyAccessToken,
  expressAsyncHandler(UserAuthController.getUserProfile)
);
router.get(
  "/list",
  verifyAccessToken,
  authorize(ROLES.ADMIN),
  expressAsyncHandler(UserAuthController.getAllUsers)
);
router.post("/logout", expressAsyncHandler(UserAuthController.logout));

module.exports = {
  userAuthRoutes: router,
};
