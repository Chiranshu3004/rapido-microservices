const express = require('express')
//express-http-proxy ka use hum gateway server me karte h, jisse hum apne microservices ke endpoints ko gateway ke through access kar sakte h, aur gateway server par authentication, logging, rate limiting, etc jaise features add kar sakte h.
//we are installing package npm i express-http-proxy to use it in our project
const expressProxy = require('express-http-proxy')

const app = express()

//expressProxy kya karega koi bhi request jo /user se start hoti h usko http://localhost:3001 par forward karega, same as for caption and ride, jisse hum apne microservices ke endpoints ko gateway ke through access kar sakte h.

app.use('/user', expressProxy('http://localhost:3001'))
app.use('/captain', expressProxy('http://localhost:3002'))
app.use('/ride', expressProxy('http://localhost:3003'))


app.listen(3000, () => {
    console.log('Gateway server listening on port 3000')
})