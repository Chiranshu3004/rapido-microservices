const express = require('express');
const router = express.Router();
const captainController = require('../controllers/captain.controller');
const authMiddleware = require('../middleware/authMiddleWare');


router.post('/register', captainController.register);
router.post('/login', captainController.login);
router.get('/logout', captainController.logout);
router.get('/profile', authMiddleware.captainAuth, captainController.profile);
//above 4 functionalities are same as user service

//toggle availability ka use hum captain ke availability status ko toggle karne ke liye karenge, jisse captain apne aap ko available ya unavailable set kar sakta hai.
//toggle availability mei hm captainAuth middleware ka use karenge jisse sirf authenticated captain hi apne availability status ko toggle kar sake.

//patch method ka use hum isliye karte hai kyunki hm captain ke availability status ko update kar rahe hai, aur REST API design principles ke according hum update operation ke liye patch method ka use karte hai.
router.patch('/toggle-availability', authMiddleware.captainAuth, captainController.toggleAvailability);
router.get('/new-ride', authMiddleware.captainAuth, captainController.waitForNewRide);


module.exports = router;