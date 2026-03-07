const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const blacklistTokenModel = require("../models/blacklist.model")

/**
 * @name registerUserController
 * @description Register a new user
 * @access Public
 */

async function registerUserController(req, res) {
    try {

        const { username, email, password } = req.body

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Please provide username, email and password"
            })
        }

        // check if user exists
        const isUserAlreadyExists = await userModel.findOne({
            $or: [{ username }, { email }]
        })

        if (isUserAlreadyExists) {
            return res.status(400).json({
                message: "Username or email already exists"
            })
        }

        // hash password
        const hash = await bcrypt.hash(password, 10)

        // create user
        const newUser = await userModel.create({
            username,
            email,
            password: hash
        })

        // generate token
        const token = jwt.sign(
            { id: newUser._id, username: newUser.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        res.cookie("token", token, {
            httpOnly: true
        })

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email
            }
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}


/**
 * @name loginUserController
 * @description Login a user
 * @access Public
 */

async function loginUserController(req, res) {

    try {

        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            })
        }

        const user = await userModel.findOne({ email })

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            })
        }

        // compare password
        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Invalid email or password"
            })
        }

        // generate token
        const token = jwt.sign(
            { id: user._id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        )

        res.cookie("token", token, {
            httpOnly: true
        })

        res.status(200).json({
            message: "User logged in successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        })
    }
}


/**
 * 
 * @name logoutUserController
 * @description Logout a user by blacklisting the token
 * @access public 
 */

async function logoutUserController(req, res) {     
    const token = req.cookies.token
    if (token) {
        await blacklistTokenModel.create({ token })
    }
res.clearCookie("token")
res.status(200).json({
    message: "User logged out successfully"
})
}


/**
 * 
 * @name getMeController
 * @description Get the currently logged-in user's information
 * @access Private
 */

async function getMeController(req, res) {
        const user = await userModel.findById(req.user.id)
        res.status(200).json({
            message: "User information retrieved successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        })
}



module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}