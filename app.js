import express from 'express';
import dotenv from 'dotenv';


import connectDB from './config/db.js';
import frontendRouter from './routes/frontendRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import expressLayouts  from 'express-ejs-layouts';
import session from 'express-session';
import ConnectMongoDBSession from 'connect-mongodb-session';
import fs from "fs";
import compression from 'compression';

import { fileURLToPath } from 'url';
import path, { dirname } from 'path';
import multer from 'multer';

// const env = process.env.NODE_ENV || 'development';
// dotenv.config({ path: `.env${env === 'production' ?  '' : '.dev'}` });
// console.log("Environment:", process.env.NODE_ENV);
// console.log("Port:", process.env.PORT);

const APP_PORT = process.env.PORT || 3006 ;

// const dirname = path.dirname();
const app = express();
app.set('view engine', 'ejs');
app.set('views','./src/views');
app.use(expressLayouts);
app.set('layout', 'frontend/layout');
// app.use(express.static('src/public'));

const dirPath = path.resolve();
 
app.use(
  '/upload',
  express.static(path.join(dirPath, 'src/public/uploads'))
);

app.use(express.static("src/public", {maxAge : '1d'}));
app.use(express.urlencoded({extended:true}));
app.use(express.json());

// connect DB
connectDB();


// DB session
const MongoDBStore = ConnectMongoDBSession(session);
const store = new MongoDBStore({
    uri:process.env.MONGODB_URI,
    collection:'mysession'
});


// compress https response data (use full in API response)
app.use(compression(
        {lavel : 9 ,
        threshold : 1 * 1024,
        filter : (req, res) => {
            if(req.headers['x-no-compression']) {
                return false
            }
            return compression.filter(req, res);
        }
    }
));

store.on('error', (err) => {
    console.log(`Errro in connect DB session store ${err}`);
});

app.use(session({
    secret:'chiragDahora',
    resave:false,
    saveUninitialized:false,
    // cookie: {
    //     maxAge: 1000 * 60 * 60 * 2,
    //     httpOnly:true,
    //     secure: true,
    //     sameSite :'lax'
    // },
    store
}));


// frontend routes
app.use("/", frontendRouter);


// set layout path for Admin 
app.use("/admin", (req, res, next) => {
    res.locals.layout = "admin/layout";
    next();
})

app.use("/admin", adminRoutes);


app.use((err, req, res, next) => {
   console.log(err instanceof multer.MulterError);
    if (err) {
        let errMsg = err?.message;
        // let redirectTo = req.path + `?err=${errMsg}`;
        let redirectTo = req.path;
        let errObj = {type:"ERROR", msg: err?.message || 'Something went wrong'};
        req.session.errObj = errObj;
        return res.redirect(redirectTo);   
    }else {
        next();
    }
}) 


// Listen App
app.listen(APP_PORT, () => {
    console.log(`App is running on ${APP_PORT}`);
});



