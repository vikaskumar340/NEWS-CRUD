import mongoose from 'mongoose'
import dotenv from 'dotenv';
dotenv.config();


const connectDB = () => { 
        // process.env.MONGODB_URI // `mongodb://localhost:27017/yahoobabacms`
        mongoose.connect(process.env.MONGODB_URI)
        .then(() => {
                console.log("DB Connected")
        }).catch((err) => {
            console.log(`Error in connect DB ${err}`)
        });
};

export default connectDB;        