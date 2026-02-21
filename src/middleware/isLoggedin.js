const isLoggedin = async (req, res, next) =>  {
   
    let userId = req.session.userId;
    if (!userId) {
        return res.redirect('login');
    }else {
        next();
    }
}

const isSuperAdmin = (req, res, next) => {
    let {role} = req.session;
    if(role !== "Superadmin") {
        return res.redirect("/admin/dashboard");
    }
    next();
}

export {isLoggedin, isSuperAdmin};