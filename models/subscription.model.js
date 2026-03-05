import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Subscription name is required'],
        trim: true,
        minLength: 2,
        maxLength: 100,
    },
    price: {
        type: Number,
        required: [true, 'Subscription price is required'],
        trim: true,
        min: [0, 'Price must be greater than 0'],
        max: [1000, 'Price must be less than 1000'],

    },
    currency: {
        type: String,
        // enum by providing an array of allowed values in the schema field's definition
        enum: ['USD', 'EUR', 'CAD', 'GBP'],
        default: 'USD'
    },
    frequency: {
        type: String,
        // enum by providing an array of allowed values in the schema field's definition
        enum: ['daily', 'weekly', 'monthly', 'yearly'],
    },
    category: {
        type: String,
        enum: ['sports', 'news', 'entertainment', 'lifestyle', 'technology', 'finance', 'politics', 'other'],
        requrired: true,
    },
    paymentMethod: {
        type: String,
        required: true,
        trim: true,

    },
    status: {
        type: String,
        enum: ['active', 'canncelled', 'expired'],
        default: 'active'

    },
    startDate: {
        type: Date,
        required: true,
        // callback to validate inputted date
        validate: {
            validator: (value) => {
                value <= new Date()
            },
            message: 'Start date must be in the past',
        }
    },
    renewalDate: {
        type: Date,
        // callback to validate inputted date
        validate: {
            validator: function(value) {
                return value >= this.startDate
            },
            message: 'Renewal date must be after the start date',
        }
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true, // optimizes queries by indexing user field
    }
}, { timestamps: true });

// The pre-save hook is executed just before a document is saved to the database.
// commonly used for tasks such as data validation, generating timestamps, or modifying the document before saving.
// Here’s an example of using the pre-save hook

// auto calculates the renewal date if missing
subscriptionSchema.pre('save', function(next){
    if (!this.renewalDate){
        const renewalPeriod = {
            daily: 1,
            weekly: 7,
            monthly: 30,
            yearly: 365
        };
        // Ex: Jan 1st, Monthly, 30 days ----> Jan 31st
        this.renewalDate = new Date(this.startDate);
        this.renewalDate.setDate(this.renewalDate.getDate() + renewalPeriods[this.frequency]);
    }

    // Auto-update the status if renweal date has passed
    if (this.renwealDate < new Date()){
        this.status = 'expried';
    }

    next(); // allow to now produce with the creation of document
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export default Subscription;