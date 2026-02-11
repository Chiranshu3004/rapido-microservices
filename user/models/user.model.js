//we have installed mongoose package to connect our application to the mongodb database in the below schema format, npm i mongoose
const mongoose = require('mongoose');


const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        unique: true,
        required: true,
    },
    password: {
        type: String,
        required: true,
        select: false,
    }
})


module.exports = mongoose.model('user', userSchema);