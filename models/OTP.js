const mongoose = require("mongoose");

const OTPSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
    },
    otp: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 5 * 60,
    },
});



async function sendVerificationEmail(email, otp) {
   
    try{
        const mailResponse = await mailSender(email, "Verification Email from Learnova", otp);
          console.log("Email sent Successfully: ", mailResponse);
    }
    catch(error) {
         console.log("error Occoured while sending mails: ",err);
         throw error;
    }
}

OTPSchema.pre("save", async function(next){
    await sendVerificationEmail(this.email, this.otp);
    next();
})


module.exports = mongoose.model("OTP", OTPSchema);
