const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const cookieParser = require('cookie-parser');
const multer = require('multer');

const userModel = require('./models/user');
const postModel = require('./models/post');

const app = express();
const secret = "secret";
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
    res.send("homePage...");
})

app.post("/register", async (req, res) => {
    let { email, password, age, name } = req.body;
    let user = await userModel.findOne({ "email": email });
    if (user) {
        return res.send("user exist already!");
    }
    bcrypt.genSalt(10, (err, salt) => {
        bcrypt.hash(password, salt, async (err, hash) => {
            let createUser = await userModel.create({
                email,
                name,
                password: hash,
                age,
            });

            let token = jwt.sign({ email: email }, secret);
            res.cookie("token", token);

            res.redirect("/");
        });
    });
})

app.post("/logout", (req, res) => {
    console.log(req.cookies.token);
    if (req.cookies.token != "") {
        res.cookie("token", "");
        res.redirect("/");
    }
    res.send("already logged out!");

})

app.post("/login", async (req, res) => {

    let { email, password } = req.body;

    let user = await userModel.findOne({ "email": email });
    if (!user) {
        res.redirect("/register");
    }

    bcrypt.compare(password, user.password, (err, result) => {
        if (result) {

            let token = jwt.sign({ email: email }, secret);
            res.cookie("token", token);

            return res.send("user logged in");
        }
        res.send("incorrect credintial...");
    })
});

app.post("/profile", isLoggedIn, async (req,res)=>{
    // res.send(`welcome : ${req.user.email} Profile page`);

       let user=await userModel.findOne({"email":  req.user.email})
                    .populate("post");
      let data= user?.post?.map(p=>({content: p.content}));

       return res.send({
        "posts": data
       });
});

app.post("/:userid/post",isLoggedIn,async (req,res)=>{
        let user=await userModel.findOne( {"email": req.user.email}  );
        let {content}=req.body;

      let postdata=await  postModel.create({
            user:user._id,
            content
        });
        res.send(
            {
                "message": "content is posted",
                "content": content
            }
            );

             user.post.push(postdata._id);
             await user.save();
             res.redirect("/profile");

});

app.post("/like/:id", isLoggedIn, async (req,res)=>{
    // res.send(`welcome : ${req.user.email} Profile page`);

       let post=await postModel.findOne({"_id":  req.params.id})
                    .populate("user");

                    if(post.likes.indexOf(req.user.userid)===-1){
                        post.likes.push(req.user.userid);
                    }else{
                        post.likes.slice(post.likes.indexOf(req.user.userid),1);
                    }
       
        await post.save();
        res.send(post.likes.length);
      //  res.redirect("/profile");
       
});





function isLoggedIn(req,res,next){
    if(req.cookies.token===""){
        return   res.send("Please login first!...");;
    }
    else{

        
        let data= jwt.verify(req.cookies.token, secret);
        req.user=data;
    }
    next();
   
}


app.listen(3000, (req, res) => {
    console.log("server is running on port: 3000");
})