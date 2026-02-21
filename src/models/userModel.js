import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
const userSchema = new mongoose.Schema({
    username: {
        type:"String",
        required:true,
        unique:true
    },
    email: {
        type:"String",
        required:true,
        unique:true,
    },
    password: {
        type:"String",
        required:true,
    },
    role: {
        type:"String",
        enum : ['Superadmin','Admin', 'Author'],
        required:true
    }
    }, 
    {
        timestamps :  true
    }
);



const userModel = mongoose.model('users', userSchema);

export default userModel;