const mongoose = require('mongoose');

//connecting to MongoDB database using mongoose, jisse hum apne captain service ke data ko MongoDB me store kar sake, aur usko easily access kar sake.
function connect() {
    mongoose.connect(process.env.MONGO_URL).then(() => {
        console.log('captain service connected to MongoDB');
    }).catch(err => {
        console.log(err);
    });
}


module.exports = connect;