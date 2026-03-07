const mongoose = require("mongoose")

async function connectToDB() {
    try {

        console.log("Trying to connect DB...")

        await mongoose.connect(process.env.MONGO_URI)

        console.log("Connected to Database")

    } catch (err) {
        console.log("MongoDB Error:", err)
    }
}

module.exports = connectToDB