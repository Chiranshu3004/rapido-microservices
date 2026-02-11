const mongoose = require('mongoose');

//we are creating a blacklist token schema to store the blacklisted tokens in the database, jisse hm check kar sakte h ki token blacklisted hai ya nahi, agar token blacklisted hai to hum user ko protected routes access karne se mana kar denge, aur uske baad hm cookie clear kr denge.

//blacklisted token kya hote hai?
//blacklisted token wo token hote hai jo user logout hone ke baad blacklisted ho jate hai ya phir token expire hone ke baad blacklisted ho jate hai

const blacklistTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 3600 // 1 hour in seconds
    }
}, {
    timestamps: true
})


module.exports = mongoose.model('blacklisttoken', blacklistTokenSchema);