const {
  VerifyRefreshToken,
  setAccessToken,
  setRefreshToken,
} = require("../../utils/functions");
const Controller = require("./controller");
const createError = require("http-errors");
const { StatusCodes: HttpStatus } = require("http-status-codes");

const path = require("path");
const { UserModel } = require("../../models/user");
const bcrypt = require("bcryptjs");
const { DoctorModel } = require("../../models/doctor");
const { AppointmentModel } = require("../../models/appointment");

class AppointmentController extends Controller {
  constructor() {
    super();
  }

  // Api to book appointments from user
  async bookAppointment(req, res) {
    // validation for appoinment
    const { userId, docId, slotDate, slotTime } = req.body;
    const docData = await DoctorModel.findById(docId).select("-password");
    console.log("frfefr", docData);
    if (!docData.available)
      throw createError.Forbidden("پزشک مورد نظر فعال نمیباشد");

    let slots_booked = docData.slots_booked;

    //checking for slot availablity
    if (slots_booked[slotDate]) {
      if (slots_booked[slotDate].includes(slotTime)) {
        return res.status(HttpStatus.FORBIDDEN).json({
          statusCode: HttpStatus.FORBIDDEN,
          data: {
            message: "اسلات زمانی در دسترس نمیباشد",
          },
        });
      } else {
        slots_booked[slotDate].push(slotTime);
      }
    } else {
      slots_booked[slotDate] = [];
      slots_booked[slotDate].push(slotTime);
    }

    const userData = await UserModel.findById(userId).select("-password");
    console.log("frfefr", userData);
    delete docData.slots_booked;

    const appointmentData = {
      userId,
      docId,
      userData,
      docData,
      amount: docData.fees,
      slotTime,
      slotDate,
      date: Date.now(),
    };

    const newAppointment = new AppointmentModel(appointmentData);
    await newAppointment.save();

    //save new slots data in docdata
    await DoctorModel.findByIdAndUpdate(docId, { slots_booked });

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        message: "نوبت با موفقیت رزرو شد",
      },
    });
  }

  // API to get all appointments list
  async appointmentsAdmin(req, res) {
    const appointments = await AppointmentModel.find({});
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        appointments,
      },
    });
  }

  // API to get doctor appointments for doctor panel
  // async appointmentsDoctor(req, res) {
  //   const { docId } = req.body;
  //   const appointments = await AppointmentModel.find({ docId });

  //   return res.status(HttpStatus.OK).json({
  //     statusCode: HttpStatus.OK,
  //     data: {
  //       appointments,
  //     },
  //   });
  // }

  // API for  appointment cancel admin
  async appointmentCancelByAdmin(req, res) {
    const { id: appointmentId } = req.params;
    console.log(appointmentId)

    const appointmentData = await AppointmentModel.findById(appointmentId);
    if (!appointmentData) {
      return res.status(HttpStatus.NOT_FOUND).json({
        message: "نوبت پیدا نشد",
      });
    }

    await AppointmentModel.findByIdAndUpdate(appointmentId, {
      cancelled: true,
    });

    const { docId, slotDate, slotTime } = appointmentData;

    const doctorData = await DoctorModel.findById(docId);
    if (!doctorData) {
      return res.status(HttpStatus.NOT_FOUND).json({
        message: "دکتر پیدا نشد",
      });
    }

    let slots_booked = doctorData.slots_booked || {};
    if (Array.isArray(slots_booked[slotDate])) {
      slots_booked[slotDate] = slots_booked[slotDate].filter(
        (e) => e !== slotTime
      );
    }

    await DoctorModel.findByIdAndUpdate(docId, { slots_booked });

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        message: "نوبت کنسل شد",
      },
    });
  }

  // API to mark appointment completed for doctor panel
  // async appointmentComplete(req, res) {
  //   const { docId, appointmentId } = req.body;
  //   const appointmentData = await AppointmentModel.findById(appointmentId);

  //   if (appointmentData && appointmentData.docId === docId) {
  //     await AppointmentModel.findByIdAndUpdate(appointmentId, {
  //       isCompleted: true,
  //     });
  //     return res.status(HttpStatus.OK).json({
  //       statusCode: HttpStatus.OK,
  //       data: {
  //         message: "رزرو نوبت تکمیل شد",
  //       },
  //     });
  //   } else {
  //     return res.status(HttpStatus.BAD_GATEWAY).json({
  //       statusCode: HttpStatus.BAD_GATEWAY,
  //       data: {
  //         message: "علامت گذاری نا موفق بود",
  //       },
  //     });
  //   }
  // }

  // API to mark appointment cancle for doctor panel
  async appointmentCancelByDoctor(req, res) {
    const { docId, appointmentId } = req.body;
    console.log("appointmentId:", appointmentId);
    const appointmentData = await AppointmentModel.findById(appointmentId);

    if (appointmentData && appointmentData.docId === docId) {
      await AppointmentModel.findByIdAndUpdate(appointmentId, {
        cancelled: true,
      });
      return res.status(HttpStatus.OK).json({
        statusCode: HttpStatus.OK,
        data: {
          message: "نوبت کنسل شد",
        },
      });
    } else {
      return res.status(HttpStatus.BAD_GATEWAY).json({
        statusCode: HttpStatus.BAD_GATEWAY,
        data: {
          message: "مشکلی در لغو نوبت پیش آمد",
        },
      });
    }
  }

  //API to get user appointments for backend my-appointments page
  async listAppointment(req, res) {
    const { userId } = req.user._id;
    const appointments = await AppointmentModel.find({ userId });

    if (!appointments) throw createError.NotFound("نوبتی پیدا نشد");

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        appointments,
      },
    });
  }

  // API to mark appointment cancle for user panel
  async cancelAppointment(req, res) {
    const { userId, appointmentId } = req.body;
    const appointmentData = await AppointmentModel.findById(appointmentId);

    if (appointmentData.userId !== userId)
      throw createError.InternalServerError("عملیات غیر مجاز");

    await AppointmentModel.findByIdAndUpdate(appointmentId, {
      cancelled: true,
    });

    // releaseing doctor slot
    const { docId, slotDate, slotTime } = appointmentData;

    const doctorData = await DoctorModel.findById(docId);

    let slots_booked = doctorData.slots_booked;
    slots_booked[slotDate] = slots_booked[slotDate].filter(
      (e) => e !== slotTime
    );

    await DoctorModel.findByIdAndUpdate(docId, { slots_booked });

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        message: "نوبت کنسل شد",
      },
    });
  }
}

module.exports = {
  AppointmentController: new AppointmentController(),
};
