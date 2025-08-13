const expressAsyncHandler = require("express-async-handler");
// const { CommentController } = require("../http/controllers/comment.controller");
const { verifyAccessToken } = require("../http/middlewares/guard/authenticate.guard");
const { authorize } = require("../http/middlewares/guard/permission.guard");
const { ROLES } = require("../utils/constants");
const { CommentController } = require("../http/controllers/comment.controller");
const router = require("express").Router();

router.post(
  "/add",
  verifyAccessToken,
  expressAsyncHandler(CommentController.addNewComment)
);

router.patch(
  "/update/:id",
  verifyAccessToken,
  authorize(ROLES.ADMIN),
  expressAsyncHandler(CommentController.updateComment)
);
router.get("/list", expressAsyncHandler(CommentController.getAllComments));

router.delete(
  "/remove/:id",
  verifyAccessToken,
  authorize(ROLES.ADMIN),
  expressAsyncHandler(CommentController.removeComment)
);

router.get(
  "/:id",
  verifyAccessToken,
  expressAsyncHandler(CommentController.getOneComment)
);


module.exports = {
  commentRoutes: router,
};