import userModel from "./userModel.js";
import articleModel from "./articleModel.js";
import categoryModel from './categoryModel.js';


const categoryList = async () =>  {
    let uniqueCategory = await articleModel.distinct("category_id");
    let categories = await categoryModel.find({
        _id : { $in : uniqueCategory}
    });
    return categories; 
}

const getArticleList  = async (whereQuery = {}) => {
    let articles = await articleModel.find(whereQuery)
            .populate("category_id", {"name" : 1, "slug" : 1})
            .populate("auther_id", {"username" : 1}
    );
    return articles;
}

const getSingleArticle  = async (article_id) => {
    let article = await articleModel.findById(article_id)
            .populate("category_id", {"name" : 1, "slug" : 1})
            .populate("auther_id", {"username" : 1}
    );
    console.log({article});
    return article;
}



export {categoryList, getArticleList, getSingleArticle};
