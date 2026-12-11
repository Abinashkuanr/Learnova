const Subsection = require("../models/SubSection");
const section = require("../models/Section");
const { uploadImageToCloudinary } = require("../utils/imageUploader");

//create Subsection
exports.createSubSection = async (req,res) =>{
    try{
        // fetch data from Req body
        const {sectionId, title, timeDuration, description} = req.body;

        //extract file/video
        const video = req.files.videoFile;

        //validation
        if(!sectionId || !title || !timeDuration || !description || !video) {
            return res.status(400).json({
                success:false,
                message:"All fields are required",
            });
        }

        //upload video to cloudinary
        const uploadDetails = await uploadImageToCloudinary(video, process.env.FOLDER_NAME);

        //create a sub-section
        const SubSectionDetails = await SubSection.create({
            title:title,
            timeDuration:timeDuration,
            description:description,
            videoUrl:uploadDetails.secure_url,
        });

        //update section with this sub section ObjectId
        const updateSection = await Section.findByIdAndUpdate(
            {_id:sectionId},
            {
                $push:{
                    subSection:SubSectionDetails._id,
                }
            },
            {new:true}
        ).populate("subSection");

        //log updated section
        console.log("Updated Section: ", updateSection);

        //return response
        return res.status(200).json({
            success:true,
            message:"SubSection Created Successfully",
            updateSection,
        });
    }
    catch(error) {
        return res.status(500).json({
            success:false,
            message:"Internal Server Error",
            error:error.message,
        });
    }
}

//update
exports.updateSubSection = async (req,res) => {
    try {
        // fetch data from Req body
        const {sectionId, subSectionId, title, timeDuration, description} = req.body;

        //validation
        if(!sectionId || !subSectionId) {
            return res.status(400).json({
                success:false,
                message:"SectionId and SubSectionId are required",
            });
        }

        //create an object to store updated data
        const updateData = {};

        if(title) {
            updateData.title = title;
        }

        if(timeDuration) {
            updateData.timeDuration = timeDuration;
        }

        if(description) {
            updateData.description = description;
        }

        //update sub-section
        const updatedSubSection = await SubSection.findByIdAndUpdate(
            subSectionId,
            updateData,
            {new:true}
        );

        //check sub-section
        if(!updatedSubSection) {
            return res.status(404).json({
                success:false,
                message:"SubSection not found",
            });
        }

        //return response
        return res.status(200).json({
            success:true,
            message:"SubSection Updated Successfully",
            updatedSubSection,
        });
    }
    catch(error) {
        return res.status(500).json({
            success:false,
            message:"Error while updating SubSection",
            error:error.message,
        });
    }
}

//delete
exports.deleteSubSection = async (req,res) => {
    try {
        //fetch data from Req body
        const {sectionId, subSectionId} = req.body;

        //validation
        if(!sectionId || !subSectionId) {
            return res.status(400).json({
                success:false,
                message:"SectionId and SubSectionId are required",
            });
        }

        //delete sub-section from SubSection collection
        const deletedSubSection = await SubSection.findByIdAndDelete(subSectionId);

        //check sub-section
        if(!deletedSubSection) {
            return res.status(404).json({
                success:false,
                message:"SubSection not found",
            });
        }

        //remove sub-section ObjectId from Section
        const updatedSection = await Section.findByIdAndUpdate(
            sectionId,
            {
                $pull:{
                    subSection:subSectionId,
                }
            },
            {new:true}
        ).populate("subSection");

        //return response
        return res.status(200).json({
            success:true,
            message:"SubSection Deleted Successfully",
            updatedSection,
        });
    }
    catch(error) {
        return res.status(500).json({
            success:false,
            message:"Error while deleting SubSection",
            error:error.message,
        });
    }
}