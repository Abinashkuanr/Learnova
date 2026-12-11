const Course = require("../models/Course");
const Tag = require("../models/tags");
const User = require("../models/User");
const {uploadImageToCloudinary} = require("../utils/imageUploader");

//createCourse handler function
 exports.createCourse = async (req,res) => {
    try {
         
        //crete course karibi -> fetch data
        const {courseName, courseDescription, whatYouWillLearn, price, tag} = req.body;

        //get thumbnail
        const thumbnail = req.files.thumbnailImage;

        //validation
        if(!courseName || !couseDescription || !whatYouWillLearn || !price || !tag || !thumbnail) {
            return res.status(400).json({
                success:false,
                message:"All fields are required"
            })
        }

        //check for instructor
        const userId =req.user.id;
        const instructorDetails = await User.findById(userId);
        console.log("Instructor Details: ", instructorDetails);

        if(!instructorDetails) {
            return res.status(404).json({
                success: false,
                message : "Instructor Details not found",
            })
        }
        

        //check give tag is valid ort not
         const tagDetailas = await Tag.findById(tag);
         if(!tagDetailas){
            return res.status(404).json({
                success:false,
                message:"Tage Detais not found",
            })
         }
       
         // upload Image to cloudinary
     const thumbnailImage = await uploadImageToCloudinary(thumbnail, process.env.FOLDER_NAME)
      
    // create entry for new course
      const newCourse = await Course.create({
        courseName, 
        courseDescription,
        instructor: instructorDetails._id,
        price,
        tag:tagDetailas._id,
        thumbnail:thumbnailImage.secure_url,

      })

      //add the new course to the user schema of 
      await User.findByIdAndUpdate(
        {_id: instructorDetails._id},
        {
            $push:{
                courses: newCourse._id,
            }
        },
        {new:true},
      );

      //update the TAG ka schema
      //update the TAG schema
await Tag.findByIdAndUpdate(
    {_id: tagDetailas._id},
    {
        $push: {
            courses: newCourse._id,
        }
    },
    {new:true}
);
   return res.status(200).json({
    success: true,
    message: "Course created successfully",
    data:newCourse,
});

    }
    catch(error) {
        console.log(error);
      return res.status(500).json({
    success: false,
    message: "Course creation failed",
    error: error.message,
});
    }
 }

 exports.getAllCourses = async (req,res) => {
    try {
          const allCourses = await Courses.find({}, {coursesName:true,
            price:true,
            thumbnail:true,
            instructor:true,
            ratingAndReviews:true,
            studentsEnrolled:true
          })
          .populate("instructor")
          .exec();
    
          return res.status(200).json({
            success:true,
            message:'Data for all courses fetched successfully',
            data:allCourses,
          })
    }
    catch(error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'Cannot Fetch courses data',
            error:error.message,
        })
    }
 }

exports.getCoursesDetais = async (req, res) => {
    try {
        // get id
        const { courseId } = req.body;

        // find Course Details
        const courseDetails = await Course.findById(courseId)
            .populate({
                path: "instructor",
                populate: {
                    path: "additionalDetails"
                }
            })
            .populate("category")
            .populate("ratingAndreviews")
            .populate({
                path: "courseContent",
                populate: {
                    path: "subSection"
                }
            })
            .exec();

            //validation
            if(!courseDetails){
                return res.status(400).json({
                   success:false,
                   message:`Could not find the course with ${courseId} `,
                })

            }

        // return response
        return res.status(200).json({
            success: true,
            message: "Course Details fetched successfully",
            courseDetails
        });

    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Error while fetching Course Details",
            error: error.message
        });
    }
};
