//database and mongoose

//req.body.userId-- here userId should match schema

require('dotenv').config();

const PORT = process.env.PORT || 7777;
const dns=require('dns/promises');
dns.setServers(["8.8.8.8","1.1.1.1"])

require("./utils/cronJobs");
const express = require("express");
const connectDB=require("./config/database");
const cookieparser=require('cookie-parser');
const {validatesignup}=require('./utils/validation');
const cors = require('cors')
const app= express();
const http = require ('http')
const initializeSocket = require('./utils/socket');


app.set('trust proxy', 1);   // 👈 new line — trust Nginx as the single reverse proxy hop

// routes
const profileRouter =require("./routes/profile");
const requestRouter= require("./routes/request");
const authRouter = require("./routes/auth");
const userRouter = require("./routes/user");
const chatRouter = require('./routes/chat');



app.use(cors(
     {origin : "http://localhost:5173",
          credentials : true,
     }
));

app.use(express.json());  //convert json=>js obj
app.use(cookieparser());

app.use("/",authRouter);
app.use("/",profileRouter);
app.use("/",requestRouter);
app.use("/",userRouter);
app.use("/",chatRouter);


const server = http.createServer(app);
initializeSocket(server);

connectDB()
.then(()=>{
        console.log("database connected successfully");
        server.listen(PORT,()=>{
         console.log("server started");
    });
})
.catch((err)=>{
     console.error("database connection failed");
});