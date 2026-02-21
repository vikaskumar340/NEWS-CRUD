import mongoose from 'mongoose';
import slugify from 'slugify';
import mongoosePaginate from 'mongoose-paginate-v2';

const articleSchema = new mongoose.Schema({
    title:{
        type:'String',
        required:true,
    },
    description: {
        type:'String',
        required:true,
    },
    category_id: {
        type : mongoose.Schema.Types.ObjectId,
        'ref': 'categories',
        required:true
    },
    auther_id: {
        type : mongoose.Schema.Types.ObjectId,
        'ref': 'users',
        required:true
    },
    status:{
        type:"String",
        enum : ['0', '1'],
        default:'1'
    },
    article_image :{
        type:"String"
    },
    slug :{
        type:'String',
    }
},
{
    timestamps: true
});

articleSchema.pre('save', function(next)  {
    this.slug = slugify(this.title, {
        lower:true,
        strict:true
    })
});

articleSchema.plugin(mongoosePaginate);

const articleModel = mongoose.model('articles', articleSchema);
export default articleModel;
