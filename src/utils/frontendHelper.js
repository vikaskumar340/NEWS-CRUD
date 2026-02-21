import articleModel from '../models/articleModel.js';
import categoryModel from '../models/categoryModel.js';
import settingModel from '../models/settingModel.js';
import nodeCache from 'node-cache';

const myCache = new nodeCache();

const commonDetails = async (req, res , next ) => {
    try {

        var latestNews = myCache.get('latestNewsCache');
        var siteSetting = myCache.get('siteSettingCache');
        var categoryList = myCache.get('categoryListCache');
        if (!latestNews && !siteSetting && !categoryList) {
            console.log('set cache');
            siteSetting = await settingModel.findOne().lean();
            latestNews = await articleModel.find()
                                    .populate("category_id","name slug")
                                    .populate("auther_id", "username")
                                    .sort({createdAt: -1}).limit(5).lean();
                                   
            let distinctCategory = await articleModel.distinct("category_id");
            categoryList = await categoryModel.find({
            _id :  {$in : distinctCategory }
            }).lean();

            myCache.set('latestNewsCache',latestNews, 60 * 60);
            myCache.set('siteSettingCache',siteSetting , 60 * 60);
            myCache.set('categoryListCache',categoryList, 60 * 60);
        }


        

        res.locals.siteSetting = siteSetting;
        res.locals.latestNews = latestNews;
        res.locals.categoryList = categoryList;
        next();
    }catch(err) {
        console.log(err);
        next(err);
    }
}

const paginationOnModel = async (model, query, reqQuery, option = {}) => {
    let  { page = 1, limit = 2, sort = "-createdAt"} = reqQuery
   
    let paginationOption = {
        page : parseInt(page),
        limit : limit,
        sort,
        ...option
    };
    let resData = await model.paginate(query, paginationOption);

    // return resData;
    let {docs : artilceList,totalDocs,totalPages,pagingCounter,hasPrevPage,hasNextPage,prevPage,nextPage} = resData;
    
    return {artilceList,totalDocs,totalPages,pagingCounter,hasPrevPage,hasNextPage,prevPage,nextPage, page : parseInt(page), limit};
    
}

export {commonDetails, paginationOnModel};

