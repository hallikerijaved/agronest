const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const Admin = require('./models/Rahul/Admin');

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    throw new Error('MONGO_URI is missing. Add it to BACKEND/.env');
}

// Connect to MongoDB
mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log("MongoDB connection success!");
    createDefaultAdmin();
}).catch((error) => {
    console.log("MongoDB connection error:", error);
});

async function createDefaultAdmin() {
    try {
        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ username: 'admin' });
        
        if (existingAdmin) {
            console.log('Default admin already exists');
            console.log('Username: admin');
            console.log('Password: admin123');
            process.exit(0);
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash('admin123', 10);

        // Create default admin
        const defaultAdmin = new Admin({
            username: 'admin',
            password: hashedPassword,
            city: 'Mumbai',
            phone: '9876543210',
            email: 'admin@agronest.com',
            address: 'AgroNest Headquarters, Mumbai, India'
        });

        await defaultAdmin.save();
        console.log('Default admin created successfully!');
        console.log('Username: admin');
        console.log('Password: admin123');
        process.exit(0);
    } catch (error) {
        console.error('Error creating default admin:', error);
        process.exit(1);
    }
}
