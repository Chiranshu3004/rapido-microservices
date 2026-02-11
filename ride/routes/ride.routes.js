const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const rideController = require('../controller/ride.controller')

//ek ride tabhi create ho jab user authenticated ho, isliye hum userAuth middleware ko createRide route par use kar rahe h, jisse sirf authenticated user hi ride create kar sake
//jab user ride create karega to uski details jaise pickup location, destination, etc ride service ke database me save ho jayegi, aur ride ki status 'requested' set ho jayegi, jisse captain dekh sake ki ek nayi ride request aayi hai.
router.post('/create-ride', authMiddleware.userAuth, rideController.createRide)
router.put('/accept-ride',authMiddleware.captainAuth, rideController.acceptRide)


module.exports = router;