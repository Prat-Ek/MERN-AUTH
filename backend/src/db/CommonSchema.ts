import mongoose from "mongoose";

export const ImageSchema = new mongoose.Schema({

    name:String,
    path:String,
    size:Number,
    type: String,
    url:String,
}, {
    _id:false
})