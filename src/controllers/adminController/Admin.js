import userModel from "../../models/userModel.js";
import articleModel from '../../models/articleModel.js';
import bcrypt from 'bcrypt';
import {createError} from '../../utils/heper.js';
import { validationResult } from "express-validator";

const loginPage = async(req, res) => {
    res.render("admin/login", {layout:false, errors: 0 });
}

const adminLogin = async( req, res, next) => {
    try {
        const {username, password} = req.body;
        const valdiationError = validationResult(req);
        if(!valdiationError.isEmpty()) {
            
            return  res.render(
                "admin/login",
                {
                    layout:false,
                    errors : valdiationError.array()
                }
            );
        }
       
    
        let userRow = await userModel.findOne({username});
        if(!userRow) {
            return res.redirect("/admin/login")
        }

        let verifyPassword = await bcrypt.compare(password, userRow.password);

        if(!verifyPassword) {
            return res.redirect("/admin/login?error=invalid_password");
        }

        let {role, email, _id} = userRow;

        req.session.role = role;
        req.session.username = username;
        req.session.email = email;
        req.session.userId = _id.toString();           
        res.redirect("/admin/dashboard");
    }catch(err) {
        res.status(501).json({status:"ERROR", msg :  err?.message});
    }
}

const logout = async (req, res) => {
    req.session.destroy();
    res.redirect('/admin/login');
}

const dashboard = async (req, res, next) => {
    try {
        let whereClause = {};
        let role = req.session.role;
         
        if (!['Admin', 'Superadmin'].includes(role)) {
            whereClause = {auther_id : req.session.userId};
        }
        let articleCount = await articleModel.countDocuments(whereClause);
        let userCount = await userModel.countDocuments();
        let autherCount = await userModel.countDocuments({role:'Author'});
        res.render("admin/dashboard", {activeUrl:'dashboard', role, articleCount, autherCount, userCount });
    }catch(err) {
        next(err);
    }
}


export {loginPage, adminLogin, dashboard, logout};