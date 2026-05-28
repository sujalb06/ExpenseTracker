import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

// Schema Definition: Outlines the structure of user documents in MongoDB
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    profileType: { type: String, required: true, default: 'Student' },
    
    // --- NEW FIELDS FOR FINANCIAL TRACKING ---
    // monthlyIncome: Stores the user's base salary or pocket money
    monthlyIncome: { 
      type: Number, 
      default: 0 // Default is 0 ensuring backward compatibility for older accounts
    },
    // savingTarget: The financial goal the user wants to hit each month
    savingTarget: { 
      type: Number, 
      default: 0 
    }
  },
  { 
    timestamps: true 
  }
);

// Mongoose Pre-save Middleware (Updated for Mongoose v8)
// Intercepts the save process to encrypt the password before it reaches the database
userSchema.pre('save', async function () {
  // If the password field hasn't been modified, just exit and continue
  if (!this.isModified('password')) {
    return;
  }
  // Generate a cryptographic salt (complexity level 10)
  const salt = await bcrypt.genSalt(10);
  // Hash the actual password with the generated salt
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);
export default User;