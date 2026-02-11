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
    },
    // isAvailable field ka use hum ye track karne ke liye karenge ki captain currently available hai ya nahi, jisse hum ride booking ke time check kar sakte hai ki captain available hai ya nahi.
    isAvailable: {
        type: Boolean,
        default: false
    },
})


module.exports = mongoose.model('captain', userSchema);