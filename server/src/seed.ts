import dotenv from 'dotenv'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import connectDB from './config/db'

dotenv.config()

const seed = async () => {
  await connectDB()

  // User modelini to'g'ridan import qilmasdan, collection bilan ishlaylik
  const UserModel = mongoose.model('User', new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    role: String,
    language: String,
    xp: Number,
    isActive: Boolean,
    streak: Object,
  }))

  const existing = await UserModel.findOne({ email: 'admin@solihfarzand.uz' })
  if (existing) {
    console.log('Admin allaqachon mavjud:', existing.email)
    process.exit(0)
  }

  const hashed = await bcrypt.hash('Admin@12345', 10)
  await UserModel.create({
    name: 'Super Admin',
    email: 'admin@solihfarzand.uz',
    password: hashed,
    role: 'admin',
    language: 'uz',
    xp: 0,
    isActive: true,
    streak: { current: 0, longest: 0, lastActiveDate: null },
  })

  console.log('✓ Admin yaratildi!')
  console.log('  Email:  admin@solihfarzand.uz')
  console.log('  Parol:  Admin@12345')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Xato:', err.message)
  process.exit(1)
})
