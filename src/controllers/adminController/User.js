import userModel from "../../models/userModel.js";
import settingModel from "../../models/settingModel.js";
import articleModel from "../../models/articleModel.js"
import bcrypt from 'bcrypt';

import { createError } from "../../utils/heper.js";
const userList = async ( req, res , next) => {
    try {
        let role    = req.session.role; 
        let users = await userModel.find();
        res.render('admin/users', {users, activeUrl:'users', role});
    }catch(err) {
        next();
    }
}

const addUserPage = async (req, res , next) => {
    let role    = req.session.role; 
    res.render("admin/addUser", {activeUrl:'users', role});
}

const addUser = async (req, res , next) => {
    try {
        let {username, email, password, role}  = req.body;
        let hashPassword = await bcrypt.hash(password, 10);
        let created = await userModel.create({username, email, password:hashPassword, role});
        if(created) {
           return res.redirect('/admin/users?msg=user_added');
        }
        next(createError('User not added ', 500));
    }catch(err) {
       next();
    }

}

const editUserPage = async (req, res , next) => {
    try {
        let id = req.params.id;
        const userRow = await userModel.findById(id);
        if(!userRow) {
           return next(createError('User not found', 404));
        }
        res.render("admin/editUser", {user: userRow, activeUrl: 'users', role: req.session.role});
    }catch(err) {
        next();
    } 
};

const updateUser = async (req, res , next) => {
    try {
        let id  = req.params.id;
        const userRow = await userModel.findById(id);
        if(!userRow) {
            next(createError('User not found', 404));
        } 

        let {username, email, password, role } = req.body;
        userRow.email = email || userRow.email;
        userRow.role = role || userRow.role;

        if (password) {
            let hashPassword = await bcrypt.hash(password, 10);
            userRow.password = hashPassword;
        }

        let saved = userRow.save();
        if(saved) {
            res.redirect("/admin/users");
        }else {
            next(createError('User detail not updated', 501));
        }
    }catch(err) {
        next();
    }
}

// Delete User
const deleteUser = async (req, res , next) => {
    try {
        let id = req.params.id;
        let role = req.session.role;
        if(!['Superadmin'].includes(role)) {
            return res.status(401).json({status:"ERROR", msg : 'Unauthorised'});
        }

        let userRow = await userModel.findById(id);
        if (!userRow) {
            return res.status(404).json({status:"ERROR", message:"User not found"});
        }

        let hasArticle = await articleModel.findOne({auther_id: id});
        if (hasArticle) {
            return res.status(404).json({status:"ERROR", message:"User associates with article. User not deleted."});
        }

        // await userRow.deleteOne();
        return res.json({status:true,message:"User deleted", hasArticle});
        

    }catch(err) {
        res.status(501).json({status:"ERROR", msg: err?.message});
    }
}

const settingPage = async ( req, res , next) => {
    try {
        let existingSetting = await settingModel.findOne();
        if(!existingSetting) {
            existingSetting = {web_title : '', footer_description : "", logo : ""};
        }
        console.log({existingSetting})
        res.render("admin/settings" , {role : req.session.role, existingSetting, activeUrl:'settings'});
    }catch(err) {
        next(err);
    }
}

// add / update setting 
const settingAddUpdate = async (req, res , next) => {
    try {
        // res.json({forMdata: req.body, fileData: req.file});
        let logoPath = "";
        
        let existingSetting = await settingModel.findOne();
        if (existingSetting ) {
            logoPath = existingSetting.logo;
        }

        if (req.file) {
            let {filename} = req.file;
            logoPath = filename;
        }

        let  {web_title, footer_description} = req.body;
        let addUpdate = await settingModel.findOneAndUpdate( 
            {}, 
            {$set : {web_title, footer_description, logo : logoPath }},
            {
                new : true,
                upsert :  true
            }
        );
        if(addUpdate) {
                return res.redirect("/admin/settings");
        }
        res.json({status: "ERROR", msg : "not created or updated"});
    }catch(err) {
        next(err);
    }
}


export {
    userList,
    addUserPage,
    addUser,
    editUserPage,
    updateUser,
    deleteUser,
    settingPage,
    settingAddUpdate
}