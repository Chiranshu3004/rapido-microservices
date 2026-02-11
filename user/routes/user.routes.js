const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middleware/authMiddleware');


router.post('/register', userController.register);
router.post('/login', userController.login);
router.get('/logout', userController.logout);

//middleware kya krta hei?
//middleware ek function hota h jo request aur response ke beech me execute hota h, aur uska use hum authentication, authorization, logging, error handling, etc ke liye karte h. Middleware ko hum route ke sath use karte h, jisse hum route ko protect kar sakte h, ya phir route ke sath kuch additional functionality add kar sakte h.

//authMiddleware.userAuth ka use hum profile route ko protect karne ke liye kar rahe h, jisse sirf authenticated users hi us route ko access kar sakte h. userAuth middleware cookie me token check karega aur usko verify karega, agar token valid h to user ko profile route access karne dega, otherwise unauthorized error return karega.

router.get('/profile', authMiddleware.userAuth, userController.profile);
router.get('/accepted-ride',authMiddleware.userAuth, userController.acceptedRide);

module.exports = router;