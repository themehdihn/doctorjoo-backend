
const { appointmentRoutes } = require("./appointment");
const { commentRoutes } = require("./comment");
const { doctorRoutes } = require("./doctor");
const { userAuthRoutes } = require("./user");

const router = require("express").Router();

router.use("/user", userAuthRoutes);
router.use("/doctor", doctorRoutes);
router.use("/appointment",appointmentRoutes)
router.use("/comment", commentRoutes);
// router.use("/product", productRoutes);
// router.use("/payment", paymentRoutes);
// router.use("/cart", verifyAccessToken, cartRoutes);
// router.use("/admin", verifyAccessToken, adminRoutes);

module.exports = router;