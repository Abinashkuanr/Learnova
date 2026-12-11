const Category = require("../models/category");

// create category handler
exports.createCategory = async (req, res) => {
    try {
        // fetch data
        const { name, description } = req.body;

        // validation
        if (!name || !description) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        // create entry in db
        const categoryDetails = await Category.create({ name, description });
        console.log(categoryDetails);

        // return response
        return res.status(200).json({
            success: true,
            message: "Category Created Successfully",
            data: categoryDetails,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// get all categories handler
exports.showAllCategories = async (req, res) => {
    try {
        const allCategories = await Category.find({}, { name: true, description: true });

        return res.status(200).json({
            success: true,
            message: "All categories returned successfully",
            data: allCategories,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

//categorypageDetails

// categoryPageDetails
exports.categoryPageDetails = async (req, res) => {
    try {
        // fetch categoryId
        const { categoryId } = req.body;

        // get courses for the specified category
        const selectedCategory = await Category.findById(categoryId)
            .populate({
                path: "courses",
                match: { status: "Published" },
                populate: {
                    path: "instructor",
                },
            })
            .exec();

        // validation
        if (!selectedCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found",
            });
        }

        // get different categories
        const differentCategories = await Category.find({
            _id: { $ne: categoryId },
        })
            .populate({
                path: "courses",
                match: { status: "Published" },
            })
            .exec();

        // get top selling courses
        const allCategories = await Category.find()
            .populate({
                path: "courses",
                match: { status: "Published" },
            })
            .exec();

        const allCourses = allCategories.flatMap(
            (category) => category.courses
        );

        const mostSellingCourses = allCourses
            .sort((a, b) => b.sold - a.sold)
            .slice(0, 10);

        // return response
        return res.status(200).json({
            success: true,
            data: {
                selectedCategory,
                differentCategories,
                mostSellingCourses,
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

