
const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
    courseName: {
        type: String,
    },
    courseDescription: {
        type: String,
    },
    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    whatYouWillLearn: {
        type: String,
    },
    courseContent: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Section",
        }
    ],
    ratingAndReviews: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Rating",
        }
    ],
    price: {
        type: Number,
    },
    thumbnail: {
        type: String,
    },
    tag: {
        type: [String],
        required: true,
    },
    category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",   // was "Tag"
},
studentsEnrolled: [
    {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        // removed required: true, it doesn't work properly on array items
    },
],
});

module.exports = mongoose.model("Course", courseSchema);
