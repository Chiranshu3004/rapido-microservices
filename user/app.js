// dotenv is used to load environment variables from a .env file into process.env. This allows us to keep sensitive information like database connection strings and secret keys out of our codebase and instead store them in a separate file that can be easily ignored by version control systems.
// we are installing package npm i dotenv to use it in our project
const dotenv = require('dotenv')
dotenv.config()
const express = require('express')
const app = express()
const connect = require('./db/db')
connect()
const userRoutes = require('./routes/user.routes')
// cookie-parser is a middleware that parses cookies attached to the client request object. It populates the req.cookies object with the cookies sent by the client. This is useful for handling authentication tokens stored in cookies, allowing us to easily access and manage them in our routes and controllers.
// we are installing package npm i cookie-parser to use it in our project
const cookieParser = require('cookie-parser')
const rabbitMq = require('./service/rabbit')

rabbitMq.connect()


app.use(express.json())
app.use(express.urlencoded({ extended: true }))
//cookieParser data ko aache se read kr ske isliye use krte h, aur uske baad hm usko req.cookies me access kr sakte h, jisse hm user ko authenticate kr sakte h protected routes ke liye
app.use(cookieParser())


app.use('/', userRoutes)

module.exports = app