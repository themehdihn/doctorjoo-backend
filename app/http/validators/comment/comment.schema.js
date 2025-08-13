const Joi = require("joi");
const createError = require("http-errors");
const { MongoIDPattern } = require("../../../utils/constants");
// const { MongoIDPattern } = require("../../../utils/constants");

const contentSchema = Joi.object().keys({
  text: Joi.string()
    .min(10)
    .max(2000)
    .required()
    .error(createError.BadRequest("متن نظر را به درستی وارد کنید")),
});

const addNewCommentSchema = Joi.object({
  content: contentSchema,
  doctorId: Joi.string()
    .allow()
    .pattern(MongoIDPattern)
    .error(createError.BadRequest("شناسه دکتر را به درستی وارد کنید")),
});

module.exports = {
  addNewCommentSchema,
};
