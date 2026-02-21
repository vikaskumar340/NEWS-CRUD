import articleModel from '../../models/articleModel.js';
import categoryModel from '../../models/categoryModel.js'
import fs from "fs";
import path from 'path';
import {createError} from '../../utils/heper.js';


const articleList = async ( req, res, next) => {
    try {
        let role = req.session.role; 
        let whereQuery = {};
        if (role != "Superadmin") {
            whereQuery = {auther_id : req.session.userId};
        }

        let articles = await articleModel.find(whereQuery)
        .populate({
            path : "category_id",
            select: "name"
        })
        .populate({
            path : "auther_id",
            select : "username"
        });
        res.render('admin/articles', {articles , role, activeUrl:'article', errors: 0, title:'Article List'});
    }catch(err) {
        next(err);
    }
}

const addArticlePage = async (req, res, next) => {
    try{
        let categories = await categoryModel.find();
        let role    = req.session.role; 
        let errObj = null;
        if(req.session.errObj) {
            errObj = req.session.errObj;
            delete req.session.errObj;
        }
        res.render("admin/addArticle", {categories, errObj, activeUrl:'article', role});
    }catch(err) {
        next(err);
    }
}

const addArticle = async (req, res, next) => {
    try {
        let { originalname, mimetype, filename} = req.file;
        let {title, category, description, status} = req.body;
        // without diskstorage
        // let fileExt = path.extname(originalname);
        // let article_image = `${filename}${fileExt}`; 

        let article_image = `${filename}`;
        console.log({article_image, filename, originalname});
        // res.json({fileData: req.file});

        let createArticle = articleModel.create({title,category_id: category,status, article_image, description, auther_id: req.session.userId});
        if(!createArticle) {
            res.redirect("admin/add-article");
        }

        res.redirect('articles');
    }catch(err) {
        next(err);
    }

}

const editArticlePage = async (req, res, next) => {
    try {
        let id = req.params.id;
        const article = await articleModel.findById(id);
        if(!article) {
           return  next(createError('article not found', 404));
        }

        let role    = req.session.role; 
        let userId = req.session.userId;
        // if(!['Superadmin','Admin'].includes(role) && (article.auther_id !=  userId)) {
        //     return next(createError('Unauthorised', 401));
        // }

        let categories = await categoryModel.find();

        // return res.json({article, categories, activeUrl:'article', role });

        res.render("admin/editArticle", {article, categories, activeUrl:'article', role });
    }catch(err) {
        next(err);
    }
    
};

const updateArticle = async (req, res, next) => {
    try {
        let id  = req.params.id;
        const articleRow = await articleModel.findById(id);
        if(!articleRow) {
            return next(createError("Article not found", 404));
        } 

        let {title, category, description, status} = req.body;        
       
        // res.json({fileData: req.file});
        articleRow.title            = title || articleRow.title;
        articleRow.description      = description || articleRow.description;
        articleRow.status           = status || articleRow.status;
        articleRow.category_id         = category || articleRow.category;

        if (req.file) {
            let { originalname, mimetype, filename} = req.file;
            articleRow.article_image    = filename || articleRow.article_image;
        }
        let updated                 = await  articleRow.save();
        if(updated) 
        {
            return res.redirect("/admin/articles");
        }
        
        return res.redirect(`/admin/edit-article/${id}`);
        
    }catch(err) {
        next(err);
    }
}

// Delete User
const deleteArticle = async (req, res, next) => {
    try {
        let id      = req.params.id;
        let role    = req.session.role; 
        let userId  = req.session.userId; 
        let whereQuery = { _id : id};

        if ((role != "Superadmin")) {
            whereQuery = {_id: id, auther_id: userId};
        } 
        let deletedRow = await articleModel.findOneAndDelete(whereQuery)

        if(deletedRow) {
          return res.json({status:true, whereQuery});
        }
        res.json({status:'ERROR', msg : "Article not deleted..", whereQuery});

    }catch(err) {
        res.status(501).json({status:"ERROR", msg: err?.message});
    }
}

export {
    articleList,
    addArticlePage,
    addArticle,
    editArticlePage,
    updateArticle,
    deleteArticle
}