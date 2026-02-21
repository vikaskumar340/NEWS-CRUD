const createError = (messge, status = 500) => {
    let error = new Error(messge);
    error.status = status;
    return error;
}

export {createError};
