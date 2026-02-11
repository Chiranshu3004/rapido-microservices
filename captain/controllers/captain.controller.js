const captainModel = require('../models/captain.model');
const blacklisttokenModel = require('../models/blacklisttoken.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { subscribeToQueue } = require('../service/rabbit')

const pendingRequests = [];

module.exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const captain = await captainModel.findOne({ email });

        if (captain) {
            return res.status(400).json({ message: 'captain already exists' });
        }

        const hash = await bcrypt.hash(password, 10);
        const newcaptain = new captainModel({ name, email, password: hash });

        await newcaptain.save();

        const token = jwt.sign({ id: newcaptain._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.cookie('token', token);

        delete newcaptain._doc.password;

        res.send({ token, newcaptain });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports.login = async (req, res) => {
    try {
        
        const { email, password } = req.body;
        const captain = await captainModel
            .findOne({ email })
            //select('+password') ka use hum kyu krte hei?
            //by default password field ko humne select:false kiya hai apne schema me, jisse jab bhi hum captainModel se data fetch karte hai to password field include nahi hota, lekin login ke case me hume password field ki zarurat hoti hai taaki hum user ke entered password ko database me stored hashed password se compare kar sake, isliye hum select('+password') ka use karte hai jisse password field ko explicitly include kar sake.
            //+password ka matlab hai ki hum password field ko include karna chahte hai, chahe wo schema me select:false kyu na ho, isse hume password field mil jayega jisse hum password comparison kar sake.
            .select('+password');

        if (!captain) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, captain.password);

        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }


        const token = jwt.sign({ id: captain._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        delete captain._doc.password;

        res.cookie('token', token);

        res.send({ token, captain });

    } catch (error) {

        res.status(500).json({ message: error.message });
    }

}

module.exports.logout = async (req, res) => {
    try {
        const token = req.cookies.token;
        await blacklisttokenModel.create({ token });
        res.clearCookie('token');
        res.send({ message: 'captain logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports.profile = async (req, res) => {
    try {
        res.send(req.captain);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
}

module.exports.toggleAvailability = async (req, res) => {
    try {
        //yaha pe hmne await captainModel.findById(req.captain._id) kiya hai jisse hm currently logged in captain ke data ko fetch kar sake, phir uske isAvailable field ko toggle kar diya hai, aur finally usko save kar diya hai, jisse captain apne aap ko available ya unavailable set kar sakta hai.
        const captain = await captainModel.findById(req.captain._id);
        captain.isAvailable = !captain.isAvailable;
        await captain.save();
        res.send(captain);
    } catch (error) {

        res.status(500).json({ message: error.message });
    }
}

//long polling kya hoti hei?
//long polling ek technique hoti hei jisme client server ko request bhejta hei, aur server us request ko turant respond nahi karta, balki us request ko pending state me rakh leta hei jab tak ki koi naya data available na ho jaye, ya phir timeout na ho jaye. is technique ka use hum real-time applications me karte hei jaha hume server se turant updates chahiye hote hei, jaise ki chat applications, notifications, etc. long polling me client ek request bhejta hei, aur server us request ko hold kar leta hei jab tak ki koi naya data available na ho jaye, aur jab naya data available ho jata hei to server us request ka response bhej deta hei, aur client turant us response ko receive kar leta hei. isse client ko real-time updates milte hei bina baar baar server ko poll kiye.
module.exports.waitForNewRide = async (req, res) => {
    // Set timeout for long polling (e.g., 30 seconds)
    req.setTimeout(30000, () => {
        res.status(204).end(); // No Content
    });

    // Add the response object to the pendingRequests array
    pendingRequests.push(res);
};

subscribeToQueue("new-ride", (data) => {
    const rideData = JSON.parse(data);

    // Send the new ride data to all pending requests
    pendingRequests.forEach(res => {
        res.json(rideData);
    });

    // Clear the pending requests
    pendingRequests.length = 0;
});