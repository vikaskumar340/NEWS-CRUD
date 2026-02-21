import express from 'express';
import userModel from '../src/models/userModel.js';
import {isLoggedin, isSuperAdmin} from '../src/middleware/isLoggedin.js';
import bcrypt from 'bcrypt';
import multer from "multer";
import { loginPage, adminLogin , dashboard, logout} from '../src/controllers/adminController/Admin.js';
import { addCategoryPage, categoryList, addCategory, editCategoryPage, updateCategory, deleteCategory } from '../src/controllers/adminController/Category.js';
import { addUser, addUserPage, deleteUser, editUserPage, settingAddUpdate, settingPage, updateUser, userList } from '../src/controllers/adminController/User.js';
import { addArticle, addArticlePage, articleList, deleteArticle, editArticlePage, updateArticle } from '../src/controllers/adminController/Article.js';
import path from 'path';
import { loginValidation, categoryValidation,userValidation, userUpdateValdiation, articleValidation } from '../src/middleware/formValidations.js';

const dirPath = path.resolve();
const router  = express();
const folderPath = path.join(dirPath,"/src/public/uploads");

const adminRoutes = express.Router();

const storage = multer.diskStorage({
    destination: function( req, file, cb) {
        cb(null, `${folderPath}`)
    },
    filename: function(req, file , cb) {
        const ext = path.extname(file.originalname);
        const uniqueFileName = Date.now() + '-' +Math.round(Math.random() * 1e9);
        cb(null, `${uniqueFileName}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
    let allowedTypes = ['image/jpeg','image/jpg', 'image/png'];
    if(allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    }else {
        cb(new Error(`Only ${allowedTypes.join(" , ")} allowed.`));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 1024 * 1014 * 5
    }
});

// to make admin  
const makeAdmin = async () => {
    try {
        let superAdminExist = await userModel.findOne({username:'superadmin'});
        if(!superAdminExist) {
            const hashPassword = await bcrypt.hash("Admin@1234", 10);
            const makeAdmin = await userModel.create( {
                username:'superadmin',
                email:'superadmintst@gmail.com',
                password:hashPassword,
                role:'Superadmin'
            });
            if(makeAdmin) {
                console.log("Superadmin created");
            }else {
                console.log("Superadmin not created");
            }
        }else {
            console.log("Superadmin already exist");
        }
    }catch(err) {
        console.log(err);
    }
}
makeAdmin();

adminRoutes.get("/login", loginPage);
adminRoutes.get("/logout", logout);
adminRoutes.post("/login", loginValidation , adminLogin);
adminRoutes.get("/dashboard", isLoggedin,dashboard);

// category Routes
adminRoutes.get("/category",isLoggedin, categoryList);
adminRoutes.get("/add-category", isLoggedin, isSuperAdmin , addCategoryPage);
adminRoutes.post("/category",isLoggedin, categoryValidation,  addCategory);
adminRoutes.get("/edit-category/:id", isLoggedin,editCategoryPage);
adminRoutes.post("/update-category/:id", isLoggedin, categoryValidation, updateCategory);
adminRoutes.get("/delete-category/:id", isLoggedin, isSuperAdmin, deleteCategory);

// article Routes
adminRoutes.get("/articles",isLoggedin, articleList);
adminRoutes.get("/add-article", isLoggedin,  addArticlePage);
adminRoutes.post("/add-article",isLoggedin, articleValidation , upload.single('article_image') , addArticle);
adminRoutes.get("/edit-article/:id", isLoggedin,  editArticlePage);
adminRoutes.post("/update-article/:id", isLoggedin, articleValidation, upload.single('article_image'), updateArticle);
adminRoutes.delete("/delete-article/:id", isLoggedin, deleteArticle);

// User routes
adminRoutes.get("/users",isLoggedin ,isSuperAdmin ,userList);
adminRoutes.get("/add-user", isLoggedin,  isSuperAdmin, addUserPage);
adminRoutes.post("/add-user", isLoggedin, isSuperAdmin, userValidation, addUser);
adminRoutes.get("/edit-user/:id", isLoggedin, isSuperAdmin, editUserPage);
adminRoutes.post("/update-user/:id", isLoggedin, isSuperAdmin, userUpdateValdiation, updateUser);
adminRoutes.delete("/delete-user/:id", isLoggedin, isSuperAdmin, deleteUser);

// Settings routes 
adminRoutes.get('/settings', isLoggedin, isSuperAdmin, settingPage);
adminRoutes.post('/settings', isLoggedin, isSuperAdmin, upload.single("logo"), settingAddUpdate);

// 404 route for admin
adminRoutes.use((req, res, next) => {
    // res.json({msg :'Page not found'});
    res.render('admin/404', {activeUrl : 'dashboard', role: req.session.role, message:` ${req.url} not found `});
});

adminRoutes.use(isLoggedin, (err, req, res, next) => {
    let status = err?.status || 500;
    
    res.status(status).render(`admin/500`, 
        {
        activeUrl : 'dashboard', 
        role: req.session.role, 
        message: err?.message || 'Something went wrong',
        status
     });
});



export default adminRoutes;