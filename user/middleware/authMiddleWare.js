const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');

//blacklisttokenModel ka use blacklisted tokens ko store karne ke liye kiya jata hai, jisse hum check kar sakte hai ki token blacklisted hai ya nahi, agar token blacklisted hai to hum user ko protected routes access karne se mana kar denge.

const blacklisttokenModel = require('../models/blacklisttoken.model');


module.exports.userAuth = async (req, res, next) => {
    //pehle hm token ko cookie se le rhe h, agr cookie me token nhi mila to authorization header se le rhe h
    try {
        const token = req.cookies.token || req.headers.authorization.split(' ')[ 1 ];

        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        //blacklisttokenmodel isliye use kar rahe h kyuki hm check karna chahte h ki token blacklisted to nhi hai mtlb kahi hmne uss user ko logout to nhi kiya hai, ya phir token expire to nhi ho gaya hai, jisse hm user ko protected routes access karne se mana kar denge.
        const isBlacklisted = await blacklisttokenModel.find({ token });

        if (isBlacklisted.length) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        //jwt.verify token ko verify krta h, agr token valid h to decoded me token ka data aajayega, agr token invalid h to error throw karega
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userModel.findById(decoded.id);

        if (!user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        req.user = user;

        //agr token valid h to next() call krke user ko protected route access karne de denge
        next();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}