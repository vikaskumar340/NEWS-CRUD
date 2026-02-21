import {body} from 'express-validator';

const loginValidation = [
    body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required')
    .matches(/^\S+$/)
    .withMessage("Username must not contain spaces")
    .isLength({min: 5, max: 20})
    .withMessage("Username must be 5 to 20 characters long"),

    body('password')
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({min: 5, max: 12})
    .withMessage("Password must be 5 to 12 characters long")
];

const userValidation = [
    body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required')
    .matches(/^\S+$/)
    .withMessage("Username must not contain spaces")
    .isLength({min: 5, max: 20})
    .withMessage("Username must be 5 to 20 characters long"),

    body('password')
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({min: 5, max: 12})
    .withMessage("Password must be 5 to 12 characters long"),

    body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter valid email"),

    body("role")
    .trim()
    .notEmpty().withMessage("Role is required")
    .isIn(['Admin', 'Author'])
    .withMessage("Role must be Admin or Author")
];

const userUpdateValdiation = [
    body('password')
    .optional({checkFalsy: true})
    .trim()
    .isLength({min: 5, max: 12})
    .withMessage("Password must be 5 to 12 characters long"),

    body("email")
    .optional({checkFalsy: true})
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter valid email"),

    body("role")
    .trim()
    .notEmpty().withMessage("Role is required")
    .isIn(['Admin', 'Author'])
    .withMessage("Role must be Admin or Author")
];

const categoryValidation = [
    body('name')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isLength({min: 5, max: 15})
    .withMessage("category must be 5 to 15 characters long"),
];

const articleValidation = [
    body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({min: 10, max: 50})
    .withMessage("Title must be 10 to 50 characters long"),

    body("descriprion")
    .isLength({min: 10 , max: 1500})
    .withMessage("Description must be 10 to 1500 characters long"),

    body("category_id")
    .trim()
    .notEmpty()
    .withMessage("Category is required"),

    body("status")
    .isIn(['0','1'])
    .withMessage("Status should be 1 or 0")
];

export {loginValidation, userValidation, userUpdateValdiation, categoryValidation, articleValidation };