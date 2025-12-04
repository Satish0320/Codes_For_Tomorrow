const mongoose = require('mongoose')

const Userschema = new mongoose.Schema({
    name: {
        type: String
    },
    password: {
        type: String
    },
    refreshToken: {
        type: String
    }
})

const User = mongoose.model("User" ,Userschema)
module.exports = {User: User}