const mongoose = require('mongoose');

mongoose.connect("mongodb://localhost:27017/socialapp")
.then(()=> console.log("mongodb connected.."))
.catch(err=> console.error("connection err: ", err));


const userSchema = mongoose.Schema({
    name: String,
    username:String,
    password:String,
    email:String,
    age:Number,
    post:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"post"
        }
    ]
});

module.exports = mongoose.model("user", userSchema);