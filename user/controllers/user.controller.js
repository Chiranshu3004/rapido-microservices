// we are connecting the routes to the controllers, and in the controllers we are writing the logic for each route, like for register route we are checking if the user already exists or not, if it exists then we are sending an error message, if it does not exist then we are hashing the password and saving the user to the database, and then we are generating a token and sending it to the client. 

// Similarly for login route we are checking if the user exists or not, if it does not exist then we are sending an error message, if it exists then we are comparing the password and if it matches then we are generating a token and sending it to the client. 

// For logout route we are adding the token to the blacklist and clearing the cookie. For profile route we are sending the user data to the client. For acceptedRide route we are using long polling to wait for the 'ride-accepted' event and then sending the data to the client.
const userModel = require('../models/user.model');
const blacklisttokenModel = require('../models/blacklisttoken.model');
//we install bycrpt package to hash the password and compare the password, npm i bcrypt
//we install jsonwebtoken package to generate and verify the token, npm i jsonwebtoken
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { subscribeToQueue } = require('../service/rabbit')
const EventEmitter = require('events');
const rideEventEmitter = new EventEmitter();

module.exports.register = async (req, res) => {
    try {
        // hm yaha p check kr rahe h ki user already exist krta h ya nhi on the basis of email, agr krta h to error de dena chahiye, agr nhi krta h to uska password hash krke database me save kr dena chahiye, aur uske baad usko token generate karke send kr dena chahiye
        const { name, email, password } = req.body;
        const user = await userModel.findOne({ email });

        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hash = await bcrypt.hash(password, 10);
        const newUser = new userModel({ name, email, password: hash });

        await newUser.save();

        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        //hm cookie ka use kyu krte hei?
        //cookie ka use krne se hm token ko client side p store kr sakte h, aur usko har request ke sath bhej sakte h, jisse hm user ko authenticate kr sakte h, aur uske baad hm usko access de sakte h protected routes ke liye
        //we are saving the token in the cookie so that we can access it.
        res.cookie('token', token);

        // delete password from the response
        //_doc.password is used to delete the password from the response, because we don't want to send the password to the client, even if it is hashed, it is a good practice to not send the password to the client.
        delete newUser._doc.password;
        // res.send({message: 'User registered successfully'});
        res.send({ token, newUser });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel
            .findOne({ email })
            .select('+password');

        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }


        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        //basically yeh password ko delete kr deta hei response se, kyuki hume password client ko send nhi krna chahiye, chahe wo hashed hi kyu na ho, ye ek achi practice hai ki password ko client ko na bheje.

        delete user._doc.password;

        res.cookie('token', token);

        res.send({ token, user });

    } catch (error) {

        res.status(500).json({ message: error.message });
    }

}

module.exports.logout = async (req, res) => {
    try {
        //pehle hm token ko cookie se le rhe h, aur usko blacklist me add kr rhe h, jisse hm check kr sakte h ki token blacklisted hai ya nahi, agar token blacklisted hai to hum user ko protected routes access karne se mana kar denge, aur uske baad hm cookie clear kr denge.

        const token = req.cookies.token;

        //create kyu use kr rahe hei?
        //create ka use krne se hm blacklist me token ko add kr sakte h

        //token blacklist kab ho sakta h?
        //token blacklist tab ho sakta h jab user logout kare, ya phir token expire ho jaye, ya phir token ko revoke kar diya jaye, jisse hm user ko protected routes access karne se mana kar denge.
        await blacklisttokenModel.create({ token });
        res.clearCookie('token');
        res.send({ message: 'User logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports.profile = async (req, res) => {
    try {
        res.send(req.user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports.acceptedRide = async (req, res) => {
    // Long polling: wait for 'ride-accepted' event
    rideEventEmitter.once('ride-accepted', (data) => {
        res.send(data);
    });

    // Set timeout for long polling (e.g., 30 seconds)
    setTimeout(() => {
        res.status(204).send();
    }, 50000);
}

subscribeToQueue('ride-accepted', async (msg) => {
    const data = JSON.parse(msg);
    rideEventEmitter.emit('ride-accepted', data);
});