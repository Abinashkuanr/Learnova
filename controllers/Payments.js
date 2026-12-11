const {instance} = require("../config/razorpay");
const Course = require("../models/Course");
const User = require("../models/User");
const mailSender = require("../utils/mailSender");
const {courseEnrollment } = require("../mail/templates/courseEnrollment");



//capture the payment and initiate the RazorPay order
exports.capturePayment = async (req,res) =>{
    //get courseId and userId
    const {course_id} = req.body;
    const userId = req.body;
    //validation
    //valid courseID
    if(!course_id) {
        return res.json({
            success:false,
            message:'Please provide valid course ID'
        })
    }
    //valid courseDetail
    let course;
    try{
        course = await Course.findById(course_id);
        if(!course) {
            return res.json({
                success:false,
                message:"Could not find the course",
            });
        }
    
    //user already pay for the same course
    const uid =  new mongoose.Types.ObjectId(userId);
    if(!course.studentsEnrolled.includes(uid)) {
        return res.status(200).json({
            success:false,
            message:'Student is already enrolled',
        });
    }
}
    catch(error){
          console.error(error);
          return res.status(500).json({
            success:false,
            message:error.message,
          })
    }
    //order create
    const amount =  course.price;
    const currency = "INR";


    const options = {
        amount: amount * 100,
        currency,
        receipt: Math.random(Date.now()).toString(),
        notes:{
            courseId: course_id,
            userId,

        }
    }

    try{
        const paymentResponse = await instance.create(options);
        console.log(paymentResponse);
        res.json({
            success:true,
            courseName:course.courseName,
            courseDescription:course.courseDescription,
            thumbnail: course.thumbnail,
            orderId: paymentResponse.id,
            currency:paymentResponse.currency,
            amount:paymentResponse.amount,
        });
    }
    catch(error){
         console.log(error);
         res.json({
            success:false,
            message:"Could not initiate order",
         })
    }
   
};

//veriff=y Signature of Razaorpay and Server

exports.verifySignature = async (req,res)  => {
    const webhookSecret = "12345678";

    const signature =   req.headers["x-razorpay-signature"];
    
    const shasum = crypto.createHmac("sha256", webhookSecret);
    shasum.update(JSON.stringify(req.body));
    const digest = shasum.digest("hex");

    if(signature === digest) {
        console.log("payment is Authorised");

       const {courseId, userId } = req.body.payload.entity.notes;
        

       try{
            //fullfill the Action
             
            //find the course and eroll the student in it
            const enrolledCourse = await Course.findOneAndUpdate(
                                          {_id: courseId},
                                          {$push:{studentsEnrolled: userId}},
                                        {new:true},
            );

             if(!enrolledCourse) {
                return res.status(500).json({
                    success:false,
                    messsage:'Course not Found',
                })
             }

             console.log(enrolledCourse);

             //find thr student and the course to their list enrolled course me
            const enrolledStudent = await User.findOneAndUpdate(
                                          {_id:userId},
                                          {$push:{courses:courseId}},
                                          {new:true},
            )
            console.log(enrolledStudent);

            //send mail confirmation wala

            const emailResponse = await mailSender(
                                enrolledStudent.email,
                                "Congratulation from Learnova",
                                "Congratulation, you are onboarded into new Course",

            )
            console.log(emailResponse);
            return res.status(200).json({
                success:true,
                message:"Signature Verified and Course Added",
            }
            )
       }
       catch(error){
           console.log(error);
           return res.status(500).json({
            success:false,
            message:error.message,

           }) ;
    }

}
    else{
        return res.status(400).json({
            success:false,
            message:'Invalid request',
        })
    }

}