const express=require("express");
const bcrypt = require('bcrypt');
const {validatesignup}=require('../utils/validation');
const User=require("../model/user");
const {userAuth} = require("../middlewares/auth")
const {authLimiter} = require("../middlewares/rateLimiter")   // 👈 new import




const authRouter = express.Router();

//sign up - adding user to db
authRouter.post("/signup", authLimiter, async (req,res)=>{     // 👈 authLimiter added

     try{
          //validation
     validatesignup(req);

      const{firstName,lastName,emailID,password}=req.body;
     //encryption
          const passwordHash=await bcrypt.hash(password,10);

     //create new instance of user model
      const user=new User({firstName,lastName,emailID,password:passwordHash});
      
    const savedUser = await user.save();
    const token = await savedUser.getJWT()
          //Add Tooken to cookies and send back to user
          res.cookie("token",token);
     res.status(201).json({message:"user added successfully",data:savedUser});
     }
     catch(err){
          res.status(400).send("error: user not added : " + err.message);
     }
     
});

//LogIn
authRouter.post("/Login", authLimiter, async(req,res) =>{      // 👈 authLimiter added
     try{
          const {emailID,password}=req.body;
         const user = await User.findOne({emailID:emailID}).select("+password") ;
         if(!user){
          throw new Error("invalid credentials");
         }
         const ispasswordValid = await bcrypt.compare(password,user.password);
         if(ispasswordValid){

               const token = await user.getJWT()
          //Add Tooken to cookies and send back to user
          res.cookie("token", token, {
          httpOnly: true,
          secure: true,
          sameSite: "strict",
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000) 
          });
     
          res.status(200).json(user);
         }
         else{
          throw new Error("invalid credentials");
         }
     
     }
     catch(err){
           res.status(400).json({ message: err.message });
     }

});

//Logout
authRouter.post("/Logout",async(req,res)=>{
    res.cookie("token",null,{ expires : new Date(Date.now()) });
    
    res.send("Loged out successfully");
});

module.exports = authRouter;