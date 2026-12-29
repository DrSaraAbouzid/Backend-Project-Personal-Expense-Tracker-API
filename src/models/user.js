const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const validator = require('validator');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    validate(value) {
      if (!validator.isEmail(value)) throw new Error('Please enter a valid email');
    }
  },
  password: {
    type: String,
    required: true,
    trim: true,
    minlength: 8,
    validate(value) {
      // At least one uppercase, lowercase, number, and allowed special character.
      const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;
      if (!strongPassword.test(value)) {
        throw new Error('Password must contain uppercase, lowercase, number, and special character (!@#$%^&*)');
      }
    }
  },
  age: {
    type: Number,
    default: 18,
    validate(value) {
      if (value <= 0) throw new Error('Age must be greater than 0');
    }
  },
  monthlyBudget: {
    type: Number,
    default: 0,
    validate(value) {
      if (value < 0) throw new Error('Monthly budget cannot be negative');
    }
  },
  tokens: [{ type: String, required: true }]
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

userSchema.statics.findByCredentials = async function(email, password) {
  const user = await this.findOne({ email: String(email).toLowerCase().trim() });
  if (!user) throw new Error('Unable to login');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error('Unable to login');
  return user;
};

userSchema.methods.generateToken = async function() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not configured');

  const token = jwt.sign({ _id: this._id.toString() }, secret, { expiresIn: '7d' });
  this.tokens = this.tokens.concat(token);
  await this.save();
  return token;
};

userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.tokens;
  return userObject;
};

module.exports = mongoose.model('User', userSchema);
