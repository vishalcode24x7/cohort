const mongoose = require('mongoose')

function connectDB(){
    mongoose.connect("")
    .then(() => {
        console.log("MongoDB connected");
    })
    .catch((err) => {
        console.log("MongoDb connection error: ", err);
        
    })
}