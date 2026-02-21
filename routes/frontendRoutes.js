import express from 'express';
import mongosse from 'mongoose';
import { categoryList, getArticleList, getSingleArticle } from '../src/models/frontendModel.js';
import categoryModel from '../src/models/categoryModel.js';
import userModel from '../src/models/userModel.js';
import { commonDetails, paginationOnModel } from '../src/utils/frontendHelper.js';
import articleModel from '../src/models/articleModel.js';
import { populate } from 'dotenv';
const router = express.Router();

router.use(commonDetails);

router.get("/", async (req, res) => {
    try {
        let articleData = await paginationOnModel(
        articleModel, 
        {}, 
        req.query, 
        {
            populate : [
                {path:'category_id', select : {name : 1}},
                {path:'auther_id', select : {username : 1}}
            ]
        }
        );
        // res.json({query:req.query, articleData});
        res.render("frontend/index", {query:req.query, articleData});
    }catch(err) {
        res.json({status:'Fail', msg: err?.message || 'something went wrong'});
    }
});

router.get("/single/:id", async (req, res) => {
    try {
            let article_id = req.params.id;
            if (!mongosse.Types.ObjectId.isValid(article_id)) {
                return res.json({err:"invalid id"});
            }

            let diticntCategory = await categoryList();
            let singleArticle = await getSingleArticle(article_id);
            // res.json({singleArticle});
            res.render("frontend/single", {diticntCategory, singleArticle});
        }catch(err) {
            console.log(err);
        }
});


router.get("/category/:slug", async (req, res ) => {
    try {
        let slug = req.params.slug;
        let categoryRow = await categoryModel.findOne({slug});

        if(!categoryRow) {
            return res.json({err:'category not find'});
        }
        let whereQuery =  {category_id : categoryRow._id};
        let articleData = await paginationOnModel(
                        articleModel, 
                        whereQuery, 
                        req.query, 
                        {
                            populate : [
                                {path:'category_id', select : {name : 1}},
                                {path:'auther_id', select : {username : 1}}
                            ]
                        }
        );
        
        res.render("frontend/category_news", {query:req.query, articleData, category : categoryRow,});

    }catch(err) {
        res.json({err  : err?.message});
    }
});

router.get("/author/:id", async (req, res ) => {
    try {
        let author_id = req.params.id;
        let authorRow = await userModel.findById(author_id);

        if(!authorRow) {
            return res.json({err:'Author not find'});
        }

        let whereQuery =  {auther_id : author_id};

        let articleData = await paginationOnModel(
                        articleModel, 
                        whereQuery, 
                        req.query, 
                        {
                            populate : [
                                {path:'category_id', select : {name : 1}},
                                {path:'auther_id', select : {username : 1}}
                            ]
                        }
        );
         
        res.render("frontend/author_news",  {query:req.query, articleData, author: authorRow });
    }catch(err) {
        res.json({err  : err?.message});
    }
});

router.get("/search-url", async (req, res, next ) => {
    try {
        let searchQuery = {}
        let search = req.query?.search || '';
        if (search) {
            searchQuery = {
                    $or : [
                        { title :  { $regex : search , $options : "i"}},
                        { description :  { $regex : search , $options : "i"}},
                    ]
                };
        }

        let articleData = await paginationOnModel(
        articleModel, 
        searchQuery, 
        req.query, 
        {
            populate : [
                {path:'category_id', select : {name : 1}},
                {path:'auther_id', select : {username : 1}}
            ]
        }
        );
        
        res.render("frontend/search_news", {query:req.query, articleData,  search });

    }catch(err) {
        console.log({err});
        res.json({err});
    }
});


router.get("/about", async (req, res) => {
    let {query} = req;
    let params = new URLSearchParams(query);
    params.set(page, 1);
    console.log(query);
    let resultData = await paginationOnModel(
        articleModel, 
        {}, 
        req.query, 
        {
            populate : [
                {path:'category_id', select : {name : 1}},
                {path:'auther_id', select : {username : 1}}
            ]
        }
    );
    res.json({sts:'test',resultData});
});

router.get('/test-compress', async (req, res) => {
    // res.send('this is  a long test text'.repeat(50000));
    let news = await articleModel.find();
    res.json({news});
})

export default router;