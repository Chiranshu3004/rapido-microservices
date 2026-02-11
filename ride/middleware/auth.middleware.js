const jwt = require('jsonwebtoken');
//axios ka use hum apne microservices ke beech communication ke liye karte h, jisse hum apne microservices ke endpoints ko gateway ke through access kar sakte h... for an example iss case mei userAuth middleware mei hum user profile ke endpoint ko access kar rahe h, same as for captainAuth middleware mei hum captain profile ke endpoint ko access kar rahe h kyuki user and captain dono ki details hme ride service mei chahiye hoti h, jisse hum ride create kar sake aur ride accept kar sake lekin yeh dono endpoints ride folder ke andar nahi h, yeh dono endpoints user and captain folder ke andar h, to hum axios ka use karke in endpoints ko access kar rahe h.
const axios = require('axios');


module.exports.userAuth = async (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.authorization.split(' ')[ 1 ];
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        //ab hum user profile ke endpoint ko access kar rahe h, kyuki user ki details hme ride service mei chahiye hoti h, jisse hum ride create kar sake.
        const response = await axios.get(`${process.env.BASE_URL}/user/profile`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        const user = response.data;

        if (!user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        req.user = user;

        next();

    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports.captainAuth = async (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.authorization.split(' ')[ 1 ];
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const response = await axios.get(`${process.env.BASE_URL}/captain/profile`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        const captain = response.data;

        if (!captain) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        req.captain = captain;

        next();

    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
}