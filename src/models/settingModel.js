import mongoose from 'mongoose';
const settingSchema = new mongoose.Schema({
    web_title : {
        type:"String",
        required:true
    },
    logo: {
        type:"String"
    },
    footer_description : {
        type:"String"
    }
}, {
    timestamps : true
});

const settingModel = mongoose.model("setting", settingSchema);
export default settingModel;
