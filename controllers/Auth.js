
const User = require("../models/User");
const OTP = require("../models/OTP");
const Profile = require("../models/Profile");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mailSender = require("../utils/mailSender");
require("dotenv").config();

//Sign Up
exports.signUp = async (req, res) => {
    try {
        //data fetch from req body
        const {
            firstName,
            lastName,
            email,
            password,
            confirmPassword,
            accountType,
            contactNumber,
            otp
        } = req.body;

        //validate karlo
        if (!firstName || !lastName || !email || !password || !confirmPassword || !otp) {
            return res.status(403).json({
                success: false,
                message: "All fields are required",
            });
        }

        //password match krlo
        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Password and ConfirmPassword Value does not match, please try again"
            });
        }

        //check user already exist or not
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User is already registered",
            });
        }

        //find most recent OTP stored for the user
        const recentOtp = await OTP.findOne({ email }).sort({ createdAt: -1 });
        console.log(recentOtp);

        //validate OTP
        if (!recentOtp) {
            //OTP not found
            return res.status(400).json({
                success: false,
                message: "OTP not Found",
            });
        }
        else if (otp !== recentOtp.otp) {
            //Invalid OTP
            return res.status(400).json({
                success: false,
                message: "Invalid OTP",
            });
        }

        //Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        //entry create in DB
        const profileDetails = await Profile.create({
            gender: null,
            dateOfBirth: null,
            about: null,
            contactNumber: null
        });

        //user entry create in DB
        const user = await User.create({
            firstName,
            lastName,
            email,
            contactNumber,
            password: hashedPassword,
            accountType,
            additionalDetails: profileDetails._id,
            image: `https://api.dicebear.com/5.x/initials/svg?seed=${firstName} ${lastName}`,
        });

        //delete OTP after successful signup
        await OTP.deleteMany({ email });

        //return res
        return res.status(200).json({
            success: true,
            message: "User is registered Successfully",
            user,
        });

    }
    catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: "User cannot be registered. Please try again",
        });
    }
};

//Login
exports.login = async (req, res) => {
    try {
        //get data from req body
        const { email, password } = req.body;

        //validation data
        if (!email || !password) {
            return res.status(403).json({
                success: false,
                message: 'All fields are required, please try again',
            });
        }

        //user check exist or not
        const user = await User.findOne({ email }).populate("additionalDetails");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User is not registered, please sign up first"
            });
        }

        //password check
        if (await bcrypt.compare(password, user.password)) {

            const payload = {
                email: user.email,
                id: user._id,
                accountType: user.accountType,
            };

            //generate JWT token
            const token = jwt.sign(payload, process.env.JWT_SECRET, {
                expiresIn: "2h",
            });

            user.token = token;
            user.password = undefined;

            //create cookie and send response
            const options = {
                expires: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            };

            return res.cookie("token", token, options).status(200).json({
                success: true,
                token,
                user,
                message: 'Logged in Successfully',
            });
        }
        else {
            return res.status(401).json({
                success: false,
                message: 'Password is incorrect',
            });
        }
    }
    catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: 'Login Failure, please try again',
        });
    }
};

//changePassword 
exports.changePassword = async (req, res) => {
    try {
        //get data from req body
        const { oldPassword, newPassword, confirmPassword } = req.body;

        //validation data
        if (!oldPassword || !newPassword || !confirmPassword) {
            return res.status(403).json({
                success: false,
                message: 'All fields are required, please try again',
            });
        }

        //password match krlo
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'New Password and Confirm Password does not match',
            });
        }

        //validate new password
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long',
            });
        }

        //user check exist or not
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        //check old password
        const isPasswordMatch = await bcrypt.compare(oldPassword, user.password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Old Password is incorrect',
            });
        }

        //Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        //update pass in DB
        user.password = hashedPassword;
        await user.save();

        //send mail - password updated
        await mailSender(
            user.email,
            "Password Updated Successfully",
            `<h2>Password Updated Successfully</h2>
            <p>Hello ${user.firstName},</p>
            <p>Your password has been changed successfully.</p>
            <p>If you did not make this change, please contact support immediately.</p>`
        );

        //return response
        return res.status(200).json({
            success: true,
            message: 'Password Updated Successfully',
        });

    }
    catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: 'Password cannot be updated, please try again',
        });
    }
};
