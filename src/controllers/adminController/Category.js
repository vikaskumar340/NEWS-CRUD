import categoryModel from "../../models/categoryModel.js";
import articleModel from "../../models/articleModel.js";
import mongoose from "mongoose";
import { createError } from "../../utils/heper.js";
import { validationResult } from "express-validator";
const LIMIT  = 2
const categoryList = async(req, res , next) => {
    try {
        let role    = req.session.role; 

        let options = {
            page: req.query?.page || 1,
            limit : LIMIT
        };


        let categoryWithPagination = await categoryModel.paginate({}, options);
       
        let categories = categoryWithPagination.docs;

        let {totalDocs,totalPages,pagingCounter,hasPrevPage,hasNextPage,prevPage,nextPage, page} = categoryWithPagination
        console.log({nextPage,hasNextPage})
        res.render("admin/categories" , {
            categories, 
            activeUrl:'category', 
            role, 
            errors: 0 ,
            totalDocs,totalPages,pagingCounter,hasPrevPage,hasNextPage,prevPage,nextPage, page,
            
            }
        );
    }catch(err) {
        next(err);
    }
    
}

const addCategoryPage = async (req, res , next) => {
    try {
        res.render("admin/addCategory", {activeUrl:'category', role : req.session.role, errors: 0 });
    }catch(err) {
        next(err);
    }
    
}

const addCategory = async (req, res, next) => {
    try {
        let {name, status} = req.body;
        let role = req.session.role;
        let isExist = await categoryModel.findOne({name});
        if(isExist) {
            res.redirect("/admin/add-category?err=already_exist");
        }

        let errors  = validationResult(req);
        if(!errors.isEmpty()) {             
            return  res.render("admin/addCategory" , { activeUrl:'category', role, errors: errors.array() });
        }


        let userID  = new mongoose.Types.ObjectId(req.session.userId);
        let createdBy = userID;
        let saved = categoryModel.create({name, status, createdBy});
        if(saved) {
            res.redirect("/admin/category?msg=save");
        }else{
            res.redirect("/admin/add-category?msg=not_saved");
        }
    }catch(err) {
        next(err);
    }
}

const editCategoryPage = async(req, res, next) => {
    try {
        let cateId = req.params.id;
        let category = await categoryModel.findById(cateId);
        res.render("admin/updateCategory", {categoryRow : category, activeUrl:'category', role:req.session.role, errors: 0 });
    }catch(err) {
        next(err);
    }
}

const updateCategory = async (req, res, next) => {
    try {
        let cateId = req.params.id;
        let {name, status} = req.body;

        let category = await categoryModel.findById(cateId);
        if(! category) {
            return next(createError("Category not found ", 404));
        }

        let errors  = validationResult(req);
        if(!errors.isEmpty()) { 
            return res.render("admin/updateCategory", {categoryRow : category, activeUrl:'category', role:req.session.role, errors: errors.array() });
         }


        category.name = name;
        category.status = status;
        let updated = await category.save();
        if(updated) {
            return res.redirect("/admin/category");
        }else {
            return res.redirect(`/admin/edit-category/${cateId}`);
        }
    }catch(err) {
        next(err);
    }
}

const deleteCategory = async (req, res, next) => {
    try {
        let cateId = req.params.id;

        let category = await categoryModel.findById(cateId);
        if (!category) {
            return res.redirect("/admin/category?err=no category found");
        }

        let article = await articleModel.findOne({category_id : cateId});
        if (article) {
            return res.redirect("/admin/category?err=category_associates_with_artilcle");
        }

        await category.deleteOne(); // await categoryModel.findByIdAndDelete(cateId);
        
        res.redirect("/admin/category");
        
    }catch(err) {
            res.status(501).json( {status:'ERROR', msg : err?.message});
    }
}


export {
    categoryList, 
    addCategoryPage, 
    addCategory, 
    editCategoryPage, 
    updateCategory,
    deleteCategory
};