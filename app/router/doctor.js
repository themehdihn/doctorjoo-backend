const { UserAuthController } = require("../http/controllers/auth.controller");
const expressAsyncHandler = require("express-async-handler");

const { DoctorController } = require("../http/controllers/doctor.controller");
const { uploadFile } = require("../utils/multer");
const {
  verifyAccessToken,
  decideAuthMiddleware,
} = require("../http/middlewares/guard/authenticate.guard");
const { authorize } = require("../http/middlewares/guard/permission.guard");
const { ROLES } = require("../utils/constants");

const router = require("express").Router();

router.post(
  "/add",
  verifyAccessToken,
  authorize(ROLES.ADMIN),
  uploadFile.single("image"),
  expressAsyncHandler(DoctorController.addDoctor)
);

router.get(
  "/doctor/:id",
  decideAuthMiddleware,
  expressAsyncHandler(DoctorController.getDoctorById)
);

router.get(
  "/dashboard",
  verifyAccessToken,
  authorize(ROLES.DOCTOR),
  expressAsyncHandler(DoctorController.doctorDashboard)
);

router.get(
  "/profile",
  verifyAccessToken,
  authorize(ROLES.DOCTOR),
  expressAsyncHandler(DoctorController.doctorProfile)
);

// doctorRouter.post("/cancel-appointment", authDoctor, appointmentCancel);

// router.post("/cancel-appointment",verifyAccessToken,authorize(ROLES.DOCTOR),expressAsyncHandler(DoctorController.))

router.post(
  "/update-profile",
  verifyAccessToken,
  authorize(ROLES.DOCTOR),
  expressAsyncHandler(DoctorController.updateDoctorProfile)
);

router.get("/list", expressAsyncHandler(DoctorController.getAllDoctor));

router.post(
  "/change-availability",
  verifyAccessToken,
  authorize(ROLES.ADMIN),
  expressAsyncHandler(DoctorController.changeAvailabilty)
);

router.get(
  "/dashboard",
  verifyAccessToken,
  authorize(ROLES.ADMIN),
  expressAsyncHandler(DoctorController.adminDashboard)
);

module.exports = {
  doctorRoutes: router,
};
