const jwt = require('jsonwebtoken');
const captainModel = require('../models/captain.model');
const blacklisttokenModel = require('../models/blacklisttoken.model');


module.exports.captainAuth = async (req, res, next) => {
    try {
        //same as userAuth middleware, yaha pe bhi hum token ko cookies se ya headers se extract kar rahe hai, phir usko blacklist me check kar rahe hai, agar token blacklist me hai to unauthorized response bhej rahe hai, agar token valid hai to usko decode kar ke captain ke id ko extract kar rahe hai, phir us id se captain ke data ko database se fetch kar rahe hai, agar captain exist karta hai to usko req.captain me store kar ke next() call kar rahe hai, jisse next middleware ya controller function execute ho sake.
        const token = req.cookies.token || req.headers.authorization.split(' ')[ 1 ];

        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const isBlacklisted = await blacklisttokenModel.find({ token });

        if (isBlacklisted.length) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const captain = await captainModel.findById(decoded.id);

        if (!captain) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        req.captain = captain;

        next();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}