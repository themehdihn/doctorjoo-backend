const { UserAuthController } = require("../http/controllers/auth.controller");
const expressAsyncHandler = require("express-async-handler");

const {
  AppointmentController,
} = require("../http/controllers/appointment.controller");
const { uploadFile } = require("../utils/multer");
const {
  verifyAccessToken,
} = require("../http/middlewares/guard/authenticate.guard");
const { authorize } = require("../http/middlewares/guard/permission.guard");
const { ROLES } = require("../utils/constants");

const router = require("express").Router();

router.post(
  "/book-appointment",
  verifyAccessToken,
  expressAsyncHandler(AppointmentController.bookAppointment)
);

// router.post("/cancle-appointment",verifyAccessToken,expressAsyncHandler(AppointmentController.cancelAppointment))

// router.get(
//   "/list",
//   verifyAccessToken,
//   expressAsyncHandler(AppointmentController.listAppointment)
// );

router.get(
  "/list-admin",
  verifyAccessToken,
  authorize(ROLES.ADMIN),
  expressAsyncHandler(AppointmentController.appointmentsAdmin)
);

// router.get(
//   "/list",
//   verifyAccessToken,
//   authorize(ROLES.DOCTOR),
//   expressAsyncHandler(AppointmentController.appointmentsDoctor)
// );

router.post(
  "/complete-appointment",
  verifyAccessToken,
  authorize(ROLES.DOCTOR),
  expressAsyncHandler(AppointmentController.appointmentComplete)
);

// admin
router.post(
  "/cancel-appointment/:id",
  verifyAccessToken,
  authorize(ROLES.ADMIN),
  expressAsyncHandler(AppointmentController.appointmentCancelByAdmin)
);

// router.post("/cancle-appointment", verifyAccessToken, expressAsyncHandler(AppointmentController.cancelAppointment));

module.exports = {
  appointmentRoutes: router,
};
