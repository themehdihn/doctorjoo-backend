const validator = require("validator");
const Controller = require("./controller");
const createError = require("http-errors");
const { StatusCodes: HttpStatus, StatusCodes } = require("http-status-codes");

const path = require("path");
const { UserModel } = require("../../models/user");
const bcrypt = require("bcryptjs");
const { DoctorModel } = require("../../models/doctor");
const { AppointmentModel } = require("../../models/appointment");
const { ROLES } = require("../../utils/constants");
const { CommentController } = require("./comment.controller");
const { copyObject } = require("../../utils/functions");

class DoctorController extends Controller {
  constructor() {
    super();
  }

  async addDoctor(req, res) {
    const {
      name,
      email,
      password,
      speciality,
      degree,
      experience,
      about,
      fees,
      available,
      // address,
    } = req.body;
    //checking for all data to add doctor
    const imageFile = req.file;

    // if(imageFile)

    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: "Please enter a valid email",
      });
    }

    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Please enter a strong password",
      });
    }

    //check user existed
    const existedUser = await DoctorModel.findOne({
      $or: [{ name }, { email }],
    });

    if (existedUser)
      throw createError.Conflict("پزشکی با این ایمیل از قبل وجود دارد");

    // hashing doctor password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const fileAddress = path.join("uploads", imageFile.filename);
    const imageUrl = fileAddress.replace(/\\/g, "/");

    const newDoctor = await DoctorModel.create({
      name,
      email,
      image: imageUrl,
      password: hashedPassword,
      speciality,
      degree,
      experience,
      about,
      fees,
      // address: JSON.parse(address),
      available,
      date: Date.now(),
      role: ROLES.DOCTOR,
    });

    if (!newDoctor?._id) throw createError.InternalServerError("پزشک ثبت نشد");

    return res.status(StatusCodes.OK).json({
      statusCode: StatusCodes.OK,
      data: {
        message: "پزشک با موفقیت اضافه شد",
      },
    });
  }

  async getDoctorById(req, res) {
    const { _id: doctorId } = req.params;
    const doctor = await DoctorModel.findOne(doctorId);

    if (!doctor) throw createError.NotFound("پزشکی با این مشخصات یافت نشد");

    const { id: docId } = doctor;

    const acceptedCommnets = await CommentController.findAcceptedComments(
      docId
    );

    const transformedDoctor = copyObject(doctor);

    transformedDoctor.comments = acceptedCommnets;
    transformedDoctor.commentsCount =
      acceptedCommnets.length +
      acceptedCommnets.reduce((a, c) => a + c.answers.length, 0);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        doctor: transformedDoctor,
      },
    });
  }

  async getAllDoctor(req, res) {
    const doctors = await DoctorModel.find({}).select("-password");
    if (!doctors) throw createError.ServiceUnavailable("پزشک ها یافت نشد");

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        doctors,
      },
    });
  }

  // API to get dashboard data for admin panel
  async adminDashboard(req, res) {
    const doctors = await DoctorModel.find({});
    const users = await UserModel.find({});
    const appointments = await AppointmentModel.find({});

    const dashData = {
      doctors: doctors.length,
      appointments: appointments.length,
      users: users.length,
      latestAppointments: appointments.reverse().slice(0, 5),
    };

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        dashData,
      },
    });
  }

  // API to get dashboard data for doctor panel
  async doctorDashboard(req, res) {
    const { docId } = req.body;
    const appointments = await AppointmentModel.find({ docId });
    let earnings = 0;
    appointments.map((item) => {
      if (item.isCompleted || item.payment) {
        earnings += item.amount;
      }
    });
    let patients = [];
    appointments.map((item) => {
      if (!patients.includes(item.userId)) {
        patients.push(item.userId);
      }
    });

    const dashData = {
      earnings,
      appointments: appointments.length,
      patients: patients.length,
      latestAppointments: appointments.reverse().slice(0, 5),
    };

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        dashData,
      },
    });
  }

  // API to get doctor profile for doctor panel

  async doctorProfile(req, res) {
    const { docId } = req.body;
    const profileData = await DoctorModel.findById(docId).select("-password");

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        profileData,
      },
    });
  }

  async updateDoctorProfile(req, res) {
    const { docId, fees, address, available } = req.body;
    await DoctorModel.findByIdAndUpdate(docId, {
      fees,
      address,
      available,
    });

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        message: "پروفایل آپدیت شد",
      },
    });
  }

  async changeAvailabilty(req, res) {
    const { docId } = req.body;
    const docData = await DoctorModel.findById(docId);

    if (!docData) throw createError.NotFound("پزشکی پیدا نشد");

    await DoctorModel.findByIdAndUpdate(docId, {
      available: !docData.available,
    });

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: {
        message: "وضعیت در دسترس بودن پزشک تغییر کرد",
      },
    });
  }

  // async doctorList(req, res) {
  //   const doctors = await DoctorModel.find({}).select(["-password", "-email"]);

  //   return res.status(HttpStatus.OK).json({
  //     statusCode: HttpStatus.OK,
  //     data: {
  //       doctors,
  //     },
  //   });
  // }

  async doctorLogin(req, res) {
    const { email, password } = req.body;
    const doctor = await DoctorModel.findOne({ email });

    if (!doctor) throw createError.BadRequest("پزشکی با این مشخصات پیدا نشد");

    const isMatch = await bcrypt.compare(password, doctor.password);

    if (isMatch) {
      const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET);
      res.json({ success: true, token });
    } else {
      res.json({ success: false, message: "Invalid Crendentials" });
    }
  }
}

module.exports = {
  DoctorController: new DoctorController(),
};
