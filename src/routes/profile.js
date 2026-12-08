const express = require('express');
const {userAuth}=require("../middlewares/auth")
const {userLimiter}=require("../middlewares/rateLimiter")   // 👈 new import
const {validateProfileEditData}=require("../utils/validation")


const profileRouter = express.Router();

//profile view
profileRouter.get("/profile/view",userAuth,userLimiter,async(req,res)=>{    // 👈 userLimiter added
          try {
     const user = req.user;
     res.status(200).json(user);} //attached user used
     catch(err){
          res.status(400).send("error: " + err.message);
     }
     
}); 

//Profile update
profileRouter.patch("/profile/edit",userAuth,userLimiter,async(req,res)=>{   // 👈 userLimiter added
     try{
     if(!validateProfileEditData(req)){
          throw new Error("invalid edit request");
          }
          const logedinuser=req.user;  // attached user
          console.log(logedinuser);

          Object.keys(req.body).forEach(key => logedinuser[key] = req.body[key]);
          console.log(logedinuser);
          await logedinuser.save();

          res.send("profile updated successfully");
     }
     catch(err){
          res.status(400).send("error: " + err.message);
     }

     
})

module.exports= profileRouter;