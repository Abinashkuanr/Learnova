const User = require("../models/User");
const mailSender = require("../utils/mailSender");
const bcrypt = require("bcrypt");

// reset paassword
exports.resetPasswordToken = async (req,res) => {
  try{
     //get email from req body
  const email = req.body.email;

  //check user for this email , email validation
  const user = await User.findOne({email: email})
  if(!user) {
    return res.json({
        success:false,
        message: 'Your Email is not registred with us '
    });
  }
  //generate token
   const token = crypto.randomUUID();
  //update user by adding token and expiration time
  const updatedDetails = await User.findOneAndUpdate(
    {email:email}, {
        token:token,
        resetPasswordExpires: Date.now() + 5*60* 1000,
    },
    {new:true}
  );
  //create url
  const url = `https://localhost:3000/update-password/${token}`
  //send main comntaing the url
  await mailSender(email,
                "Password Reset Link",
                `Password Reset Link: ${url} `)
  //return response
return res.json({
    success:true,
    message:'Email sent successfully, please check email and change password. '
})
  }
  catch(error){
     console.log(error);
     return res.status(500).json({
        success:false,
        message:'Something went wrong while sending reset pwd mail '
     })
  }
  
}

//resetPassword

 exports.resetPassword = async (Req,res) => {
    try{
        //data fetch
        const {password, confirmPassword, token} = req.body;
       //validation
       if(password !== confirmPasswword) {
         return res.json({
            success:false,
            message:'Password not matching',
         });
       }
       //get userdetails from db using token
       const userDetails = await User.findOne({
        token:token});
       //if no rntry - invalid token
       if(!userDetails) {
        return res.json({
            success:false,
            message:"Token is invalid",
        });
       }
    }
       catch(error) {
          console.log(error);
          return res.status(500).json({
            success:false,
            message:"Something went wrong while sending reset pwd mail"
          })
       }
    }


    //forgotPassword
exports.resetPasswordToken = async (req,res) => {
    try{
        //get email from req body
        const email = req.body.email;

        //check user for this email
        const user = await User.findOne({email:email});

        if(!user) {
            return res.json({
                success:false,
                message:'Your Email is not registered with us'
            });
        }

        //generate token
        const token = crypto.randomUUID();

        //update user by adding token and expiration time
        await User.findOneAndUpdate(
            {email:email},
            {
                token:token,
                resetPasswordExpires: Date.now() + 5 * 60 * 1000,
            },
            {new:true}
        );

        //create url
        const url = `http://localhost:3000/update-password/${token}`;

        //send mail containing the url
        await mailSender(
            email,
            "Password Reset Link",
            `Password Reset Link: ${url}`
        );

        //return response
        return res.json({
            success:true,
            message:'Email sent successfully, please check email and change password.'
        });
    }
    catch(error){
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'Something went wrong while sending reset password mail'
        });
    }
}