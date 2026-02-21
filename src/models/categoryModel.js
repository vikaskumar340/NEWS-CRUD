import mongoose from 'mongoose';
import slugify from 'slugify'
import mongoosePaginate from 'mongoose-paginate-v2';
const categorySchema = new mongoose.Schema({
    name:{
        type:'String',
        required:true
    },
    description:{
        type:'String',
        default:null
    },
    status:{
        type:'String',
        enum : ['0', '1'],
        default:'1'
    },
    slug:{
        type:'String'
    },
    createdBy :{
        type:mongoose.Schema.Types.ObjectId,
        'ref' : 'users'
    }
});

// categorySchema.plugin('slugify');

categorySchema.pre('save', async function()  {
    if(this.isModified('name')) { 
        this.slug = slugify(this.name , {
            lower:true,
            strict:true
        })
    }
    // next();
});

categorySchema.plugin(mongoosePaginate);

const categoryModel = mongoose.model('categories', categorySchema);
export default categoryModel;