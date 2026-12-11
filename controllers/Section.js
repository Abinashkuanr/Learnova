const Section = require("../models/Section");
const Course = require("../models/Course");

exports.createSection = async (req,res) =>{
    try{
        //data frtch
        const {sectionName, courseId} = req.body;
        //data validation
        if(!sectionName || !courseId) {
            return res.status(400).json({
                success:false,
                message:"Missing Properties",
            })
        }
        //create section
        const newSection = await Section.create({sectionName});
        //update course with sectiomn objectId
        const updatedCourseDetails = await Course.findByIdAndUpdate(
                                courseId,
                                {
                                    $push:{
                                        courseContent:newSection._id,
                                    }
                                },
                                {new:true},
        )
       .populate({
    path: "courseContent",
    populate: {
        path: "subSection",
    }
});

//return response
return res.status(200).json({
    success: true,
    message: "Section Created Successfully",
    updatedCourseDetails,
});
    }
    catch(error) {
           return res.status(200).json({
    success: false,
    message: "Unable to create Section, please try again",
    error:error.message,
});
    }
}

exports.updateSection = async (req,res) => {
    try {
           
        //data input
        const {sectionName, sectionId} = req.body;
        //data validation 
             if(!sectionName || !sectionId) {
            return res.status(400).json({
                success:false,
                message:"Missing Properties",
            })
        //update data
         const section = await Section.findByIdAndUpdate(sectionId, {sectionName}, {new:true});

        //return response
           return res.status(200).json({
            succes:true,
            message:"Section Updated Successfully",
           })
             }

    }
    catch(error) {
        return res.status(500).json({
            success:false,
            messagwe:"Unable to update Section, please try again",
            error:err.message,
        })
    }
}


exports.deleteSection = async (req,res) => {
    try {
         //get Id - assuming thart we are sending ID in params
         const {sectionId} = req.params;
         // use findbyidandDelete
         await Section.findByIdAndDelete(sectionId);
         //TODO [TESTING]: do we need to delete the entry from the Course schema
         //return res
         return res.status(200).json({
            success:true,
            message:"Section Deleted Successfully",
         })

    }
    catch(error) {
        return res.status(500).json({
            succes:false,
            message:"unable to delete Section, please try again",
            error:error.message,
        })
    }
}