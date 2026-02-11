const mongoose = require('mongoose');


const rideSchema = new mongoose.Schema({
    captain: {
        type: mongoose.Schema.Types.ObjectId,
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    pickup: {
        type: String,
        required: true
    },
    destination: {
        type: String,
        required: true
    },
    //jab user ride create karega to uski details jaise pickup location, destination, etc ride service ke database me save ho jayegi, aur ride ki status 'requested' set ho jayegi, jisse captain dekh sake ki ek nayi ride request aayi hai. jab captain ride accept karega to ride ki status 'accepted' set ho jayegi, jab captain ride start karega to ride ki status 'started' set ho jayegi, aur jab captain ride complete karega to ride ki status 'completed' set ho jayegi, jisse user dekh sake ki uski ride complete ho gayi hai.
    
    status: {
        type: String,
        enum: [ 'requested', 'accepted', 'started', 'completed' ],
        default: 'requested'
    },
}, {
    timestamps: true
})


module.exports = mongoose.model('ride', rideSchema);